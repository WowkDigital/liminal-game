---
name: liminal-game-builder
description: >-
  Interactive end-to-end wizard for expanding or building the Liminal Game map:
  asks the user how many rooms to generate and whether to auto-design or use a
  chosen aesthetic/style, plans the connected graph, generates 2048x1200 Krea2
  assets in ComfyUI, detects and calibrates exit hotspots, exports graph-data.js,
  deploys to the live VPS website, and returns the updated live URL.
  Use when the user asks to generate new rooms, expand the map, build a new
  liminal wing, or run the full liminal map creation and deployment workflow.
---

# Liminal Map Builder (End-to-End Wizard)

Interactive workflow for generating new rooms and transitions in `liminal_game`, calibrating exits, exporting the playable map, and deploying the updated version to `https://lim-game.vps.wowkdigitalx.pl`.

Follow all workspace rules in [GEMINI.md](../../../GEMINI.md), [KREA2_ASSET_AGENT_GUIDE.md](../../../KREA2_ASSET_AGENT_GUIDE.md), and [config.json](../../../config.json).

---

## Step 1: Start Live Progress Server First & Gather User Preferences

**Mandatory Startup Rule (First Action):**
1. **Before planning, inspecting the graph, or generating anything**, verify whether `http://127.0.0.1:8799` is running; if not, start `python tools/progress_server.py` as a background daemon (`IsDaemon: true`) from `c:\Users\kw314\Documents\AG_2.0\liminal_game`:
   ```powershell
   python tools/progress_server.py
   ```
   - Clear any stale `work/pipeline_error.json` / `work/pipeline.log` from previous runs when starting a new batch.
   - **Immediately send the clickable Live Progress link `http://127.0.0.1:8799` to the user** before proceeding to graph planning or ComfyUI generation.
   - All project UI, graph text, and Live Progress dashboard strings are in **English** (even if the user writes prompts in Polish).
   - If any step fails later, `progress_server.py` automatically surfaces errors from `work/pipeline.log` (or `work/pipeline_error.json` with `{"code": "ERR_...", "message": "..."}`) in the Live Progress banner with an error code and reason.

2. Gather user preferences using `ask_question` (or a short structured prompt if custom text is needed):

1. **Number of rooms (`N`):**
   - Options: `2 rooms (small wing)`, `3 rooms (recommended cluster)`, `5 rooms (large expansion)`, or `Custom number`.
2. **Mode & Aesthetic / Style:**
   - **Auto-design (Recommended):** Agent invents cohesive liminal rooms and transitions automatically that complement the existing graph.
   - **Choose a style:** User picks a concrete theme (e.g., *Flooded Brutalist / Poolrooms*, *90s Corporate / Backrooms*, *Retro-Futuristic CRT / Server Halls*, *Abandoned Transit / Underground*, *Overgrown Conservatory / Concrete Ruins*, or *Custom description*).
   - If the user picks *Custom description* or wants to name specific rooms, ask them briefly in plain text before proceeding.
3. **Graph Integration:**
   - **Expand existing map (Recommended):** Connect the new rooms to existing nodes in `graph-data.js` (keeping all nodes degree ≥ 2).
   - **Replace / Fresh map:** Start a standalone map with only the newly generated rooms (only if explicitly requested).

---

## Step 2: Check Environment & Current Graph State

Run from `c:\Users\kw314\Documents\AG_2.0\liminal_game` (only after the Live Progress server is up and its link has been sent to the user):

1. Sync SQLite DB with `graph-data.js` and inspect current gaps:
   ```powershell
   python tools/pipeline.py init-db
   python tools/pipeline.py gaps
   ```
3. Verify local ComfyUI is reachable on `http://127.0.0.1:8190` (via `server_info` MCP tool or `Invoke-WebRequest http://127.0.0.1:8190/system_stats`).
   - **VRAM rule (8 GB):** Never run ComfyUI Krea2 and LM Studio VLM (`qwen3-vl-8b-instruct`) simultaneously.

---

## Step 3: Plan the Spatial Graph & Prompts

Design the `N` new location nodes (`loc_<id>.png`) and the connecting transition edges (`trans_<id>.png`):

1. **Topology & Minimap (`mapPos`):**
   - Read current `nodes` and `mapPos` from `graph-data.js`.
   - Every node MUST be connected (`degree >= 1`, no isolated `degree == 0` nodes). Standard rooms target **2–3 exits** (up to 4 for hubs), while **selected atmospheric rooms may be leaf nodes (`degree == 1`)** where the only action is turning back the way you came.
   - Choose planar `mapPos: {x, y}` coordinates (roughly within `x: 20..360`, `y: 20..265` or expanding cleanly outward) so minimap edges do not cross or overlap existing nodes.
