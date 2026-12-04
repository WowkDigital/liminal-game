# Workflow Run Report — Botanical Conservatory Wing (`liminal_game`)

**Data wykonania:** 2026-12-04  
**Cel testu:** Pełna weryfikacja end-to-end pipeline'u: generacja 3 nowych lokacji + 3 przejść w spójnym stylu graficznym (ComfyUI + Krea2 Turbo), automatyczna detekcja wyjść przez lokalny model VLM (`qwen3-vl-8b-instruct` w LM Studio), kalibracja markerów w `graph-data.js`, uruchomienie aplikacji webowej i wizualna weryfikacja na zrzutach ekranu z przeglądarki.

---

## 1. Zmiana topologii grafu (`6N / 8E` → `9N / 11E`)

Przed rozbudową zweryfikowano obraz węzła `hotel` ([assets/loc_hotel.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/loc_hotel.png)) — na prawej ścianie korytarza (`x: 88.5%, y: 48%`, za prawym kinkietem) znajduje się nieużywana wnęka z drzwiami z ciemnego orzecha. Do niej podpięto nowe skrzydło:

```text
hotel (NODE 05, x:78 y:186)
  └── [greenhouse_door / EDGE I] ──▶ conservatory (NODE 07, x:148 y:222)
                                        └── [glassway / EDGE J] ──▶ aqueduct (NODE 08, x:236 y:222)
                                                                      └── [catwalk / EDGE K] ──▶ observatory (NODE 09, x:310 y:178)
```

- W [index.html](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/index.html) powiększono `viewBox` minimapy SVG z `0 0 260 215` na `0 0 340 250` oraz podbito `?v=202612040439`, aby zachować planarny układ bez przecinających się krawędzi.
- Wszystkie 44 hotspoty (9 lokacji + 11 przejść) przeszły walidację `python tools/test_qwen_bbox.py --dry-run` (kod wyjścia `0`).

---

## 2. Generacja grafik w ComfyUI + Krea2 Turbo (Mode B — Co-Designed)

### Wspólny styl i motywy pomostowe (*Botanical Conservatory Wing*)
- **Paleta i materiały:** surowy beton architektoniczny lat 70., utleniona patynowana miedź (verdigris), zaparowane świetliki ze szkła mrożonego, mokre płytki ceramiczne w odcieniu bladego celadonu, niska wilgotna mgła.
- **Oświetlenie:** miękkie, rozproszone światło dzienne z pochmurnego nieba, skontrastowane z ciepłym bursztynowym kinkietem sodowym przy progu z hotelu (`conservatory` / `greenhouse_door`).
- **Ustawienia zablokowane ([config.json](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/config.json)):** szablon `MCP_v2.json`, baza `1024×600`, upscale `LatentUpscaleBy ×2` → wynik `2048×1200` PNG z węzła `113`, zapisywany wyłącznie do `assets/`.

### Naprawiony błąd w skrypcie wsadowym (`tools/gen_krea2_batch.py`)
Podczas pierwszego uruchomienia `python tools/gen_krea2_batch.py work\jobs_wing.json` wykryto błąd:
- `ModuleNotFoundError: No module named 'comfy_cli.workflow_slots'` — nowsza wersja `comfy-cli` (`1.24.0`) w venv MCP nie posiada modułu `workflow_slots`.
- **Rozwiązanie:** zaktualizowano `prepare_workflow()` w [tools/gen_krea2_batch.py](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/tools/gen_krea2_batch.py), aby wywoływała oficjalną komendę CLI `comfy.exe workflow set-slot <plik> --in-place ADDR=VALUE...`.

### Wyniki generacji (wszystkie 6 obrazów `2048×1200` PNG)

| Plik wyjściowy | Typ | Seed (`68.seed`) | Czas generacji | Lokalizacja |
|---|---|---:|---:|---|
| `loc_conservatory.png` | Node 07 | `72001` | `112.8 s` | [loc_conservatory.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/loc_conservatory.png) |
| `loc_aqueduct.png` | Node 08 | `72002` | `100.3 s` | [loc_aqueduct.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/loc_aqueduct.png) |
| `loc_observatory.png` | Node 09 | `72003` | `100.3 s` | [loc_observatory.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/loc_observatory.png) |
| `trans_greenhouse_door.png` | Edge I | `72004` | `103.2 s` | [trans_greenhouse_door.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/trans_greenhouse_door.png) |
| `trans_glassway.png` | Edge J | `72005` | `107.8 s` | [trans_glassway.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/trans_glassway.png) |
| `trans_catwalk.png` | Edge K | `72006` | `100.2 s` | [trans_catwalk.png](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/assets/trans_catwalk.png) |

