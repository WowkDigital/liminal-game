"""SQLite workflow database and CLI orchestrator for liminal_game.

Manages tools/liminal.db (nodes, edges, portals, generations) and automates:
  - init-db : Import graph-data.js into tools/liminal.db
  - gaps    : Report leaf nodes (degree < 2), dangling portals, and missing assets
  - run     : Generate scenes via ComfyUI Krea2 -> free VRAM -> detect exits via Qwen3-VL -> unload LM Studio
  - export  : Validate DB integrity, export graph-data.js, and bump ?v= in index.html
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sqlite3
import subprocess
import sys
from pathlib import Path
from typing import Any

GAME_DIR = Path(__file__).resolve().parent.parent
TOOLS_DIR = Path(__file__).resolve().parent
DB_PATH = TOOLS_DIR / "liminal.db"
GRAPH_JS = GAME_DIR / "graph-data.js"
INDEX_HTML = GAME_DIR / "index.html"
WORK_DIR = GAME_DIR / "work"
ASSETS_DIR = GAME_DIR / "assets"
CFG = json.loads((GAME_DIR / "config.json").read_text(encoding="utf-8"))

SCHEMA_SQL = """
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS clusters (
    id TEXT PRIMARY KEY,
    short_name TEXT NOT NULL,
    name TEXT NOT NULL,
    accent TEXT NOT NULL DEFAULT '#62d8cf',
    world_x REAL NOT NULL DEFAULT 170,
    world_y REAL NOT NULL DEFAULT 125,
    entry_node_id TEXT
);

CREATE TABLE IF NOT EXISTS nodes (
    id TEXT PRIMARY KEY,
    cluster_id TEXT NOT NULL DEFAULT 'core',
    short_name TEXT NOT NULL,
    name TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    description TEXT NOT NULL,
    image TEXT NOT NULL,
    map_x REAL NOT NULL,
    map_y REAL NOT NULL,
    accent_color TEXT,
    audio_json TEXT
);

CREATE TABLE IF NOT EXISTS edges (
    id TEXT PRIMARY KEY,
    node_a TEXT NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    node_b TEXT NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    short_name TEXT NOT NULL,
    name TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    description TEXT NOT NULL,
    image TEXT NOT NULL,
    accent_color TEXT,
    audio_json TEXT
);

CREATE TABLE IF NOT EXISTS inspects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scene_kind TEXT NOT NULL CHECK (scene_kind IN ('node', 'edge')),
    scene_id TEXT NOT NULL,
    label TEXT NOT NULL,
    description TEXT NOT NULL,
    x REAL NOT NULL,
    y REAL NOT NULL,
    sound_cue TEXT,
    image TEXT
);

