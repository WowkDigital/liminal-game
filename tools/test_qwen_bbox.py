"""Benchmark Qwen3-VL bounding-box exit detection against liminal_game/graph-data.js.

Connects to LM Studio's OpenAI-compatible Vision API (default http://127.0.0.1:1234/v1),
queries each scene image in liminal_game/assets/ for navigable exits (bbox_2d in 0..1000),
compares predicted boxes & centers with ground-truth markers in graph-data.js, and writes:
  - outputs/qwen_bbox_test/results.json
  - outputs/qwen_bbox_test/comparison_sheet.png
  - outputs/qwen_bbox_test/annotated/<scene>.png
"""

from __future__ import annotations

import argparse
import base64
import io
import json
import math
import re
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

import requests
from PIL import Image, ImageDraw
from rich.console import Console
from rich.table import Table

GAME_DIR = Path(__file__).resolve().parent.parent
CONFIG_PATH = GAME_DIR / "config.json"
CFG = json.loads(CONFIG_PATH.read_text(encoding="utf-8")) if CONFIG_PATH.exists() else {}
GRAPH_JS = GAME_DIR / CFG.get("project", {}).get("graph_file", "graph-data.js")
OUT_DIR = GAME_DIR / "test_results" / "qwen_bbox_test"
COMFY_URL = CFG.get("comfyui", {}).get("url", "http://127.0.0.1:8190")
DEFAULT_LM_URL = CFG.get("vision_llm", {}).get("url", "http://127.0.0.1:1234/v1")

SYSTEM_PROMPT = (
    "You are a spatial vision analyzer for a first-person liminal space point-and-click game. "
    "Respond ONLY with valid JSON, no markdown or extra prose."
)

USER_PROMPT = (
    "Identify every navigable exit or passage in this scene that a player could walk through or toward "
    "(such as doors, archways, stairwells, escalators, elevators, tunnels, hallways, or visible paths). "
    "Return JSON in this exact schema:\n"
    '{\n  "exits": [\n    {\n'
    '      "label": "short 2-4 word name",\n'
    '      "visual_traits": "brief description of material, lighting, direction",\n'
    '      "bbox_2d": [x1, y1, x2, y2]\n'
    "    }\n  ]\n}\n"
    "Use Qwen-VL normalized coordinates 0..1000 where [0,0] is top-left and [1000,1000] is bottom-right. "
    "Wrap the main walkable door leaf or tunnel opening tightly, excluding upper transom windows and floor/water reflections."
)


