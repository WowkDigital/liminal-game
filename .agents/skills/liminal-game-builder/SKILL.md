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

1. **Topology, Clusters & Minimap (`clusters`, `mapPos`):**
   - Read current `clusters` and `nodes` from `graph-data.js` / `tools/liminal.db`.
   - When adding a **new themed cluster**, insert a row into `clusters` (`id`, `short_name`, `name`, `accent`, `world_x`, `world_y`, `entry_node_id`), place its nodes in local `340×250` `mapPos` coordinates, and register a matching Lucide icon in `CLUSTER_ICONS` inside [app.js](../../../app.js).
   - Every node MUST be connected (`degree >= 1`, no isolated `degree == 0` nodes). Standard rooms target **2–3 exits** (up to 4 for hubs), while **selected atmospheric rooms may be leaf nodes (`degree == 1`)** where the only action is turning back the way you came.
2. **Co-Designed Continuity (Mode B) & Rich Interior Composition:**
   - Define shared bridge motifs between each pair of connected rooms so each transition blends the visual traits, materials, and lighting of both endpoints.
   - Use **`behindCamera: true`** on return/entrance portals whenever you want to keep the frame focused on **rich interior storytelling and props** (~80% of the prompt) with only **1–2 forward exits** (or **0 visible exits** for a `degree == 1` leaf room). `app.js` renders `behindCamera` exits on the stage as a bottom-center rectangular `.behind-camera-dock` button with a Lucide `arrow-down` icon (so every room stays navigable even when the bottom bar is hidden).
3. **Krea2 Prompting Rules (Mandatory):**
   - Never use generic `generate_image`. Always use `MCP_v2.json` via `tools/gen_krea2_batch.py` or `comfy-mcp`.
   - Start prompts with: `Eye-level first-person wide-angle 24mm architectural photograph of ...`
   - **Positive-only phrasing** (no `no people`, `no text` — use `empty deserted`, `vacant`, `unoccupied`, `silent`).
   - Place visible exits in distinct horizontal zones so markers never overlap on mobile:
     - **0 visible exits (leaf with `behindCamera: true`):** Full-frame rich interior composition; return via the bottom-center `.behind-camera-dock` button on the graphic.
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
2. Run the pipeline (ComfyUI Krea2 `1024x600` → x2 `2048x1200` → `POST /free` → automatic `2×2` sheet generation in `work/sheets/`; local Qwen3-VL is disabled by default so Gemini Vision handles all visual analysis, and can be re-enabled anytime via `--with-qwen` or `"enabled": true` in `config.json`):
   ```powershell
   python tools/pipeline.py run work\jobs_batch.json
   ```
   - *Note:* `make-sheets` runs automatically at the end of `run` (or manually via `python tools/pipeline.py make-sheets work\jobs_batch.json`).
3. **Visual Inspection, Calibration & Rich Scene Metadata (Mandatory):**
   - Pack generated images into **2×2 inspection sheets** (`2048×1200`, `1024×600` per tile) to minimize vision tokens and inspect 4 scenes per `read_file`:
     ```powershell
     python tools/pipeline.py make-sheets work\jobs_batch.json
     ```
   - Inspect each `work/sheets/sheet_*.png` with `read_file`.
   - Verify image quality, liminal atmosphere, and clear walkable exits. If any scene has broken geometry or missing exits, adjust its prompt/seed and regenerate that single job.
   - Extract and record **all four** layers per scene from the 2×2 sheet:
     1. **Exit portals:** calibrated `(x%, y%)` centers on walkable doors/arches/paths (avoiding transoms, reflections, and overlaps).
     2. **Environmental `inspects` (1–3 per location):** interesting props/details (e.g. CRT monitor, flip phone, blank clock) with `(x%, y%)` ≥ 12% away from exit portals, a short atmospheric liminal description, and an optional square close-up `image` (`assets/inspect_<scene>_<item>.png` via `tools/gen_inspect_closeup.py`). In the UI, inspect markers inherit the location's theme color, show only a magnifying glass (`search`) by default, and swap to an object-specific Lucide icon (`getInspectItemIcon()`) + reveal the title and `View close-up` button on click.
     3. **`accentColor`:** hex color capturing the scene's dominant lighting/mood (e.g. `#f472b6`, `#facc15`).
     4. **`audio`:** `{ "preset": "<fluorescent_hum|water_echo|crt_static|void_wind|machinery_drone>", "cues": ["...", "..."] }` listing suggested ambient sound elements for future audio synthesis.

---

## Step 5: Update Database & Export Map

1. Insert the new `nodes`, `edges`, calibrated `portals`, and scene `inspects` / `accent_color` / `audio_json` into `tools/liminal.db` (and update any existing node portals if new edges connect to existing rooms).
2. Validate graph integrity and zero missing assets:
   ```powershell
   python tools/pipeline.py gaps
   ```
   Confirm output shows `Isolated nodes (degree == 0): NONE` and `Missing assets: NONE` (intentional `degree == 1` leaf rooms are allowed).
3. Export `graph-data.js` and bump cache-buster `?v=` in `index.html`:
   ```powershell
   python tools/pipeline.py export
   ```
4. Run the JS syntax and offline sanity checks:
   ```powershell
   node -c app.js
   python tools/test_qwen_bbox.py --dry-run
   ```
   *(Note: with 70+ scenes, `test_qwen_bbox.py --dry-run` may hit Pillow's max image height when saving `comparison_sheet.png`; `pipeline.py gaps` and `node -c app.js` are the primary validators.)*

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