CREATE TABLE IF NOT EXISTS portals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scene_kind TEXT NOT NULL CHECK (scene_kind IN ('node', 'edge')),
    scene_id TEXT NOT NULL,
    target_id TEXT NOT NULL,
    label TEXT NOT NULL,
    hint TEXT,
    x REAL NOT NULL,
    y REAL NOT NULL,
    raw_x REAL,
    raw_y REAL,
    visual_traits TEXT,
    behind_camera INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS generations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scene_id TEXT NOT NULL,
    prompt TEXT NOT NULL,
    seed INTEGER,
    output_file TEXT NOT NULL,
    created_at TEXT NOT NULL
);
"""


def connect_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.executescript(SCHEMA_SQL)
    for ddl in (
        "ALTER TABLE portals ADD COLUMN behind_camera INTEGER NOT NULL DEFAULT 0",
        "ALTER TABLE nodes ADD COLUMN cluster_id TEXT NOT NULL DEFAULT 'core'",
        "ALTER TABLE nodes ADD COLUMN accent_color TEXT",
        "ALTER TABLE nodes ADD COLUMN audio_json TEXT",
        "ALTER TABLE edges ADD COLUMN accent_color TEXT",
        "ALTER TABLE edges ADD COLUMN audio_json TEXT",
    ):
        try:
            conn.execute(ddl)
        except sqlite3.OperationalError:
            pass
    return conn


def load_js_graph() -> dict[str, Any]:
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
        raise RuntimeError(f"Failed to load {GRAPH_JS}: {proc.stderr}")
    return json.loads(proc.stdout)


def cmd_init_db(_args: argparse.Namespace) -> int:
    data = load_js_graph()
    with connect_db() as conn:
        conn.execute("DELETE FROM inspects")
        conn.execute("DELETE FROM portals")
        conn.execute("DELETE FROM edges")
        conn.execute("DELETE FROM nodes")
        conn.execute("DELETE FROM clusters")

        for cid, c in data.get("clusters", {}).items():
            conn.execute(
                """INSERT INTO clusters (id, short_name, name, accent, world_x, world_y, entry_node_id)
                   VALUES (?, ?, ?, ?, ?, ?, ?)""",
                (
                    cid,
                    c["shortName"],
                    c["name"],
                    c.get("accent", "#62d8cf"),
                    float(c["worldPos"]["x"]),
                    float(c["worldPos"]["y"]),
                    c.get("entryNodeId"),
                ),
            )

        for nid, n in data["nodes"].items():
            audio_val = json.dumps(n["audio"], ensure_ascii=False) if n.get("audio") else None
            conn.execute(
                """INSERT INTO nodes (id, cluster_id, short_name, name, subtitle, description, image, map_x, map_y, accent_color, audio_json)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    nid,
                    n.get("clusterId", "core"),
                    n["shortName"],
                    n["name"],
                    n["subtitle"],
                    n["description"],
                    n["image"],
                    float(n["mapPos"]["x"]),
                    float(n["mapPos"]["y"]),
                    n.get("accentColor"),
                    audio_val,
                ),
            )
            for ins in n.get("inspects", []):
                conn.execute(
                    """INSERT INTO inspects (scene_kind, scene_id, label, description, x, y, sound_cue, image)
                       VALUES ('node', ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        nid,
                        ins["label"],
                        ins["description"],
                        float(ins["x"]),
                        float(ins["y"]),
                        ins.get("soundCue"),
                        ins.get("image"),
                    ),
                )
            for h in n["hotspots"]:
                conn.execute(
                    """INSERT INTO portals (scene_kind, scene_id, target_id, label, hint, x, y, raw_x, raw_y, visual_traits, behind_camera)
                       VALUES ('node', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        nid,
                        h["targetEdgeId"],
                        h["label"],
                        h.get("hint", ""),
                        float(h["x"]),
                        float(h["y"]),
                        float(h["x"]),
                        float(h["y"]),
                        h.get("visualTraits", ""),
                        1 if h.get("behindCamera") else 0,
                    ),
                )

        for eid, e in data["edges"].items():
            na, nb = e["connects"]
            audio_val = json.dumps(e["audio"], ensure_ascii=False) if e.get("audio") else None
            conn.execute(
                """INSERT INTO edges (id, node_a, node_b, short_name, name, subtitle, description, image, accent_color, audio_json)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    eid,
                    na,
                    nb,
                    e["shortName"],
                    e["name"],
                    e["subtitle"],
                    e["description"],
                    e["image"],
                    e.get("accentColor"),
                    audio_val,
                ),
            )
            for ins in e.get("inspects", []):
                conn.execute(
                    """INSERT INTO inspects (scene_kind, scene_id, label, description, x, y, sound_cue, image)
                       VALUES ('edge', ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        eid,
                        ins["label"],
                        ins["description"],
                        float(ins["x"]),
                        float(ins["y"]),
                        ins.get("soundCue"),
                        ins.get("image"),
                    ),
                )
            for target_node, h in e["hotspots"].items():
                conn.execute(
                    """INSERT INTO portals (scene_kind, scene_id, target_id, label, hint, x, y, raw_x, raw_y, visual_traits)
                       VALUES ('edge', ?, ?, ?, '', ?, ?, ?, ?, '')""",
                    (
                        eid,
                        target_node,
                        h["label"],
                        float(h["x"]),
                        float(h["y"]),
                        float(h["x"]),
                        float(h["y"]),
                    ),
                )
        conn.commit()
    print(f"Initialized {DB_PATH} with {len(data['nodes'])} nodes and {len(data['edges'])} edges.")
    return 0