- **Łączny czas generacji 6 scen:** ~`624.6 s` (~10 min 25 s).
- **Plik wsadowy:** [work/jobs_wing.json](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/work/jobs_wing.json).

---

## 3. Sekwencja zarządzania VRAM (`8 GB RTX 5070 Laptop`)

Aby uniknąć OOM przy wspólnym budżecie 8 GB VRAM:
1. ComfyUI (`http://127.0.0.1:8190`) wygenerował sekwencyjnie wszystkie 6 scen, a `gen_krea2_batch.py` automatycznie wysłał `POST http://127.0.0.1:8190/free` (`{"unload_models": true, "free_memory": true}`).
2. Załadowano `qwen3-vl-8b-instruct` w LM Studio (`lms load qwen3-vl-8b-instruct --context-length 4096 --yes`) — ładowanie trwało **17.55 s** (`5.76 GiB` VRAM).
3. Po zakończeniu analizy wszystkich 6 scen natychmiast wyładowano model komendą `lms unload --all`.

---

## 4. Detekcja wyjść przez LM Studio (`qwen3-vl-8b-instruct`) vs kalibracja

Surowe predykcje zapisano w [work/qwen_new_scenes.json](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/work/qwen_new_scenes.json). Czas analizy jednego kadru wynosił **4.47–5.50 s** (łącznie **29.22 s** dla 6 scen).

| Scena | Wyjście (docelowe w grafie) | Detekcja `qwen3-vl` (`x%, y%`) | Etykieta LLM | Finalne `(x%, y%)` w `graph-data.js` | Uwagi z inspekcji wizualnej |
|---|---|---:|---|---|---|
| `conservatory` | Powrót → `hotel` | `(12.4, 52.05)` | `wooden door` | `(12.4, 52.05)` | Idealnie na bursztynowych drzwiach z mrożonego szkła. |
| `conservatory` | Dalej → `aqueduct` | `(83.1, 46.05)` | `arched doorway` | `(83.1, 46.05)` | Idealnie w centrum łukowego przejścia we mgle. |
| `aqueduct` | Powrót → `conservatory` | `(15.3, 46.60)` | `glass arched window` | `(15.3, 46.60)` | Dobrze trafione w przeszklony łuk po lewej. |
| `aqueduct` | Dalej → `observatory` | `(89.1, 52.75)` | `metal staircase` | `(86.0, 52.50)` | Model wykrył też `dark tunnel entrance` (`74.5, 51.75`); wybrano kratowane schody i lekko wycentrowano na podeście. |
| `observatory` | Powrót → `aqueduct` | `(30.4, 49.70)` | `left archway` | `(30.4, 49.70)` | Model wykrył też mniejszy otwór po prawej (`72.5, 50.5`); wybrano lewy portal z widoczną kładką we mgle. |
| `greenhouse_door` | Powrót → `hotel` | `(28.55, 47.20)` | `wooden hallway entrance` | `(28.55, 47.20)` | Idealnie w otwartych drzwiach do korytarza hotelowego. |
| `greenhouse_door` | Dalej → `conservatory` | `(67.20, 42.95)` | `glass door to greenhouse` | `(67.20, 50.00)` | BBox objął naświetle aż do `y=0`, co zawyżyło środek; skorygowano `y` z `42.95` na `50.0`. |
| `glassway` | Powrót → `conservatory` | `(23.90, 49.65)` | `glass greenhouse door` | `(23.90, 49.65)` | Idealnie w otwartych drzwiach do szklarni. |
| `glassway` | Dalej → `aqueduct` | `(82.20, 57.80)` | `tunnel archway` | `(80.00, 53.00)` | BBox zszedł na lustro wody; przesunięto środek w światło łuku tunelu. |
| `catwalk` | Powrót → `aqueduct` | `(29.50, 54.50)` | `archway to water` | `(29.50, 54.50)` | Idealnie w świetle betonowego łuku nad wodą. |
| `catwalk` | Dalej → `observatory` | `(79.00, 59.45)` | `staircase up` | `(79.00, 59.45)` | Idealnie na wznoszących się miedzianych schodach. |

**Podsumowanie jakości detekcji VLM:** `qwen3-vl-8b-instruct` poprawnie zlokalizował **100% (11/11)** docelowych przejść w pierwszym podejściu. W 7/11 przypadków współrzędne mogły być użyte bez żadnych zmian; w 4/11 wymagały drobnej korekty osi `Y` (naświetla nad drzwiami / odbicia w wodzie) lub wyboru właściwego spośród dwóch wykrytych otworów (`observatory`, `aqueduct`).

---

## 5. Weryfikacja w działającej aplikacji webowej

Uruchomiono lokalny serwer statyczny `python -m http.server 8791 --bind 127.0.0.1` (port `8765` był zajęty przez inną aplikację na hoście). Subagent przeglądarki przeszedł pełną ścieżkę od `The Poolrooms` przez `Hotel` do wszystkich 3 nowych lokacji i wykonał zrzuty ekranu:

