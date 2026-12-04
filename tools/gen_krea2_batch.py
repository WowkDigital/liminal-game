"""Generate liminal_game assets in ComfyUI (Krea2 Turbo 1024x600 -> 2048x1200) from config.json.

Usage:
    python tools/gen_krea2_batch.py jobs.json

Where jobs.json is a list of objects:
    [
      {"name": "loc_new", "output": "loc_new.png", "prompt": "...", "seed": 71001}
    ]
"""

from __future__ import annotations

import copy
import json
import random
import shutil
import subprocess
import sys
import time
import uuid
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


def build_base_api_template(object_info: dict[str, Any]) -> dict[str, Any]:
    """Convert MCP_v2.json to ComfyUI API format once and apply static config."""
    api = convert_to_api(TEMPLATE_WF, object_info)
    base_w = int(COMFY_CFG["base_width"])
    base_h = int(COMFY_CFG["base_height"])
    for node_id, node in api.items():
        if node_id == "157:177" or (node_id.startswith("157:") and node.get("class_type") == "EmptyLatentImage"):
            node["inputs"]["width"] = base_w
            node["inputs"]["height"] = base_h
    if "180" in api:
        api["180"]["inputs"]["select"] = bool(COMFY_CFG["upscale_enabled"])
    if "152" in api:
        api["152"]["inputs"]["scale_by"] = float(COMFY_CFG["upscale_factor"])
    return api


def build_job_api_prompt(base_api: dict[str, Any], job: dict[str, Any]) -> dict[str, Any]:
    """Clone pre-converted API workflow in memory and inject per-job prompt/seeds/prefixes."""
    api = copy.deepcopy(base_api)
    seed = int(job.get("seed") or random.randint(1, 2_147_483_647))
    api["65"]["inputs"]["text"] = job["prompt"]
    api["68"]["inputs"]["seed"] = seed
    api["102"]["inputs"]["seed"] = seed + 100
    api["112"]["inputs"]["filename_prefix"] = f"{job['name']}_base"
    api["113"]["inputs"]["filename_prefix"] = f"{job['name']}_x2"
    return api


def _save_job_output(job: dict[str, Any], prompt_id: str, item: dict[str, Any], t0: float) -> Path:
    st = item.get("status", {})
    if st.get("status_str") == "error":
        raise RuntimeError(f"ComfyUI error for {job['name']}: {st}")
    outputs = item.get("outputs", {})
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
        timeout=60,
    ).content
    out_path = ASSETS_DIR / job["output"]
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(img_bytes)
    print(f"    DONE in {time.monotonic() - t0:.1f}s -> {out_path}", flush=True)
    return out_path


def _poll_prompt_until_done(job: dict[str, Any], prompt_id: str, t0: float) -> Path:
    while True:
        time.sleep(0.5)
        try:
            h = requests.get(f"{COMFY_URL}/history/{prompt_id}", timeout=30).json()
        except requests.RequestException:
            continue
        if prompt_id not in h:
            continue
        item = h[prompt_id]
        st = item.get("status", {})
        outputs = item.get("outputs", {})
        if st.get("status_str") == "error" or st.get("completed") or outputs:
            return _save_job_output(job, prompt_id, item, t0)


def run_job(job: dict[str, Any], object_info: dict[str, Any]) -> Path:
    base_api = build_base_api_template(object_info)
    api_prompt = build_job_api_prompt(base_api, job)
    t0 = time.monotonic()
    resp = requests.post(f"{COMFY_URL}/prompt", json={"prompt": api_prompt}, timeout=30)
    resp.raise_for_status()
    prompt_id = resp.json()["prompt_id"]
    print(f">>> Queued {job['name']} (prompt_id={prompt_id})", flush=True)
    return _poll_prompt_until_done(job, prompt_id, t0)


def run_batch_prequeued(jobs: list[dict[str, Any]], object_info: dict[str, Any]) -> list[Path]:
    """Pre-convert template once and pre-queue all jobs so ComfyUI never idles between images."""
    if not jobs:
        return []
    t_prep = time.monotonic()
    base_api = build_base_api_template(object_info)
    client_id = uuid.uuid4().hex
    queued: list[tuple[dict[str, Any], str, float]] = []

    for job in jobs:
        api_prompt = build_job_api_prompt(base_api, job)
        resp = requests.post(
            f"{COMFY_URL}/prompt",
            json={"prompt": api_prompt, "client_id": client_id},
            timeout=30,
        )
        resp.raise_for_status()
        prompt_id = resp.json()["prompt_id"]
        queued.append((job, prompt_id, time.monotonic()))
        print(f">>> Pre-queued {job['name']} (prompt_id={prompt_id})", flush=True)

    print(
        f"Pre-queued {len(queued)} jobs in {time.monotonic() - t_prep:.2f}s; collecting outputs...",
        flush=True,
    )
    results: list[Path] = []
    for idx, (job, prompt_id, _) in enumerate(queued):
        t_wait = time.monotonic()
        results.append(_poll_prompt_until_done(job, prompt_id, t_wait if idx > 0 else queued[0][2]))
    return results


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
    object_info = requests.get(f"{COMFY_URL}/object_info", timeout=30).json()
    try:
        run_batch_prequeued(jobs, object_info)
    finally:
        if COMFY_CFG.get("free_vram_after_batch", True):
            free_vram()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