2. **Co-Designed Continuity (Mode B) & Rich Interior Composition:**
   - Define shared bridge motifs between each pair of connected rooms so each transition blends the visual traits, materials, and lighting of both endpoints.
   - Use **`behindCamera: true`** on return/entrance portals whenever you want to keep the frame focused on **rich interior storytelling and props** (~80% of the prompt) with only **1–2 forward exits** (or **0 visible exits** for a `degree == 1` leaf room). `app.js` hides `behindCamera` markers on the canvas and provides a `↓` return card in `quick-actions`.
3. **Krea2 Prompting Rules (Mandatory):**
   - Never use generic `generate_image`. Always use `MCP_v2.json` via `tools/gen_krea2_batch.py` or `comfy-mcp`.
   - Start prompts with: `Eye-level first-person wide-angle 24mm architectural photograph of ...`
   - **Positive-only phrasing** (no `no people`, `no text` — use `empty deserted`, `vacant`, `unoccupied`, `silent`).
   - Place visible exits in distinct horizontal zones so markers never overlap on mobile:
     - **0 visible exits (leaf with `behindCamera: true`):** Full-frame rich interior composition; return via `quick-actions`.
     - **1 visible exit:** Center-back `[40%–60%]` or off-center `[25%–35%]` / `[65%–75%]`.
     - **2 visible exits:** Left `[14%–26%]`, Right `[74%–86%]`
     - **3 visible exits:** Left `[12%–22%]`, Center-back `[44%–56%]`, Right `[78%–88%]`
     - **4 visible exits:** `[10%–18%]`, `[32%–40%]`, `[60%–68%]`, `[82%–90%]`
   - Keep visible portal centers inside `y ∈ [28%, 76%]`.

---

## Step 4: Generate Assets & Detect Exits

1. Write a batch jobs file `work/jobs_batch.json` containing all new locations and transitions:
   ```json
   [
     {
       "name": "loc_example",
       "output": "loc_example.png",
       "prompt": "Eye-level first-person wide-angle 24mm architectural photograph of ...",
       "seed": 81001
     }
   ]
   ```
2. Run the pipeline (ComfyUI Krea2 `1024x600` → x2 `2048x1200` → `POST /free` → LM Studio `qwen3-vl-8b-instruct` bbox detection → `lms unload --all`):
   ```powershell
   python tools/pipeline.py run work\jobs_batch.json
   ```
   - *Fallback:* If LM Studio is unavailable or fails on any image, run `python tools/gen_krea2_batch.py work\jobs_batch.json` for image generation only, then rely on **Step 5** Gemini Vision calibration.
3. **Visual Inspection & Calibration (Mandatory):**
   - Inspect every generated `assets/<file>.png` directly using `read_file`.
   - Verify image quality, liminal atmosphere, and clear walkable exits. If any scene has broken geometry or missing exits, adjust its prompt/seed and regenerate that single job.
   - Calibrate exact `(x%, y%)` coordinates (using `work/qwen_latest.json` as a starting point when available) so every marker sits squarely on its walkable door/arch/path center, avoiding transoms, reflections, and overlaps.

---

## Step 5: Update Database & Export Map

1. Insert the new `nodes`, `edges`, and calibrated `portals` into `tools/liminal.db` (and update any existing node portals if new edges connect to existing rooms).
2. Validate graph integrity and zero missing assets:
   ```powershell
   python tools/pipeline.py gaps
   ```
   Confirm output shows `Isolated nodes (degree == 0): NONE` and `Missing assets: NONE` (intentional `degree == 1` leaf rooms are allowed).
3. Export `graph-data.js` and bump cache-buster `?v=` in `index.html`:
   ```powershell
   python tools/pipeline.py export
   ```
4. Run the offline sanity check:
   ```powershell
   python tools/test_qwen_bbox.py --dry-run
   ```

---

## Step 6: Deploy Updated Website & Report Live Link

1. Upload **only web runtime files** (`index.html`, `styles.css`, `app.js`, `graph-data.js`, `assets/`) to the VPS configured in `config.json` (never upload `tools/`, `work/`, or `test_results/`):
   ```powershell
   scp index.html styles.css app.js graph-data.js deploy@178.250.46.209:/home/deploy/lim-game/
   scp -r assets/* deploy@178.250.46.209:/home/deploy/lim-game/assets/
   ssh deploy@178.250.46.209 "chmod -R a+rX /home/deploy/lim-game"
   ```
2. Verify the live site responds with HTTP 200 and serves the updated version:
   ```powershell
   curl.exe -sI https://lim-game.vps.wowkdigitalx.pl
   ```
3. **Final Report to User:**
   - Summarize the newly added rooms, transitions, and total map size.
   - Provide the clickable live URL with the new version timestamp (`?v=...` from `index.html`):
     **https://lim-game.vps.wowkdigitalx.pl**