def find_gaps(conn: sqlite3.Connection) -> tuple[list[tuple[str, int]], list[str]]:
    nodes = conn.execute("SELECT id, image FROM nodes ORDER BY rowid").fetchall()
    edges = conn.execute("SELECT id, node_a, node_b, image FROM edges ORDER BY rowid").fetchall()

    degrees: dict[str, int] = {n["id"]: 0 for n in nodes}
    for e in edges:
        degrees[e["node_a"]] = degrees.get(e["node_a"], 0) + 1
        degrees[e["node_b"]] = degrees.get(e["node_b"], 0) + 1

    isolated_nodes = [(nid, deg) for nid, deg in degrees.items() if deg == 0]
    leaf_nodes = [(nid, deg) for nid, deg in degrees.items() if deg == 1]
    missing_assets: list[str] = []
    for row in list(nodes) + list(edges):
        if not (GAME_DIR / row["image"]).exists():
            missing_assets.append(row["image"])
    return isolated_nodes + leaf_nodes, missing_assets


def cmd_gaps(_args: argparse.Namespace) -> int:
    with connect_db() as conn:
        underconnected, missing_assets = find_gaps(conn)
        node_count = conn.execute("SELECT COUNT(*) FROM nodes").fetchone()[0]
        edge_count = conn.execute("SELECT COUNT(*) FROM edges").fetchone()[0]
        portal_count = conn.execute("SELECT COUNT(*) FROM portals").fetchone()[0]

    isolated = [(nid, deg) for nid, deg in underconnected if deg == 0]
    leaves = [(nid, deg) for nid, deg in underconnected if deg == 1]

    print(f"DB summary: {node_count} nodes, {edge_count} edges, {portal_count} portals")
    if isolated:
        print("Isolated nodes (degree == 0):")
        for nid, deg in isolated:
            print(f"  - {nid}: degree={deg}")
    else:
        print("Isolated nodes (degree == 0): NONE")

    if leaves:
        print("Leaf rooms (degree == 1, return-only allowed):")
        for nid, deg in leaves:
            print(f"  - {nid}: degree={deg}")
    else:
        print("Leaf rooms (degree == 1): NONE (all nodes have degree >= 2)")

    if missing_assets:
        print("Missing assets:")
        for img in missing_assets:
            print(f"  - {img}")
    else:
        print("Missing assets: NONE")
    return 0