def load_graph_ground_truth() -> list[dict[str, Any]]:
    """Load all nodes and edges with their ground-truth hotspots from graph-data.js."""
    proc = subprocess.run(
        [
            "node",
            "-e",
            f'global.window={{}}; require("./{GRAPH_JS.name}"); console.log(JSON.stringify(window.LIMINAL_GRAPH))',
        ],
        cwd=str(GAME_DIR),
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Failed to parse graph-data.js via node: {proc.stderr}")
    data = json.loads(proc.stdout)

    scenes: list[dict[str, Any]] = []
    for kind, group in [("node", data["nodes"]), ("edge", data["edges"])]:
        for key, item in group.items():
            hs_raw = item["hotspots"]
            if isinstance(hs_raw, list):
                hotspots = [
                    {"label": h["label"], "x": float(h["x"]), "y": float(h["y"])}
                    for h in hs_raw
                ]
            else:
                hotspots = [
                    {"label": h["label"], "x": float(h["x"]), "y": float(h["y"])}
                    for h in hs_raw.values()
                ]
            scenes.append(
                {
                    "kind": kind,
                    "id": key,
                    "name": item["name"],
                    "image_path": GAME_DIR / item["image"],
                    "ground_truth": hotspots,
                }
            )
    return scenes


def free_comfy_vram(console: Console) -> None:
    """Unload ComfyUI models if ComfyUI is running so 8 GB VRAM is free for LM Studio."""
    try:
        r = requests.get(f"{COMFY_URL}/system_stats", timeout=2)
        if r.status_code == 200:
            requests.post(
                f"{COMFY_URL}/free",
                json={"unload_models": True, "free_memory": True},
                timeout=8,
            )
            console.print("[dim]ComfyUI VRAM unloaded before LM Studio test.[/dim]")
    except requests.RequestException:
        pass


def detect_lm_model(base_url: str, preferred: str | None) -> str:
    """Query /v1/models and pick the requested or best Qwen-VL model."""
    r = requests.get(f"{base_url}/models", timeout=5)
    r.raise_for_status()
    models = [m["id"] for m in r.json().get("data", []) if "id" in m]
    if not models:
        raise RuntimeError("LM Studio returned 0 loaded models on /v1/models.")
    if preferred:
        for m in models:
            if preferred.lower() in m.lower():
                return m
        raise RuntimeError(f"Model matching '{preferred}' not found in LM Studio: {models}")
    for m in models:
        if "qwen3-vl-8b" in m.lower() or "qwen" in m.lower() and "vl" in m.lower():
            return m
    return models[0]


def encode_image_data_url(image_path: Path, max_width: int = 1024) -> str:
    """Resize image cleanly in memory (preserving 1024:600 ratio) and encode as JPEG data URL."""
    with Image.open(image_path) as im:
        im = im.convert("RGB")
        if im.width > max_width:
            new_h = round(im.height * (max_width / im.width))
            im = im.resize((max_width, new_h), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, format="JPEG", quality=90)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/jpeg;base64,{b64}"


def extract_json_payload(text: str) -> dict[str, Any]:
    """Parse JSON object from model output, stripping optional markdown fences."""
    cleaned = text.strip()
    fence = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", cleaned, flags=re.DOTALL)
    if fence:
        cleaned = fence.group(1)
    else:
        brace = re.search(r"\{.*\}", cleaned, flags=re.DOTALL)
        if brace:
            cleaned = brace.group(0)
    return json.loads(cleaned)


def query_qwen_exits(
    base_url: str,
    model_id: str,
    image_path: Path,
    temperature: float = 0.1,
    timeout_s: int = 120,
) -> tuple[list[dict[str, Any]], float, str]:
    """Send image to LM Studio vision chat completion and return normalized predictions."""
    data_url = encode_image_data_url(image_path)
    payload = {
        "model": model_id,
        "temperature": temperature,
        "max_tokens": 900,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": USER_PROMPT},
                    {"type": "image_url", "image_url": {"url": data_url}},
                ],
            },
        ],
    }
    t0 = time.monotonic()
    resp = requests.post(f"{base_url}/chat/completions", json=payload, timeout=timeout_s)
    resp.raise_for_status()
    elapsed = round(time.monotonic() - t0, 2)
    raw_content = resp.json()["choices"][0]["message"]["content"]
    parsed = extract_json_payload(raw_content)

    preds: list[dict[str, Any]] = []
    for ex in parsed.get("exits", []):
        bbox = ex.get("bbox_2d") or ex.get("bbox")
        if not isinstance(bbox, list) or len(bbox) != 4:
            continue
        x1, y1, x2, y2 = [max(0.0, min(1000.0, float(v))) for v in bbox]
        if x2 < x1:
            x1, x2 = x2, x1
        if y2 < y1:
            y1, y2 = y2, y1
        preds.append(
            {
                "label": str(ex.get("label", "Exit")),
                "visual_traits": str(ex.get("visual_traits", "")),
                "bbox_1000": [x1, y1, x2, y2],
                "x_pct": round((x1 + x2) / 20.0, 2),
                "y_pct": round((y1 + y2) / 20.0, 2),
            }
        )
    return preds, elapsed, raw_content


