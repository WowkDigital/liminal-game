# Krea2 Asset & Portal Agent Guide (`liminal_game`)

Dedicated runbook for an AI agent generating coherent **liminal space** scenes in local **ComfyUI (Krea2 Turbo)** for the point-and-click graph game in `liminal_game/`.

---

## 1. Environment & Workflow Rules (Mandatory)
- **ComfyUI Server:** `http://127.0.0.1:8190` (never `8188`).
- **Workflow Template:** `C:\Users\kw314\Pictures\ComfyUI_ins2\Comfy_ins2\ComfyUI\user\default\workflows\MCP_v2.json`
  - **Never edit the template directly.** Always copy it to `work/liminal_<job_name>.json` and modify via `set_workflow_slot(..., stdout=false)`.
  - **Do NOT use generic `generate_image`** — always use the `MCP_v2.json` Krea2 Turbo workflow (via `tools/gen_krea2_batch.py` or `comfy-mcp` MCP tools).
- **Format & Resolution:**
  - Base size: `1024x600` (`157/177.width = 1024`, `157/177.height = 600`) — **locked 1024:600 landscape ratio** required by `.scene-canvas` in `liminal_game`.
  - Upscale: `180.select = true`, `152.scale_by = 2` → final asset `2048x1200` PNG (output node `113`). Save **only** the upscaled image to `assets/`.
- **VRAM Budget (8 GB RTX 5070 Laptop):**
  - Generate sequentially (one job at a time).
  - Always call `POST http://127.0.0.1:8190/free` (`{"unload_models": true, "free_memory": true}`) or MCP `free_memory()` at the end of a batch.
  - Never keep ComfyUI models and LM Studio (`qwen3-vl-8b-instruct`) loaded in VRAM at the same time.

---

## 1A. How to Invoke ComfyUI MCP (`comfy-mcp`) & Batch Generator

Use either of these two supported paths from `c:\Users\kw314\Documents\AG_2.0\liminal_game`:

### Option A — Batch Script (`tools/gen_krea2_batch.py`, fastest for multiple scenes)
Create a JSON file (e.g., `work/jobs.json`) with entries `[{"name": "loc_new", "output": "loc_new.png", "prompt": "...", "seed": 71001}]` and run:
```powershell
python tools/gen_krea2_batch.py work\jobs.json
```
The script reads `config.json`, copies `MCP_v2.json` into `work/liminal_<name>.json`, sets all Krea2 slots (`65.text`, `68.seed`, `102.seed`, `157/177.width=1024`, `157/177.height=600`, `180.select=true`, `152.scale_by=2.0`), queues `http://127.0.0.1:8190/prompt`, saves **only** node `113` (`2048x1200` PNG) into `assets/`, and calls `POST /free` afterward.

### Option B — Direct `comfy-mcp` MCP Tool Calls (single scene or interactive agent loop)
1. Call `server_info` first to verify ComfyUI is running on `http://127.0.0.1:8190`.
2. Copy `C:\Users\kw314\Pictures\ComfyUI_ins2\Comfy_ins2\ComfyUI\user\default\workflows\MCP_v2.json` to `c:\Users\kw314\Documents\AG_2.0\liminal_game\work\liminal_<name>.json`.
3. Call `set_workflow_slot` on `workflow_path` for:
   - `65.text` → positive-only Krea2 prompt
   - `68.seed` → integer seed (e.g. `71001`)
   - `102.seed` → integer upscale seed (`seed + 100`)
   - `112.filename_prefix` → `"<name>_base"`
   - `113.filename_prefix` → `"<name>_x2"`
   - `157/177.width` → `1024`, `157/177.height` → `600`
   - `180.select` → `true`, `152.scale_by` → `2`
4. Run asynchronously: `run_workflow(workflow_path=..., wait=False)` → `job(action="wait", prompt_id=...)` → `fetch_outputs(prompt_id=..., out_dir="c:\\Users\\kw314\\Documents\\AG_2.0\\liminal_game\\work\\outputs")`.
5. Copy **only** the upscaled node `113` PNG (`*_x2*.png`, `2048x1200`) to `assets/<target>.png`.
6. Call `free_memory()` at the end of the batch.

---

## 2. Visual-First Graph Generation Pipeline

Never invent marker coordinates before seeing the generated image. Follow this exact loop:

1. **Inspect Graph Gaps:**
   - Read `liminal_game/graph-data.js` (or run the graph validator).
   - Identify:
     - **Unpaired node portals:** exits defined on a node without a `targetEdgeId`, described by free-form visual traits (`visualTraits`, e.g., `"narrow wet footpath disappearing into mist"` or `"flickering recessed arch"`).
     - **Missing transition scenes:** edges that lack `image` or whose verbal description does not yet bridge the two connected exits.
     - **Under-connected nodes:** locations with `< 2` exits (target: **2–3 exits** for standard spaces, **up to 4** for large hubs).
2. **Generate Location (`loc_<id>.png`):**
   - Design the prompt with **2 to 4 spatially separated, believable exits** — these do **not** need to be doors. Use whatever fits the liminal space naturally: a worn dirt/carpet trail, a distant tunnel mouth, a flooded archway, a catwalk, a gap between shelving, a staircase, an elevator, or a maintenance hatch.