def cmd_run(args: argparse.Namespace) -> int:
    jobs_path = Path(args.jobs)
    if not jobs_path.is_absolute():
        jobs_path = (GAME_DIR / jobs_path).resolve()
    jobs = json.loads(jobs_path.read_text(encoding="utf-8"))

    # 1. ComfyUI generation + VRAM free
    gen_cmd = [sys.executable, str(TOOLS_DIR / "gen_krea2_batch.py"), str(jobs_path)]
    rc = subprocess.run(gen_cmd, cwd=str(GAME_DIR)).returncode
    if rc != 0:
        raise RuntimeError(f"gen_krea2_batch.py exited with code {rc}")

    now = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    with connect_db() as conn:
        for job in jobs:
            conn.execute(
                """INSERT INTO generations (scene_id, prompt, seed, output_file, created_at)
                   VALUES (?, ?, ?, ?, ?)""",
                (
                    job["name"],
                    job["prompt"],
                    job.get("seed"),
                    f"assets/{job['output']}",
                    now,
                ),
            )
        conn.commit()

    # 2. Build 2x2 inspection sheets for Gemini Vision
    cmd_make_sheets(argparse.Namespace(inputs=[str(jobs_path)]))

    # 3. Optional local Qwen3-VL in LM Studio (disabled by default; Gemini Vision handles analysis)
    use_qwen = bool(getattr(args, "with_qwen", False)) or bool(
        CFG.get("vision_llm", {}).get("enabled", False)
    )
    if not use_qwen:
        print(
            "[Vision] Local Qwen3-VL skipped (Gemini Vision mode). "
            "Pass --with-qwen or set vision_llm.enabled=true in config.json to re-enable.",
            flush=True,
        )
        return 0

    model_name = CFG.get("vision_llm", {}).get("preferred_model", "qwen3-vl-8b-instruct")
    ctx_len = str(CFG.get("vision_llm", {}).get("context_length", 4096))
    lm_url = CFG.get("vision_llm", {}).get("url", "http://127.0.0.1:1234/v1")

    subprocess.run(
        ["lms", "load", model_name, "--context-length", ctx_len, "--yes"],
        check=True,
    )

    try:
        sys.path.insert(0, str(TOOLS_DIR))
        import test_qwen_bbox as qb

        results = []
        for job in jobs:
            img_path = ASSETS_DIR / job["output"]
            preds, elapsed, _ = qb.query_qwen_exits(lm_url, model_name, img_path)
            results.append(
                {
                    "name": job["name"],
                    "output": f"assets/{job['output']}",
                    "elapsed_s": elapsed,
                    "predictions": preds,
                }
            )
            print(
                f"[Qwen3-VL] {job['output']} ({elapsed}s): "
                + ", ".join(f"{p['label']}@({p['x_pct']},{p['y_pct']})" for p in preds),
                flush=True,
            )

        WORK_DIR.mkdir(parents=True, exist_ok=True)
        out_json = WORK_DIR / "qwen_latest.json"
        out_json.write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"Saved Qwen3-VL detections to {out_json}")
    finally:
        subprocess.run(["lms", "unload", "--all"], check=False)

    return 0