- **Overgrown Conservatory (`NODE 07`)** — `step_10_shot_1_shot_conservatory.png`:
  - Markery `Amber walnut door` (oznaczony `Came from here`) i `Verdigris glass arch` pokrywają się z odpowiednimi drzwiami na obrazie; dolny opis narracyjny zgadza się z kafelkami, paprociami i bursztynowym światłem.
- **Subterranean Aqueduct (`NODE 08`)** — `step_12_shot_1_shot_aqueduct.png`:
  - Markery `Glazed greenhouse arch` (`Came from here`) i `Grated copper stairs` trafiają dokładnie w łuk szklarni po lewej i metalowe schody po prawej.
- **Botanical Observatory Dome (`NODE 09`)** — `step_14_shot_1_shot_observatory.png` / `final_step_14.png`:
  - Marker `Mist catwalk portal` (`Came from here`) znajduje się dokładnie w betonowym portalu prowadzącym na kładkę we mgle, a minimapa poprawnie podświetla ścieżkę `POOLS -> OFFICE -> HOTEL -> CONSERV. -> AQUEDUCT -> OBSERV.`.

*Uwaga techniczna:* na dwóch pierwszych zrzutach uchwyconych natychmiast po kliknięciu było jeszcze widać końcówkę animacji płynnego przejścia CSS (`opacity` crossfade między `#scene-img-a` i `#scene-img-b`); po odczekaniu ~500 ms (widoczne w `final_step_14.png`) obraz jest w pełni ostry.

---

## 6. Analiza i rekomendacje pod automatyzację procesu

### Główne tarcia w obecnym przepływie (do zautomatyzowania)
1. **Ręczne sklejanie etapów:** obecnie agent musi osobno przygotować `jobs.json`, uruchomić `gen_krea2_batch.py`, ręcznie wywołać `lms load`, przepuścić obrazy przez `test_qwen_bbox.py`, wyładować model, ręcznie przepisać wyniki do `graph-data.js`, podbić `?v=` w `index.html` i dopiero odpalić test w przeglądarce.
2. **Brak twardej wiedzy o nadmiarowych wyjściach:** Krea2 czasem generuje dodatkowe drzwi/okna (jak drugi otwór w `observatory` lub ciemny tunel w `aqueduct`). Lokalny VLM powinien przekazywać **wszystkie** znalezione kandydaty wraz z `visual_traits`, a wybór i dopasowanie semantyczne powinno trafiać do etapu parowania (Mode A / Mode B).
3. **Korekta `bbox_2d` dla wysokich drzwi i odbić w wodzie:** prompt dla `qwen3-vl` warto uzupełnić o regułę: *„Wrap the main walkable door leaf or tunnel opening, excluding upper transom windows and floor reflections”*.

### Proponowana architektura docelowa (SQLite + Orkiestrator CLI)

Jeśli świat ma rosnąć dalej (20–100+ lokacji), najlepiej rozdzielić **warstwę produkcyjną (SQLite)** od **warstwy runtime gry (statyczny JS)**:

1. **Lokalna baza robocza `tools/liminal.db` (SQLite):**
   - `nodes` (`id`, `short_name`, `name`, `subtitle`, `description`, `image`, `map_x`, `map_y`, `wing_style`)
   - `edges` (`id`, `node_a`, `node_b`, `short_name`, `name`, `subtitle`, `description`, `image`)
   - `portals` (`id`, `scene_kind`, `scene_id`, `target_edge_id`, `target_node_id`, `label`, `hint`, `visual_traits`, `raw_x`, `raw_y`, `cal_x`, `cal_y`, `status` [`unpaired` / `paired` / `verified`])
   - `generations` (`id`, `scene_id`, `prompt`, `seed`, `gen_time_s`, `model`, `created_at`)
2. **Jedno polecenie pipeline'u (`tools/pipeline.py`):**
   - `pipeline.py generate <wing_spec.json>` → generuje w ComfyUI → `POST /free` → `lms load` → wykrywa `bbox_2d` przez `qwen3-vl` → zapisuje kandydatów do `liminal.db` → `lms unload`.
   - `pipeline.py export` → waliduje spójność kluczy obcych i planarną minimapę → generuje czysty `graph-data.js` → automatycznie podbija `?v=<timestamp>` w `index.html`.
   - `pipeline.py verify` → uruchamia tymczasowy serwer HTTP na wolnym porcie (`socket` bind `0`) → wykonuje zrzuty w Playwright z `wait_for_timeout(600)` (po zakończeniu crossfade) → generuje siatkę kontrolną do szybkiej akceptacji przez człowieka lub VLM.