3. **Vision-Inspect Location Image:**
   - Open the generated `2048x1200` PNG with `read_file`.
   - Verify which exits rendered clearly and feel inviting/clickable.
   - Record exact center coordinates `(x%, y%)` and write a **short, evocative verbal description** of each exit's visual traits (materials, light color, direction, ground texture).
4. **Match & Generate Transitions (`trans_<id>.png`):**
   - Instead of rigid category matching, **reason semantically from the verbal descriptions** of unpaired exits across nodes to decide which two exits naturally belong together (e.g., a worn trail into fog pairs well with a forest/concrete clearing path; a wet tiled arch pairs with a damp drainage tunnel).
   - Write a prompt for `trans_<id>.png` that bridges the **visual traits, textures, and lighting** of both chosen exits so the transition feels like a continuous in-between space.
5. **Vision-Inspect Transition Image & Calibrate Markers:**
   - Open `trans_<id>.png` with `read_file`.
   - Record `(x%, y%)` for both destination portals.
   - Update `liminal_game/graph-data.js` and verify with a marker overlay check before deploying.

---

## 3. Flexible Portal Descriptions & Two Generation Modes

Do **not** force every exit into rigid architectural templates (like fire doors or elevators). Liminal spaces thrive on variety — an exit can be anything a player would naturally want to walk toward or investigate:
- **Built passages:** doors, archways, escalators, elevators, stairwells, service hatches, turnstiles.
- **Open / organic paths:** a distant tunnel, a narrow corridor fading into fog, a trodden trail across wet carpet or grass, a dimly lit ramp, a gap between industrial racks or curtains, a flooded culvert.

When documenting a portal for the graph, describe **only its observable visual traits** in plain language (e.g. `visualTraits: "worn path along wet concrete leading toward a faint amber glow in the fog"` or `"dark tiled archway with ankle-deep turquoise water"`).

Choose between two generation modes depending on the task:

- **Mode A — Organic / Free-Form Discovery (existing or single rooms):**
  - Generate rooms freely without pre-locking pairs.
  - Pair exits afterward based on atmosphere & transition logic rather than identical objects (e.g., a worn outdoor path can lead into a misty underpass; a rusted catwalk can descend into a concrete service gallery).
  - Carry over **1–2 recognizable cues** (surface material, color temperature of light, moisture, or framing) into the transition scene.

- **Mode B — Co-Designed / Paired New Rooms (optional, when generating a new cluster of rooms):**
  - When generating **brand-new rooms together**, design their shared connections **before** writing the prompts so their passages feel intentionally paired and stylistically continuous.
  - For each planned link between Room A and Room B, define a **shared bridge motif** (e.g., *Room A's flooded white-tile corridor shifts gradually into Room B's moss-covered concrete drainage tunnel*, or *Room A's warm amber subway passage echoes Room B's sodium-lit underground platform*).
  - Embed a subtle preview of that shared motif at the exit of Room A and Room B, then generate the connecting transition scene as the visual midpoint blending both styles seamlessly.

---

## 4. Krea2 Prompting & Framing Rules for Point-and-Click

1. **Camera & Composition (Rich Interior Mode + `behindCamera`):**
   - Always start with: `Eye-level first-person wide-angle 24mm architectural photograph of ...`
   - **Avoid "empty hall with 3 doors" syndrome:** You do **not** need to cram every connection into the image.
     - **Behind-camera exit (`behindCamera: true`):** Treat the entrance behind the player as `behindCamera: true` (handled via the `↓` button in `quick-actions`, with no floating marker on the image). Dedicate ~80% of the prompt to rich interior details, props, furniture, machinery, lighting, and atmosphere, and place only **1–2 forward exits** in the frame.
     - **Optional Leaf Rooms (`degree == 1`):** Special atmospheric rooms may be pure dead-end/sanctuary leaves with **0 visible exits** in the frame (`behindCamera: true` on their single return portal), letting 100% of the composition focus on environmental storytelling.
   - When placing **2–4 visible portals** in one frame, keep them in distinct horizontal zones so markers never overlap on mobile (`360px` wide):
     - **1 visible exit:** Center-back `[40%–60%]` or off-center `[25%–35%]` / `[65%–75%]`.
     - **2 visible exits:** Left `[14%–26%]` and Right `[74%–86%]`.
     - **3 visible exits:** Left `[12%–22%]`, Center-back `[44%–56%]`, Right `[78%–88%]`.
     - **4 visible exits (large hubs):** Far-left `[10%–18%]`, Mid-left `[32%–40%]`, Mid-right `[60%–68%]`, Far-right `[82%–90%]`.
   - Keep visible portal centers inside safe vertical bounds: `y ∈ [28%, 76%]` (avoids desktop HUD/narrative edges and mobile label clipping).
2. **Positive-Only Phrasing (Krea2 Rule):**
   - Krea2 responds poorly to negations (`no people`, `no text`). Describe emptiness positively: `empty deserted`, `vacant`, `unoccupied`, `silent still water`, `clean uninterrupted floor`.
3. **Atmospheric Consistency:**
   - Include subtle continuity cues linking neighboring nodes (e.g., `faint turquoise light leaking under the left threshold`, `warm yellow drywall visible through ajar elevator doors`).
   - Keep lighting realistic and moody (`natural global illumination`, `cool-white fluorescent tubes`, `subtle film grain`) unless the project explicitly switches to `simulate_old_ai` mode.