def cmd_export(args: argparse.Namespace) -> int:
    with connect_db() as conn:
        underconnected, missing_assets = find_gaps(conn)
        isolated_nodes = [(nid, deg) for nid, deg in underconnected if deg == 0]
        if missing_assets:
            raise RuntimeError(f"Cannot export; missing assets: {missing_assets}")
        if isolated_nodes:
            raise RuntimeError(f"Isolated nodes found (degree == 0): {isolated_nodes}")

        clusters_rows = conn.execute("SELECT * FROM clusters ORDER BY rowid").fetchall()
        nodes_rows = conn.execute("SELECT * FROM nodes ORDER BY rowid").fetchall()
        edges_rows = conn.execute("SELECT * FROM edges ORDER BY rowid").fetchall()

        clusters_dict: dict[str, Any] = {}
        for c in clusters_rows:
            clusters_dict[c["id"]] = {
                "id": c["id"],
                "shortName": c["short_name"],
                "name": c["name"],
                "accent": c["accent"],
                "worldPos": {
                    "x": int(c["world_x"]) if float(c["world_x"]).is_integer() else round(float(c["world_x"]), 2),
                    "y": int(c["world_y"]) if float(c["world_y"]).is_integer() else round(float(c["world_y"]), 2),
                },
                "entryNodeId": c["entry_node_id"],
            }

        nodes_dict: dict[str, Any] = {}
        for n in nodes_rows:
            portals = conn.execute(
                "SELECT * FROM portals WHERE scene_kind='node' AND scene_id=? ORDER BY id",
                (n["id"],),
            ).fetchall()
            ins_rows = conn.execute(
                "SELECT * FROM inspects WHERE scene_kind='node' AND scene_id=? ORDER BY id",
                (n["id"],),
            ).fetchall()
            node_obj: dict[str, Any] = {
                "id": n["id"],
                "clusterId": n["cluster_id"],
                "shortName": n["short_name"],
                "name": n["name"],
                "subtitle": n["subtitle"],
                "description": n["description"],
                "image": n["image"],
                "mapPos": {
                    "x": int(n["map_x"]) if float(n["map_x"]).is_integer() else round(float(n["map_x"]), 2),
                    "y": int(n["map_y"]) if float(n["map_y"]).is_integer() else round(float(n["map_y"]), 2),
                },
                "hotspots": [
                    {
                        "targetEdgeId": p["target_id"],
                        "label": p["label"],
                        "hint": p["hint"] or "",
                        "x": int(p["x"]) if float(p["x"]).is_integer() else round(float(p["x"]), 2),
                        "y": int(p["y"]) if float(p["y"]).is_integer() else round(float(p["y"]), 2),
                        **({"behindCamera": True} if p["behind_camera"] else {}),
                    }
                    for p in portals
                ],
            }
            if n["accent_color"]:
                node_obj["accentColor"] = n["accent_color"]
            if n["audio_json"]:
                node_obj["audio"] = json.loads(n["audio_json"])
            if ins_rows:
                node_obj["inspects"] = [
                    {
                        "label": ins["label"],
                        "description": ins["description"],
                        "x": int(ins["x"]) if float(ins["x"]).is_integer() else round(float(ins["x"]), 2),
                        "y": int(ins["y"]) if float(ins["y"]).is_integer() else round(float(ins["y"]), 2),
                        **({"soundCue": ins["sound_cue"]} if ins["sound_cue"] else {}),
                        **({"image": ins["image"]} if ins["image"] else {}),
                    }
                    for ins in ins_rows
                ]
            nodes_dict[n["id"]] = node_obj

        edges_dict: dict[str, Any] = {}
        for e in edges_rows:
            portals = conn.execute(
                "SELECT * FROM portals WHERE scene_kind='edge' AND scene_id=? ORDER BY id",
                (e["id"],),
            ).fetchall()
            ins_rows = conn.execute(
                "SELECT * FROM inspects WHERE scene_kind='edge' AND scene_id=? ORDER BY id",
                (e["id"],),
            ).fetchall()
            hotspots_obj = {}
            for p in portals:
                hotspots_obj[p["target_id"]] = {
                    "x": int(p["x"]) if float(p["x"]).is_integer() else round(float(p["x"]), 2),
                    "y": int(p["y"]) if float(p["y"]).is_integer() else round(float(p["y"]), 2),
                    "label": p["label"],
                }
            edge_obj: dict[str, Any] = {
                "id": e["id"],
                "shortName": e["short_name"],
                "name": e["name"],
                "subtitle": e["subtitle"],
                "description": e["description"],
                "image": e["image"],
                "connects": [e["node_a"], e["node_b"]],
                "hotspots": hotspots_obj,
            }
            if e["accent_color"]:
                edge_obj["accentColor"] = e["accent_color"]
            if e["audio_json"]:
                edge_obj["audio"] = json.loads(e["audio_json"])
            if ins_rows:
                edge_obj["inspects"] = [
                    {
                        "label": ins["label"],
                        "description": ins["description"],
                        "x": int(ins["x"]) if float(ins["x"]).is_integer() else round(float(ins["x"]), 2),
                        "y": int(ins["y"]) if float(ins["y"]).is_integer() else round(float(ins["y"]), 2),
                        **({"soundCue": ins["sound_cue"]} if ins["sound_cue"] else {}),
                        **({"image": ins["image"]} if ins["image"] else {}),
                    }
                    for ins in ins_rows
                ]
            edges_dict[e["id"]] = edge_obj

    payload = {"clusters": clusters_dict, "nodes": nodes_dict, "edges": edges_dict}
    GRAPH_JS.write_text(
        "window.LIMINAL_GRAPH = " + json.dumps(payload, indent=2, ensure_ascii=False) + ";\n",
        encoding="utf-8",
    )

    stamp = dt.datetime.now().strftime("%Y%m%d%H%M")
    html = INDEX_HTML.read_text(encoding="utf-8")
    updated_html = re.sub(r"\?v=\d+", f"?v={stamp}", html)
    INDEX_HTML.write_text(updated_html, encoding="utf-8")

    print(
        f"Exported {len(nodes_dict)} nodes and {len(edges_dict)} edges to {GRAPH_JS.name} "
        f"(cache-buster ?v={stamp})."
    )
    return 0


