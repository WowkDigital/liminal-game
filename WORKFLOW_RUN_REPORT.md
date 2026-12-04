# Workflow Run Report — Botanical Conservatory Wing (`liminal_game`)

**Date:** 2026-12-04  
**Objective:** Full end-to-end validation of the pipeline: generating 3 new co-designed locations + 3 connecting transitions in ComfyUI + Krea2 Turbo, automated exit detection via local VLM (`qwen3-vl-8b-instruct` in LM Studio), marker calibration in `graph-data.js`, live browser screenshot verification, and subsequent loop closure via an SQLite orchestrator.

---

## 1. Graph Topology Expansion (`6N / 8E` → `9N / 11E` → `10N / 13E`)

Before generating the new wing, `hotel` ([assets/loc_hotel.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/loc_hotel.png)) was inspected and found to have an unused dark-walnut doorway alcove on the far right wall (`x: 88.5%, y: 48%`). The *Botanical Conservatory Wing* was attached there:

```text
hotel (NODE 05, x:78 y:186)
  └── [greenhouse_door / EDGE I] ──▶ conservatory (NODE 07, x:148 y:222)
                                        └── [glassway / EDGE J] ──▶ aqueduct (NODE 08, x:236 y:222)
                                                                      ├── [catwalk / EDGE K] ──▶ observatory (NODE 09, x:310 y:178)
                                                                      └── [drainage / EDGE L] ─▶ sluice_hall (NODE 10, x:320 y:240) ──[overgrown_arch / EDGE M]──┘
```

- Updated [index.html](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/index.html) SVG minimap `viewBox` (`0 0 260 215` → `0 0 340 250` → `0 0 360 265`) and bumped cache-busting `?v=` timestamps so all edges remain planar and non-overlapping.
- Offline validation `python tools/test_qwen_bbox.py --dry-run` passed across all 23 scenes (10 nodes + 13 edges, 52/52 hotspots).

---

## 2. ComfyUI + Krea2 Turbo Generation (Mode B — Co-Designed)

### Shared Visual Style & Bridge Motifs (*Botanical Conservatory Wing*)
- **Palette & materials:** 1970s brutalist cast concrete, weathered oxidized verdigris copper framing, condensation-fogged frosted glass skylights, wet pale celadon-green ceramic tiles, and low humid mist.
- **Lighting:** soft overcast diffused daylight contrasted with warm sodium-amber threshold sconces where the wing meets the 1970s hotel (`conservatory` / `greenhouse_door`).
- **Locked workflow settings ([config.json](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/config.json)):** `MCP_v2.json` template, `1024×600` base resolution, `LatentUpscaleBy ×2` → `2048×1200` PNG from output node `113`, saved exclusively to `assets/`.

### Bug Fixed in Batch Generator ([tools/gen_krea2_batch.py](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/tools/gen_krea2_batch.py))
During the first run of `python tools/gen_krea2_batch.py work\jobs_wing.json`:
- Encountered `ModuleNotFoundError: No module named 'comfy_cli.workflow_slots'` in `comfy-cli 1.24.0`.
- **Fix:** updated `prepare_workflow()` to invoke the supported CLI command `comfy.exe workflow set-slot <file> --in-place ADDR=VALUE...`.

### Generation Timings (All `2048×1200` PNGs)

| Output File | Kind | Seed (`68.seed`) | Duration | Link |
|---|---|---:|---:|---|
| `loc_conservatory.png` | Node 07 | `72001` | `112.8 s` | [loc_conservatory.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/loc_conservatory.png) |
| `loc_aqueduct.png` | Node 08 | `72002` | `100.3 s` | [loc_aqueduct.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/loc_aqueduct.png) |
| `loc_observatory.png` | Node 09 | `72003` | `100.3 s` | [loc_observatory.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/loc_observatory.png) |
| `trans_greenhouse_door.png` | Edge I | `72004` | `103.2 s` | [trans_greenhouse_door.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/trans_greenhouse_door.png) |
| `trans_glassway.png` | Edge J | `72005` | `107.8 s` | [trans_glassway.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/trans_glassway.png) |
| `trans_catwalk.png` | Edge K | `72006` | `100.2 s` | [trans_catwalk.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/trans_catwalk.png) |
| `loc_sluice_hall.png` | Node 10 | `73001` | `107.8 s` | [loc_sluice_hall.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/loc_sluice_hall.png) |
| `trans_drainage.png` | Edge L | `73002` | `102.8 s` | [trans_drainage.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/trans_drainage.png) |
| `trans_overgrown_arch.png` | Edge M | `73003` | `100.3 s` | [trans_overgrown_arch.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/trans_overgrown_arch.png) |

---

## 3. VRAM Handoff Sequence (`8 GB RTX 5070 Laptop`)

To avoid OOM within the shared 8 GB VRAM budget:
1. ComfyUI (`http://127.0.0.1:8190`) generated scenes sequentially, then `gen_krea2_batch.py` called `POST http://127.0.0.1:8190/free` (`{"unload_models": true, "free_memory": true}`).
2. `qwen3-vl-8b-instruct` was loaded in LM Studio (`lms load qwen3-vl-8b-instruct --context-length 4096 --yes`) — load time **17.55–22.60 s** (`5.76 GiB` VRAM).
3. Immediately after inference completed, LM Studio was unloaded via `lms unload --all`.