def match_predictions(
    gt_list: list[dict[str, Any]],
    pred_list: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    """Greedily match each ground-truth marker to the closest predicted bbox."""
    pairs: list[tuple[float, int, int]] = []
    for gi, gt in enumerate(gt_list):
        for pi, pr in enumerate(pred_list):
            d = math.hypot(gt["x"] - pr["x_pct"], gt["y"] - pr["y_pct"])
            pairs.append((d, gi, pi))
    pairs.sort(key=lambda t: t[0])

    used_gt: set[int] = set()
    used_pr: set[int] = set()
    matches: list[dict[str, Any]] = []

    for d, gi, pi in pairs:
        if gi in used_gt or pi in used_pr:
            continue
        used_gt.add(gi)
        used_pr.add(pi)
        gt = gt_list[gi]
        pr = pred_list[pi]
        x1, y1, x2, y2 = pr["bbox_1000"]
        gx_1000, gy_1000 = gt["x"] * 10.0, gt["y"] * 10.0
        inside = (x1 <= gx_1000 <= x2) and (y1 <= gy_1000 <= y2)
        matches.append(
            {
                "gt_label": gt["label"],
                "gt_xy": [gt["x"], gt["y"]],
                "pred_label": pr["label"],
                "pred_xy": [pr["x_pct"], pr["y_pct"]],
                "pred_bbox_1000": pr["bbox_1000"],
                "dist_pct": round(d, 2),
                "inside_box": inside,
            }
        )

    for gi, gt in enumerate(gt_list):
        if gi not in used_gt:
            matches.append(
                {
                    "gt_label": gt["label"],
                    "gt_xy": [gt["x"], gt["y"]],
                    "pred_label": None,
                    "pred_xy": None,
                    "pred_bbox_1000": None,
                    "dist_pct": None,
                    "inside_box": False,
                }
            )
    return matches


def render_annotated_scene(
    scene: dict[str, Any],
    preds: list[dict[str, Any]],
    matches: list[dict[str, Any]],
    out_path: Path,
) -> Image.Image:
    """Draw ground-truth markers (cyan) and predicted bboxes/centers (amber) on the scene."""
    with Image.open(scene["image_path"]) as im:
        canvas = im.convert("RGB").resize((1024, 600), Image.Resampling.LANCZOS)
    draw = ImageDraw.Draw(canvas)
    w, h = canvas.size

    # Predicted boxes & centers (amber)
    for pr in preds:
        x1, y1, x2, y2 = pr["bbox_1000"]
        px1, py1, px2, py2 = x1 * w / 1000.0, y1 * h / 1000.0, x2 * w / 1000.0, y2 * h / 1000.0
        cx, cy = pr["x_pct"] * w / 100.0, pr["y_pct"] * h / 100.0
        draw.rectangle([px1, py1, px2, py2], outline=(245, 179, 66), width=3)
        draw.line([cx - 8, cy - 8, cx + 8, cy + 8], fill=(245, 179, 66), width=3)
        draw.line([cx - 8, cy + 8, cx + 8, cy - 8], fill=(245, 179, 66), width=3)
        draw.text((px1 + 6, max(4, py1 - 14)), f"AI: {pr['label']}", fill=(245, 179, 66))

    # Ground-truth markers (cyan) + match connectors
    for gt in scene["ground_truth"]:
        gx, gy = gt["x"] * w / 100.0, gt["y"] * h / 100.0
        r = 16
        draw.ellipse([gx - r, gy - r, gx + r, gy + r], outline=(98, 216, 207), width=3)
        draw.ellipse([gx - 4, gy - 4, gx + 4, gy + 4], fill=(98, 216, 207))
        draw.text((gx - 40, min(h - 16, gy + 20)), f"GT: {gt['label']}", fill=(98, 216, 207))

    for m in matches:
        if m["pred_xy"] is not None:
            gx, gy = m["gt_xy"][0] * w / 100.0, m["gt_xy"][1] * h / 100.0
            px, py = m["pred_xy"][0] * w / 100.0, m["pred_xy"][1] * h / 100.0
            draw.line([gx, gy, px, py], fill=(255, 255, 255), width=2)

    draw.text((12, 10), f"{scene['kind'].upper()}: {scene['id']} ({scene['name']})", fill=(235, 242, 247))
    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path)
    return canvas


def build_contact_sheet(tiles: list[Image.Image], out_path: Path) -> None:
    """Arrange annotated 1024x600 tiles into a compact grid contact sheet."""
    if not tiles:
        return
    cols = 3
    rows = math.ceil(len(tiles) / cols)
    tw, th = 512, 300
    sheet = Image.new("RGB", (cols * tw, rows * th), (12, 15, 20))
    for i, tile in enumerate(tiles):
        r, c = divmod(i, cols)
        sheet.paste(tile.resize((tw, th), Image.Resampling.LANCZOS), (c * tw, r * th))
    sheet.save(out_path)


def make_dry_run_predictions(scene: dict[str, Any]) -> list[dict[str, Any]]:
    """Synthetic predictions near ground-truth markers for offline pipeline testing."""
    preds = []
    for idx, gt in enumerate(scene["ground_truth"]):
        dx = 1.8 if idx % 2 == 0 else -1.5
        dy = -2.0 if idx % 2 == 0 else 1.5
        cx = max(5.0, min(95.0, gt["x"] + dx))
        cy = max(10.0, min(90.0, gt["y"] + dy))
        x1 = max(0.0, (cx - 7.0) * 10.0)
        y1 = max(0.0, (cy - 14.0) * 10.0)
        x2 = min(1000.0, (cx + 7.0) * 10.0)
        y2 = min(1000.0, (cy + 14.0) * 10.0)
        preds.append(
            {
                "label": gt["label"],
                "visual_traits": "dry-run synthetic bbox",
                "bbox_1000": [x1, y1, x2, y2],
                "x_pct": round((x1 + x2) / 20.0, 2),
                "y_pct": round((y1 + y2) / 20.0, 2),
            }
        )
    return preds