def cmd_make_sheets(args: argparse.Namespace) -> int:
    """Pack scene images into 2x2 sheets (2048x1200 total, 1024x600 per tile) for fast VLM inspection."""
    from PIL import Image, ImageDraw

    paths: list[Path] = []
    for item in args.inputs:
        p = Path(item)
        if not p.is_absolute():
            p = (GAME_DIR / p).resolve()
        if p.suffix.lower() == ".json":
            jobs = json.loads(p.read_text(encoding="utf-8"))
            for j in jobs:
                paths.append(ASSETS_DIR / j["output"])
        else:
            paths.append(p)

    paths = [p for p in paths if p.exists()]
    if not paths:
        raise RuntimeError("No existing image files found for make-sheets.")

    out_dir = WORK_DIR / "sheets"
    out_dir.mkdir(parents=True, exist_ok=True)
    for old in out_dir.glob("sheet_*.png"):
        old.unlink()

    tile_w, tile_h = 1024, 600
    created: list[Path] = []
    for sheet_idx in range(0, len(paths), 4):
        chunk = paths[sheet_idx : sheet_idx + 4]
        canvas = Image.new("RGB", (tile_w * 2, tile_h * 2), (12, 16, 22))
        draw = ImageDraw.Draw(canvas)
        for i, img_path in enumerate(chunk):
            col, row = i % 2, i // 2
            ox, oy = col * tile_w, row * tile_h
            with Image.open(img_path) as im:
                tile = im.convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
            canvas.paste(tile, (ox, oy))
            draw.rectangle([ox, oy, ox + tile_w - 1, oy + tile_h - 1], outline=(70, 90, 110), width=2)
            label = f"[{i + 1}] {img_path.name}"
            draw.rectangle([ox + 8, oy + 8, ox + 18 + len(label) * 7, oy + 30], fill=(10, 14, 20))
            draw.text((ox + 14, oy + 13), label, fill=(240, 246, 252))
        out_path = out_dir / f"sheet_{sheet_idx // 4 + 1}.png"
        canvas.save(out_path, format="PNG")
        created.append(out_path)
        print(f"Created 2x2 sheet ({len(chunk)} tiles): {out_path}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="SQLite orchestrator for liminal_game")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("init-db", help="Import graph-data.js into tools/liminal.db")
    sub.add_parser("gaps", help="Report leaf nodes and missing assets")

    p_run = sub.add_parser("run", help="Generate batch in ComfyUI and build 2x2 sheets (optional --with-qwen)")
    p_run.add_argument("jobs", help="Path to jobs JSON")
    p_run.add_argument("--with-qwen", action="store_true", help="Enable local LM Studio Qwen3-VL exit detection")

    p_exp = sub.add_parser("export", help="Validate DB, export graph-data.js, and bump ?v= in index.html")
    p_exp.add_argument("--allow-leaves", action="store_true", help="Allow exporting nodes with degree < 2")

    p_sh = sub.add_parser("make-sheets", help="Pack images (or a jobs JSON) into 2x2 2048x1200 inspection sheets")
    p_sh.add_argument("inputs", nargs="+", help="Image paths or jobs JSON file(s)")

    args = parser.parse_args()
    if args.cmd == "init-db":
        return cmd_init_db(args)
    if args.cmd == "gaps":
        return cmd_gaps(args)
    if args.cmd == "run":
        return cmd_run(args)
    if args.cmd == "export":
        return cmd_export(args)
    if args.cmd == "make-sheets":
        return cmd_make_sheets(args)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
