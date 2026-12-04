"""Generate full-resolution (1200x1200) square Krea2 close-up assets for inspect hotspots.

Crops a 1:1 square region around (x%, y%) from the parent scene's 2048x1200 image,
resizes to 600x600, uploads to ComfyUI (http://127.0.0.1:8190), and runs MCP_v2.json
in img2img mode (VAEEncode -> KSampler denoise -> 2x upscale -> 1200x1200 PNG).

Usage:
    python tools/gen_inspect_closeup.py <jobs_inspect.json>
"""

from __future__ import annotations

import copy
import json
import sys
import time
from pathlib import Path
from typing import Any

import requests
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_krea2_batch as batch

GAME_DIR = batch.GAME_DIR
WORK_DIR = batch.WORK_DIR
ASSETS_DIR = batch.ASSETS_DIR
COMFY_URL = batch.COMFY_URL


def crop_inspect_region(
    src_path: Path,
    x_pct: float,
    y_pct: float,
    out_path: Path,
    crop_size_ratio: float = 0.56,
) -> Path:
    """Crop a 1:1 square region centered around (x_pct, y_pct) and resize to 600x600."""
    img = Image.open(src_path).convert("RGB")
    w, h = img.size
    crop_size = max(256, min(w, h, int(round(min(w, h) * crop_size_ratio))))

    cx = (x_pct / 100.0) * w
    cy = (y_pct / 100.0) * h
    left = int(round(cx - crop_size / 2.0))
    top = int(round(cy - crop_size / 2.0))
    left = max(0, min(w - crop_size, left))
    top = max(0, min(h - crop_size, top))

    cropped = img.crop((left, top, left + crop_size, top + crop_size))
    resized = cropped.resize((600, 600), Image.Resampling.LANCZOS)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    resized.save(out_path, format="PNG")
    return out_path


def upload_comfy_image(img_path: Path) -> str:
    with img_path.open("rb") as f:
        resp = requests.post(
            f"{COMFY_URL}/upload/image",
            files={"image": (img_path.name, f, "image/png")},
            data={"overwrite": "true"},
            timeout=30,
        )
    resp.raise_for_status()
    data = resp.json()
    return str(data["name"])


def build_img2img_api_prompt(
    base_api: dict[str, Any],
    job: dict[str, Any],
    uploaded_name: str,
) -> dict[str, Any]:
    api = batch.build_job_api_prompt(base_api, job)
    denoise = float(job.get("denoise", 0.66))

    api["901"] = {
        "class_type": "LoadImage",
        "inputs": {"image": uploaded_name},
    }
    api["902"] = {
        "class_type": "VAEEncode",
        "inputs": {"pixels": ["901", 0], "vae": ["64", 0]},
    }
    api["68"]["inputs"]["latent_image"] = ["902", 0]
    api["68"]["inputs"]["denoise"] = denoise
    return api


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: python tools/gen_inspect_closeup.py <jobs_inspect.json>")
        sys.exit(1)

    jobs_path = Path(sys.argv[1])
    jobs: list[dict[str, Any]] = json.loads(jobs_path.read_text(encoding="utf-8"))
    if not jobs:
        print("No jobs in file.")
        return

    batch.wait_for_comfy()
    object_info = requests.get(f"{COMFY_URL}/object_info", timeout=30).json()
    base_api = batch.build_base_api_template(object_info)

    queued: list[tuple[dict[str, Any], str, float]] = []
    for i, job in enumerate(jobs, 1):
        src_img = GAME_DIR / job["source_image"]
        crop_path = WORK_DIR / f"crop_{job['name']}.png"
        crop_inspect_region(
            src_img,
            float(job["x"]),
            float(job["y"]),
            crop_path,
            crop_size_ratio=float(job.get("crop_ratio", 0.56)),
        )
        uploaded_name = upload_comfy_image(crop_path)
        api_prompt = build_img2img_api_prompt(base_api, job, uploaded_name)

        t0 = time.monotonic()
        resp = requests.post(
            f"{COMFY_URL}/prompt",
            json={"prompt": api_prompt},
            timeout=30,
        )
        resp.raise_for_status()
        prompt_id = resp.json()["prompt_id"]
        print(f"[{i}/{len(jobs)}] Queued close-up {job['name']} (crop={crop_path.name}, denoise={job.get('denoise', 0.66)}) -> {prompt_id}")
        queued.append((job, prompt_id, t0))

    for job, prompt_id, t0 in queued:
        out_path = batch._poll_prompt_until_done(job, prompt_id, t0)
        print(f"[DONE] {job['output']} -> {out_path}")

    try:
        requests.post(f"{COMFY_URL}/free", json={"unload_models": True, "free_memory": True}, timeout=10)
        print("[VRAM] Freed ComfyUI memory.")
    except requests.RequestException:
        pass


if __name__ == "__main__":
    main()