def main() -> int:
    parser = argparse.ArgumentParser(description="Test Qwen3-VL exit bbox detection vs graph-data.js.")
    parser.add_argument("--url", default=DEFAULT_LM_URL, help="LM Studio OpenAI base URL")
    parser.add_argument("--model", default=None, help="Substring of LM Studio model ID (e.g. qwen3-vl-8b)")
    parser.add_argument("--scene", default=None, help="Run only one scene id (e.g. poolrooms, corridor)")
    parser.add_argument("--no-free-comfy", action="store_true", help="Skip unloading ComfyUI VRAM first")
    parser.add_argument("--dry-run", action="store_true", help="Test pipeline offline with synthetic boxes")
    args = parser.parse_args()

    console = Console()
    scenes = load_graph_ground_truth()
    if args.scene:
        scenes = [s for s in scenes if s["id"] == args.scene]
        if not scenes:
            console.print(f"[red]Scene '{args.scene}' not found in graph-data.js.[/red]")
            return 1

    model_id = "dry-run"
    if not args.dry_run:
        if not args.no_free_comfy:
            free_comfy_vram(console)
        model_id = detect_lm_model(args.url, args.model)
        console.print(f"[bold cyan]LM Studio model:[/bold cyan] {model_id}")
    else:
        console.print("[yellow]Running in --dry-run mode (synthetic boxes).[/yellow]")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    annotated_dir = OUT_DIR / "annotated"
    all_results: list[dict[str, Any]] = []
    tiles: list[Image.Image] = []

    table = Table(title="Qwen3-VL BBox vs Ground Truth (liminal_game)")
    table.add_column("Scene", style="bold")
    table.add_column("GT", justify="right")
    table.add_column("Pred", justify="right")
    table.add_column("Inside Box", justify="center")
    table.add_column("Avg Dist (%)", justify="right")
    table.add_column("Time", justify="right")

    all_dists: list[float] = []
    inside_count = 0
    total_gt = 0

    for sc in scenes:
        if args.dry_run:
            preds = make_dry_run_predictions(sc)
            elapsed = 0.0
            raw = "{}"
        else:
            preds, elapsed, raw = query_qwen_exits(args.url, model_id, sc["image_path"])

        matches = match_predictions(sc["ground_truth"], preds)
        tile = render_annotated_scene(sc, preds, matches, annotated_dir / f"{sc['id']}.png")
        tiles.append(tile)

        dists = [m["dist_pct"] for m in matches if m["dist_pct"] is not None]
        all_dists.extend(dists)
        sc_inside = sum(1 for m in matches if m["inside_box"])
        inside_count += sc_inside
        total_gt += len(sc["ground_truth"])
        avg_d = f"{sum(dists) / len(dists):.2f}%" if dists else "-"

        table.add_row(
            f"{sc['kind']}:{sc['id']}",
            str(len(sc["ground_truth"])),
            str(len(preds)),
            f"{sc_inside}/{len(sc['ground_truth'])}",
            avg_d,
            f"{elapsed:.1f}s",
        )
        all_results.append(
            {
                "kind": sc["kind"],
                "id": sc["id"],
                "name": sc["name"],
                "elapsed_s": elapsed,
                "ground_truth": sc["ground_truth"],
                "predictions": preds,
                "matches": matches,
                "raw_response": raw,
            }
        )

    sheet_path = OUT_DIR / "comparison_sheet.png"
    build_contact_sheet(tiles, sheet_path)

    summary = {
        "model": model_id,
        "scenes_tested": len(scenes),
        "total_ground_truth_markers": total_gt,
        "inside_predicted_box": inside_count,
        "inside_box_rate": round(inside_count / total_gt, 3) if total_gt else 0.0,
        "mean_center_dist_pct": round(sum(all_dists) / len(all_dists), 2) if all_dists else None,
        "results": all_results,
    }
    (OUT_DIR / "results.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")

    console.print(table)
    console.print(
        f"\n[bold green]Inside bbox:[/bold green] {inside_count}/{total_gt} "
        f"({summary['inside_box_rate'] * 100:.1f}%) | "
        f"[bold green]Mean center error:[/bold green] {summary['mean_center_dist_pct']}%"
    )
    console.print(f"[cyan]Comparison sheet:[/cyan] {sheet_path}")
    console.print(f"[cyan]JSON report:[/cyan] {OUT_DIR / 'results.json'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
