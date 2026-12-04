"""Generate liminal_game assets in ComfyUI (Krea2 Turbo 1024x600 -> 2048x1200) from config.json.

Usage:
    python tools/gen_krea2_batch.py jobs.json

Where jobs.json is a list of objects:
    [
      {"name": "loc_new", "output": "loc_new.png", "prompt": "...", "seed": 71001}
    ]
"""

from __future__ import annotations

import json
import random
import shutil
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

import requests

GAME_DIR = Path(__file__).resolve().parent.parent
CFG = json.loads((GAME_DIR / "config.json").read_text(encoding="utf-8"))
COMFY_CFG = CFG["comfyui"]

COMFY_URL = COMFY_CFG["url"]
TEMPLATE_WF = Path(COMFY_CFG["template_workflow"])
WORK_DIR = Path(COMFY_CFG["work_dir"])
MCP_PYTHON = Path(COMFY_CFG["mcp_python"])
ASSETS_DIR = GAME_DIR / CFG["project"]["assets_dir"]


def wait_for_comfy(timeout_s: int = 60) -> None:
    t0 = time.monotonic()
    while time.monotonic() - t0 < timeout_s:
        try:
            if requests.get(f"{COMFY_URL}/system_stats", timeout=2).status_code == 200:
                return
        except requests.RequestException:
            pass
        time.sleep(1.0)
    raise RuntimeError(f"ComfyUI is not reachable at {COMFY_URL}.")


def prepare_workflow(job: dict[str, Any]) -> Path:
    WORK_DIR.mkdir(parents=True, exist_ok=True)
    work_wf = WORK_DIR / f"liminal_{job['name']}.json"
    shutil.copy2(TEMPLATE_WF, work_wf)

    seed = int(job.get("seed") or random.randint(1, 2_147_483_647))
    overrides = [
        {"address": "65.text", "value": job["prompt"]},
        {"address": "68.seed", "value": seed},
        {"address": "102.seed", "value": seed + 100},
        {"address": "112.filename_prefix", "value": f"{job['name']}_base"},
        {"address": "113.filename_prefix", "value": f"{job['name']}_x2"},
        {"address": "157/177.width", "value": int(COMFY_CFG["base_width"])},
        {"address": "157/177.height", "value": int(COMFY_CFG["base_height"])},
        {"address": "180.select", "value": bool(COMFY_CFG["upscale_enabled"])},
        {"address": "152.scale_by", "value": float(COMFY_CFG["upscale_factor"])},
    ]

    comfy_exe = MCP_PYTHON.parent / "comfy.exe"
    slot_args = []
    for item in overrides:
        val = item["value"]
        val_str = json.dumps(val) if isinstance(val, (bool, int, float)) else str(val)
        slot_args.append(f"{item['address']}={val_str}")

    proc = subprocess.run(
        [str(comfy_exe), "workflow", "set-slot", str(work_wf), "--in-place", *slot_args],
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Failed to set workflow slots for {work_wf.name}: {proc.stderr}\n{proc.stdout}")
    return work_wf


def convert_to_api(wf_path: Path, object_info: dict[str, Any]) -> dict[str, Any]:
    helper = (
        "import json, sys; "
        "from comfy_cli.workflow_to_api import convert_ui_to_api, is_api_format; "
        "wf = json.load(open(sys.argv[1], 'r', encoding='utf-8')); "
        "oi = json.load(sys.stdin); "
        "api = wf if is_api_format(wf) else convert_ui_to_api(wf, oi); "
        "print(json.dumps(api))"
    )
    proc = subprocess.run(
        [str(MCP_PYTHON), "-c", helper, str(wf_path)],
        input=json.dumps(object_info),
        capture_output=True,
        text=True,
        encoding="utf-8",
        timeout=30,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Conversion error for {wf_path.name}: {proc.stderr}")
    return json.loads(proc.stdout)


def run_job(job: dict[str, Any], object_info: dict[str, Any]) -> Path:
    wf_path = prepare_workflow(job)
    api_prompt = convert_to_api(wf_path, object_info)
    t0 = time.monotonic()
    resp = requests.post(f"{COMFY_URL}/prompt", json={"prompt": api_prompt}, timeout=15)
    resp.raise_for_status()
    prompt_id = resp.json()["prompt_id"]
    print(f">>> Queued {job['name']} (prompt_id={prompt_id})", flush=True)

    while True:
        time.sleep(2.5)
        h = requests.get(f"{COMFY_URL}/history/{prompt_id}", timeout=5).json()
        if prompt_id not in h:
            continue
        item = h[prompt_id]
        st = item.get("status", {})
        if st.get("status_str") == "error":
            raise RuntimeError(f"ComfyUI error for {job['name']}: {st}")
        outputs = item.get("outputs", {})
        if st.get("completed") or outputs:
            img_info = (outputs.get("113", {}).get("images") or [None])[0]
            if img_info is None:
                for out in outputs.values():
                    if out.get("images"):
                        img_info = out["images"][0]
                        break
            if img_info is None:
                raise RuntimeError(f"No output image for {prompt_id}")

            img_bytes = requests.get(
                f"{COMFY_URL}/view",
                params={
                    "filename": img_info["filename"],
                    "subfolder": img_info.get("subfolder", ""),
                    "type": img_info.get("type", "output"),
                },
                timeout=30,
            ).content
            out_path = ASSETS_DIR / job["output"]
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_bytes(img_bytes)
            print(f"    DONE in {time.monotonic() - t0:.1f}s -> {out_path}", flush=True)
            return out_path


def free_vram() -> None:
    try:
        requests.post(f"{COMFY_URL}/free", json={"unload_models": True, "free_memory": True}, timeout=10)
        print("ComfyUI VRAM freed.", flush=True)
    except requests.RequestException:
        pass


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python tools/gen_krea2_batch.py <jobs.json>", file=sys.stderr)
        return 1
    jobs = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    wait_for_comfy()
    object_info = requests.get(f"{COMFY_URL}/object_info", timeout=15).json()
    try:
        for job in jobs:
            run_job(job, object_info)
    finally:
        if COMFY_CFG.get("free_vram_after_batch", True):
            free_vram()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
