# LIMINAL // Transition Graph (`liminal_game`)

An experimental **liminal space** point-and-click exploration game built on a clustered location-and-transition graph, powered by a local asset generation pipeline (**ComfyUI + Krea2 Turbo**), an SQLite workflow orchestrator (**`tools/pipeline.py`**), and **Gemini Vision** (`2×2` contact sheets via `make-sheets`, with optional local Qwen3-VL via `--with-qwen`).

- **Live deployment:** https://lim-game.vps.wowkdigitalx.pl
- **Local mode:** works directly via `file:///.../liminal_game/index.html` (no backend required).

---

## 1. Project Structure (`liminal_game/`)

```text
liminal_game/
├── index.html                    # HUD layout, 1024:600 stage, SVG minimap, and exit bar
├── styles.css                    # Desktop + mobile (portrait & landscape) + return-marker styles
├── app.js                        # Clustered graph navigation, Lucide markers, inspect discovery, preload, audio
├── graph-data.js                 # Exported graph (10 clusters, 45 nodes, 55 edges, 220 portals)
├── config.json                   # Central config (ComfyUI, Gemini Vision / optional Qwen3-VL, VPS deploy)
├── assets/                       # 2048×1200 scene PNGs + square inspect close-ups
├── tools/
│   ├── pipeline.py               # SQLite orchestrator (tools/liminal.db): init-db, gaps, run, export, make-sheets
│   ├── liminal.db                # Local SQLite database (clusters, nodes, edges, portals, inspects, generations)
│   ├── gen_krea2_batch.py        # Pre-queued ComfyUI Krea2 batch generator (1024×600 -> x2 2048×1200)
│   ├── gen_inspect_closeup.py    # Square close-up asset generator for inspect items
│   ├── progress_server.py        # Local Live Progress dashboard (http://127.0.0.1:8799)
│   └── test_qwen_bbox.py         # BBox exit-detection benchmark (LM Studio Qwen3-VL vs graph-data.js)
├── test_results/
│   └── qwen_bbox_test/           # Benchmark outputs (comparison_sheet.png, results.json, annotated/)
├── KREA2_ASSET_AGENT_GUIDE.md    # AI agent guide for ComfyUI MCP, prompting, and scene design
├── WORKFLOW_RUN_REPORT.md        # End-to-end run report and automation architecture notes
├── GEMINI.md                     # Concise workspace rules for AI agents (ComfyUI MCP + Krea2 + VRAM)
└── README.md                     # This documentation
```

---

## 2. Central Configuration (`config.json`)

All pipeline paths and parameters are stored in [config.json](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/config.json):
- **`comfyui`**: local server `http://127.0.0.1:8190`, template `MCP_v2.json`, working dir `work/`, base resolution `1024×600`, `upscale_factor: 2.0` (`2048×1200`), `8 GB VRAM` budget with automatic `POST /free` after each batch.
- **`vision_llm`**: LM Studio endpoint `http://127.0.0.1:1234/v1`, primary model `qwen3-vl-8b-instruct` (or lighter `qwen3-vl-4b`), `0..1000` coordinate scale, `fallback_agent: "gemini_vision_read_file"`.
- **`deploy`**: target VPS (`178.250.46.209`, user `deploy`, remote directory `/home/deploy/lim-game`, Caddy vhost `lim-game.caddy`).

---

## 3. How the Web Application Works

1. **Clustered Spatial Graph & Two-Level Minimap (`graph-data.js`, `app.js`):**
   - **Clusters (`clusters`):** 10 themed wings (`core`, `botanical`, `cyberpunk`, `y2k_emo`, `weirdcore`, `doomer_district`, `crystal_cave`, `chem_lab`, `toxic_waste`, `parking_wing`), each with its own `340×250` local coordinate space, accent color, and `CLUSTER | WORLD` minimap view toggle.
   - **Nodes & Edges:** 45 locations (`nodes`) and 55 transitional corridors (`edges`) with 220 portal markers (`portals`).
   - **Direct Minimap Controls & Developer Mode:** Dedicated **Expand** (`maximize-2` / `shrink`) and **Minimize** (`minus` / `square`) buttons sit directly in the minimap header (persisted in `localStorage`). Enabling **Dev: ON** (`?dev=1`) lets you click any node or edge on the minimap to teleport directly.
   - **URL Deep-Linking:** Supports `?loc=<nodeId>`, `?edge=<edgeId>`, and `?dev=1` with browser history sync (`popstate`).