---

## 4. LM Studio (`qwen3-vl-8b-instruct`) Detection vs. Calibrated Coordinates

Initial 6-scene raw predictions (`work/qwen_new_scenes.json`) completed in **4.47–5.50 s** per frame (`29.22 s` total):

| Scene | Target Exit | `qwen3-vl` Raw `(x%, y%)` | VLM Label | Final `(x%, y%)` | Calibration Notes |
|---|---|---:|---|---|---|
| `conservatory` | Return → `hotel` | `(12.4, 52.05)` | `wooden door` | `(12.4, 52.05)` | Exact match on amber frosted-glass door. |
| `conservatory` | Forward → `aqueduct` | `(83.1, 46.05)` | `arched doorway` | `(83.1, 46.05)` | Exact match in misty verdigris arch center. |
| `aqueduct` | Return → `conservatory` | `(15.3, 46.60)` | `glass arched window` | `(15.3, 46.60)` | Exact match on left glazed arch. |
| `aqueduct` | Forward → `observatory` | `(89.1, 52.75)` | `metal staircase` | `(86.0, 52.50)` | Centered slightly onto upper grated stair landing (VLM also detected `dark tunnel entrance` at `74.5, 51.75`, later wired to `drainage`). |
| `observatory` | Return → `aqueduct` | `(30.4, 49.70)` | `left archway` | `(30.4, 49.70)` | Selected left catwalk portal (VLM also detected `right archway` at `72.5, 50.5`, later wired to `overgrown_arch`). |
| `greenhouse_door` | Return → `hotel` | `(28.55, 47.20)` | `wooden hallway entrance` | `(28.55, 47.20)` | Exact match inside open hotel doorway. |
| `greenhouse_door` | Forward → `conservatory` | `(67.20, 42.95)` | `glass door to greenhouse` | `(67.20, 50.00)` | BBox included upper transom up to `y=0`; adjusted `y` down to door center. |
| `glassway` | Return → `conservatory` | `(23.90, 49.65)` | `glass greenhouse door` | `(23.90, 49.65)` | Exact match on open glasshouse door. |
| `glassway` | Forward → `aqueduct` | `(82.20, 57.80)` | `tunnel archway` | `(80.00, 53.00)` | BBox dipped onto water reflection; shifted center into tunnel arch opening. |
| `catwalk` | Return → `aqueduct` | `(29.50, 54.50)` | `archway to water` | `(29.50, 54.50)` | Exact match in concrete arch over water. |
| `catwalk` | Forward → `observatory` | `(79.00, 59.45)` | `staircase up` | `(79.00, 59.45)` | Exact match on ascending verdigris copper steps. |

**Detection accuracy:** `qwen3-vl-8b-instruct` located **100% (11/11)** target passages on the first pass (7/11 used unmodified; 4/11 received minor `Y` adjustments or multi-exit disambiguation).

---

## 5. Live Web App Verification

A local HTTP server (`python -m http.server 8791 --bind 127.0.0.1`) was started and navigated end-to-end by a browser verification subagent from `The Poolrooms` through `Hotel` to all 3 new wing nodes:

- **Overgrown Conservatory (`NODE 07`):** `Amber walnut door` (`Came from here`) and `Verdigris glass arch` align directly over their doorways; narrative text and minimap path match the scene.
- **Subterranean Aqueduct (`NODE 08`):** `Glazed greenhouse arch` (`Came from here`) and `Grated copper stairs` sit directly on the left glass arch and right metal staircase.
- **Botanical Observatory Dome (`NODE 09`):** `Mist catwalk portal` (`Came from here`) centers cleanly in the concrete portal leading onto the misty catwalk, with the minimap highlighting `POOLS -> OFFICE -> HOTEL -> CONSERV. -> AQUEDUCT -> OBSERV.`.

*(Note: screenshots taken immediately after a click can catch the end of the CSS opacity crossfade between `#scene-img-a` and `#scene-img-b`; waiting ~500 ms before capture yields a fully settled frame.)*

---

## 6. Implemented Automation & Architecture

Following the initial run, the recommended improvements were implemented:
1. **Tighter VLM Prompt ([tools/test_qwen_bbox.py](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/tools/test_qwen_bbox.py)):** instructs Qwen3-VL to wrap walkable door leaves and tunnel openings tightly while excluding upper transoms and floor/water reflections.
2. **SQLite Database & CLI Orchestrator ([tools/pipeline.py](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/tools/pipeline.py) + `tools/liminal.db`):**
   - Stores `nodes`, `edges`, `portals`, and `generations` with foreign-key enforcement.
   - Automates `init-db`, `gaps` (leaf-node & missing-asset checks), `run <jobs.json>` (ComfyUI generation → `POST /free` → `lms load` → Qwen3-VL detection → `lms unload`), and `export` (integrity check + `graph-data.js` generation + `?v=` bump in `index.html`).
3. **Zero-Leaf Graph Closure:** used `pipeline.py` to generate `sluice_hall`, `drainage`, and `overgrown_arch`, connecting `aqueduct` and `observatory` through existing unused openings so all 10 nodes have degree $\ge 2$.
