# Liminal Game — ComfyUI MCP & Krea2 Agent Instructions

- **ComfyUI Server:** Local ComfyUI runs on `http://127.0.0.1:8190` (never `8188`).
- **Workflow Template:** Always use `C:\Users\kw314\Pictures\ComfyUI_ins2\Comfy_ins2\ComfyUI\user\default\workflows\MCP_v2.json`.
  - **Never edit the template directly.** Copy it to `work/liminal_<name>.json` first.
  - **Do NOT use generic `generate_image`** — always use the `MCP_v2.json` Krea2 Turbo workflow.
- **Locked Asset Format:**
  - Base resolution: `1024x600` (`157/177.width = 1024`, `157/177.height = 600`).
  - Upscale x2: `180.select = true`, `152.scale_by = 2` → final `2048x1200` PNG from output node `113`.
  - Save **only** the upscaled `2048x1200` PNG to `assets/`.
- **How to Generate Images:**
  1. **Batch script (multiple scenes):** `python tools/gen_krea2_batch.py <jobs.json>` (reads `config.json` and writes directly to `assets/`).
  2. **Direct `comfy-mcp` MCP tools:**
     - Call `server_info` to confirm ComfyUI is reachable on `http://127.0.0.1:8190`.
     - Copy `MCP_v2.json` to `work/liminal_<name>.json`.
     - Call `set_workflow_slot` for `65.text` (positive-only prompt), `68.seed`, `102.seed`, `112.filename_prefix`, `113.filename_prefix`, `157/177.width=1024`, `157/177.height=600`, `180.select=true`, `152.scale_by=2`.
     - Run `run_workflow(workflow_path=..., wait=False)` → `job(action="wait", prompt_id=...)` → `fetch_outputs(prompt_id=..., out_dir=...)` and save only the upscaled node `113` PNG to `assets/`.
- **VRAM Management (8 GB RTX 5070 Laptop):**
  - Generate sequentially and always call `free_memory()` (or `POST http://127.0.0.1:8190/free`) after a batch.
  - Never run ComfyUI Krea2 and LM Studio VLM (`qwen3-vl-8b-instruct`) at the same time.
- **Prompting & Graph Rules:** See `KREA2_ASSET_AGENT_GUIDE.md` and `config.json` for full prompting, portal framing, and visual inspection steps.