2. **Locked `1024:600` Aspect Ratio & Full On-Image Navigation (`app.js`, `styles.css`):**
   - `fitSceneCanvas()` keeps `.scene-canvas` locked to an exact `1024 / 600` ratio (`object-fit: fill`), ensuring `#hotspots-layer` aligns **1:1** with the scene artwork across desktop and mobile.
   - **Behind-Camera Dock:** Every exit is clickable directly on the stage graphic. Portals marked `behindCamera: true` render in a bottom-center rectangular `.behind-camera-dock` with a Lucide `arrow-down` icon, ensuring full navigability even when the bottom description/exit bar is hidden.
   - **Lucide Icons for Clusters & Gateways:** Gateway transitions leading into another cluster display the destination cluster's Lucide icon (`CLUSTER_ICONS`), accent color, and short badge (e.g., `CYBER`, `CRYSTAL`, `PARKING`). Inside non-`core` themed clusters, scene markers also display that cluster's Lucide icon.
   - **Adjacent Image Preloading:** `preloadAdjacentImages()` preloads 1-hop connected scenes immediately and 2-hop scenes during idle time for instant transitions.
3. **Origin / Return Visual Distinction (`.is-origin`):**
   - `app.js` tracks `state.cameViaEdgeId`. The portal, behind-camera button, and bottom exit card leading back the way you came receive `.is-origin` — rendered desaturated (`grayscale`) and semi-transparent (`opacity: 0.44–0.46`) with dashed borders so return paths do not visually compete with forward exits.
4. **Inspect & Object Discovery Mechanic (`inspects`, `#inspect-modal`):**
   - Environmental inspect points render as diamond markers inheriting the location's theme color (`--cluster-accent` from `entity.accentColor` or the cluster accent).
   - By default, only the magnifying glass icon (`search`) is shown. Clicking it marks the object as **found** (persisted in `localStorage` under `liminal_found_inspects_v1`), swaps the icon to an object-specific Lucide icon (`flask-conical`, `package`, `gem`, `monitor`, `droplets`, `gauge`, `lightbulb`, `footprints`, `sparkles`), and reveals the object's title card with a **`View close-up`** button (when a close-up image is attached) that opens `#inspect-modal`.
5. **Interface Settings (`⚙ UI`):**
   - Device UI scaling (`XS` / `S` / `M` / `L` / `XL` via `--ui-scale`), toggles to hide the top header, hide descriptions & bottom exits, minimize the spatial map, or one-click **`Maximize Stage`** / **`Reset`** (persisted in `localStorage`).

---

## 4. Asset Generation Pipeline (ComfyUI + Krea2 Turbo)

Prompting rules and MCP invocation instructions are documented in [KREA2_ASSET_AGENT_GUIDE.md](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/KREA2_ASSET_AGENT_GUIDE.md). Generation runs in two phases:

1. **Workflow Preparation ([tools/gen_krea2_batch.py](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/tools/gen_krea2_batch.py)):**
   - Copies `MCP_v2.json` to `work/liminal_<name>.json` (never modifying the original template).
   - Sets Krea2 slots via `comfy.exe workflow set-slot --in-place`: prompt (`65.text`), base seed (`68.seed`), upscale seed (`102.seed`), base size `1024×600` (`157/177.width/height`), and enables two-stage `LatentUpscaleBy ×2` (`180.select = true`, `152.scale_by = 2.0`).
   - Queues the graph on local ComfyUI (`127.0.0.1:8190/prompt`), fetches only the upscaled output from node `113` (`2048×1200` PNG) into `assets/`, and frees GPU memory (`POST /free`).
2. **Two Scene-Design Modes:**
   - **Mode A (Organic Discovery):** generate individual locations with varied exit types (doors, tunnels, trails, arches, ramps, misty gaps) described via `visualTraits`, then semantically pair compatible openings.
   - **Mode B (Co-Designed Cluster):** when generating a new wing together, design shared bridge motifs beforehand so each transition visually blends both connected rooms.

---

## 5. Bounding-Box Exit Detection (`bbox_2d`): Local VLM + Gemini Fallback

### Tier 1 (Default): Local VLM in LM Studio (`qwen3-vl-8b-instruct`)
[tools/test_qwen_bbox.py](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/tools/test_qwen_bbox.py) communicates with LM Studio's OpenAI-compatible Vision API (`http://127.0.0.1:1234/v1/chat/completions`):
1. **8 GB VRAM Handoff:** before querying LM Studio, ComfyUI models are unloaded (`POST http://127.0.0.1:8190/free`). Never keep Krea2 in ComfyUI and Qwen3-VL-8B in LM Studio loaded at the same time.
2. **Image Analysis & `bbox_2d`:** each image is resized in memory to `1024×600` (JPEG) and sent with a strict JSON schema request: `{"exits": [{"label", "visual_traits", "bbox_2d": [x1, y1, x2, y2]}]}` in Qwen-VL `0..1000` coordinates, wrapping walkable door leaves/tunnel mouths tightly while excluding upper transoms and floor/water reflections.
3. **Coordinate Conversion:**
   - `x = (x1 + x2) / 20.0` (percentage of frame width),
   - `y = (y1 + y2) / 20.0` (percentage of frame height).
4. **Measured Baseline (`test_results/qwen_bbox_test/`):**
   - **30 / 32 (93.8%)** reference markers fell inside `qwen3-vl-8b-instruct` predicted boxes on the initial 14-scene set (mean center error: **4.71%**, `4.4–6.2 s` per frame at `5.76 GiB` VRAM with `4096` context).

### Tier 2 (Fallback): Gemini Agent Vision (`read_file`)
When the local VLM fails or needs calibration, the **Gemini agent** inspects images directly via `read_file`:
- **Triggers:** LM Studio unavailable on `127.0.0.1:1234`, invalid JSON/timeout, missed narrow edge portals, or bbox centers shifted by tall arches/transoms/reflections.
- **Action:** visually calibrate `(x%, y%)`, refine descriptions, or regenerate flawed renders in ComfyUI.

---

## 6. SQLite Pipeline CLI, Testing, and VPS Deployment

### SQLite Orchestrator (`tools/pipeline.py`)
```powershell
# Import graph-data.js into tools/liminal.db
python tools/pipeline.py init-db

# Check for leaf nodes (degree < 2) and missing assets
python tools/pipeline.py gaps

# Run full batch: ComfyUI Krea2 -> POST /free -> LM Studio Qwen3-VL -> lms unload
python tools/pipeline.py run work\jobs.json

# Validate integrity, export graph-data.js, and bump ?v= in index.html
python tools/pipeline.py export
```

### BBox Detection Benchmark
```powershell
# Offline graph & rendering check (no LM Studio required):
python tools/test_qwen_bbox.py --dry-run

# Live LM Studio benchmark (with qwen3-vl-8b-instruct loaded):
lms server start
lms load qwen3-vl-8b-instruct --context-length 4096 --yes
python tools/test_qwen_bbox.py
lms unload --all
```

### Batch Asset Generation Only
```powershell
python tools/gen_krea2_batch.py path\to\jobs.json
```

### VPS Deployment (`lim-game.vps.wowkdigitalx.pl`)
Upload **only web runtime files** (`index.html`, `styles.css`, `app.js`, `graph-data.js`, `assets/`), excluding `tools/`, `work/`, and `test_results/`:
```powershell
scp index.html styles.css app.js graph-data.js deploy@178.250.46.209:/home/deploy/lim-game/
scp -r assets/* deploy@178.250.46.209:/home/deploy/lim-game/assets/
ssh deploy@178.250.46.209 "chmod -R a+rX /home/deploy/lim-game"
```
*(Ensure `?v=` query strings on `styles.css`, `graph-data.js`, and `app.js` in `index.html` are bumped — `tools/pipeline.py export` handles this automatically.)*
