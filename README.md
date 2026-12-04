# LIMINAL // Transition Graph (`liminal_game`)

Eksperymentalna gra point-and-click w klimacie **liminal space** oparta na grafie lokacji i przejść, z lokalnym pipeline'em generacji grafik (**ComfyUI + Krea2 Turbo**) oraz hybrydową detekcją wyjść (**lokalny VLM Qwen3-VL w LM Studio** z **fallbackiem na agenta Gemini**).

- **Wersja produkcyjna:** https://lim-game.vps.wowkdigitalx.pl
- **Tryb lokalny:** działa również bezpośrednio przez `file:///.../liminal_game/index.html` (bez backendu).

---

## 1. Struktura projektu (`liminal_game/`)

```text
liminal_game/
├── index.html                    # Struktura HUD, sceny 1024:600, minimapy SVG i paska wyjść
├── styles.css                    # Style desktop + telefon (pion i poziom) + oznaczenia powrotu
├── app.js                        # Silnik nawigacji po grafie, audio 55 Hz, skalowanie sceny
├── graph-data.js                 # Definicja grafu (obecnie: 6 lokacji, 8 przejść, 32 markery)
├── config.json                   # Centralna konfiguracja (ComfyUI, LM Studio, Gemini fallback, VPS)
├── assets/                       # 14 grafik PNG 2048×1200 (6 lokacji + 8 przejść)
├── tools/
│   ├── gen_krea2_batch.py        # Generator wsadowy ComfyUI (Krea2 1024×600 -> x2 2048×1200)
│   └── test_qwen_bbox.py         # Benchmark detekcji bbox_2d (LM Studio Qwen3-VL vs graph-data.js)
├── test_results/
│   └── qwen_bbox_test/           # Wyniki testu (comparison_sheet.png, results.json, annotated/)
├── KREA2_ASSET_AGENT_GUIDE.md    # Instrukcja promptowania, ComfyUI MCP i projektowania scen dla agenta AI
├── GEMINI.md                     # Skrócone wytyczne agenta dla workspace'u (ComfyUI MCP + Krea2 + VRAM)
└── README.md                     # Niniejsza dokumentacja
```

---

## 2. Konfiguracja centralna (`config.json`)

Wszystkie ścieżki i parametry pipeline'u znajdują się w [config.json](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/config.json):
- **`comfyui`**: adres lokalny `http://127.0.0.1:8190`, wzorzec `MCP_v2.json`, katalog roboczy `work/`, rozdzielczość bazowa `1024×600`, `upscale_factor: 2.0` (`2048×1200`), budżet `8 GB VRAM` z automatycznym `POST /free` po serii.
- **`vision_llm`**: endpoint LM Studio `http://127.0.0.1:1234/v1`, model główny `qwen3-vl-8b-instruct` (lub lżejszy `qwen3-vl-4b`), skala współrzędnych `0..1000`, `fallback_agent: "gemini_vision_read_file"`.
- **`deploy`**: docelowy VPS (`178.250.46.209`, użytkownik `deploy`, katalog `/home/deploy/lim-game`, Caddy vhost `lim-game.caddy`).

---

## 3. Jak działa aplikacja webowa

1. **Graf przestrzeni (`graph-data.js`):**
   - **Węzły (`nodes`)** to lokacje (np. `poolrooms`, `office`, `mall`, `subway`, `hotel`, `parking`). Każdy węzeł ma 2–3 wyjścia (`hotspots`) wskazujące `targetEdgeId` i dokładne współrzędne `(x%, y%)`.
   - **Krawędzie (`edges`)** to przejścia pomiędzy dwoma węzłami (`connects: [nodeA, nodeB]`), z osobnymi markerami powrotu i wyjścia w głąb.
   - Układ punktów `mapPos` na minimapie SVG jest zaprojektowany planarnie (linie połączeń nie przecinają się).
2. **Stałe proporcje `1024:600` i brak dryfu markerów (`app.js`, `styles.css`):**
   - Funkcja `fitSceneCanvas()` utrzymuje kontener `.scene-canvas` zawsze w dokładnej proporcji `1024 / 600` (`object-fit: fill`), dzięki czemu warstwa `#hotspots-layer` pokrywa obraz **1:1** na każdym ekranie (desktop, telefon w pionie i w poziomie).
   - Na telefonach w pionie (`max-width: 640px`) scena zajmuje pełną szerokość bez przycinania, pod nią przewija się opis, siatka 2-kolumnowych kart `EXITS` (ze strzałką `←` / `→` zgodną ze stroną kadru) oraz wbudowana minimapa.
3. **Oznaczenie powrotu („skąd przyszedłeś”):**
   - W `app.js` stan przechowuje `state.cameViaEdgeId`. Po wejściu do lokacji portal prowadzący z powrotem do ostatnio pokonanej krawędzi otrzymuje klasę `.is-origin` (przerywana obwódka, brak pulsowania, etykieta `Came from here` / `Return`), co zapobiega przypadkowemu krążeniu w kółko między dwoma miejscami.

---

## 4. Jak działa generator grafik (ComfyUI + Krea2 Turbo)

Szczegółowe zasady promptowania opisuje [KREA2_ASSET_AGENT_GUIDE.md](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/KREA2_ASSET_AGENT_GUIDE.md). Proces generacji przebiega w 2 etapach:

1. **Przygotowanie workflow (`tools/gen_krea2_batch.py`):**
   - Skrypt kopiuje szablon `MCP_v2.json` do `work/liminal_<nazwa>.json` (oryginał pozostaje nietknięty).
   - Ustawia sloty Krea2: prompt (`65.text`), seed bazy (`68.seed`), seed upscale (`102.seed`), rozmiar bazowy `1024×600` (`157/177.width/height`) oraz włącza dwuetapowe powiększenie `LatentUpscaleBy ×2` (`180.select = true`, `152.scale_by = 2.0`).
   - Wysyła graf do lokalnego ComfyUI (`127.0.0.1:8190/prompt`), pobiera wyłącznie wynik upscalowany z węzła `113` (`2048×1200` PNG) prosto do `liminal_game/assets/` i na końcu zwalnia pamięć GPU (`POST /free`).
2. **Dwa tryby projektowania scen:**
   - **Tryb A (organiczny):** generowanie pojedynczych lokacji z dowolnymi typami wyjść (drzwi, tunel, wydeptana ścieżka, łuk, rampa, szczelina we mgle), opisywanych słownie przez `visualTraits`, a następnie semantyczne łączenie pasujących końców.
   - **Tryb B (projektowanie sparowane):** przy tworzeniu grupy zupełnie nowych lokacji najpierw planuje się wspólny motyw stylistyczny dla każdej pary połączeń, dzięki czemu przejście stanowi płynny pomost wizualny między obydwoma pokojami.

---

## 5. Wykrywanie bounding boxów (`bbox_2d`): Lokalny LLM + Fallback na agenta Gemini

Po wygenerowaniu paczki grafik należy wyznaczyć dokładne współrzędne `(x%, y%)` każdego wyjścia. System wspiera dwupoziomową architekturę:

### Poziom 1 (domyślny): Lokalny model VLM w LM Studio (`qwen3-vl-8b-instruct`)
Skrypt [tools/test_qwen_bbox.py](file:///c:/Users/kw314/Documents/AG_2.0/liminal_game/tools/test_qwen_bbox.py) komunikuje się z lokalnym serwerem OpenAI-compatible w LM Studio (`http://127.0.0.1:1234/v1/chat/completions`):
1. **Zarządzanie 8 GB VRAM:** przed odpytaniem LM Studio skrypt automatycznie zwalnia modele ComfyUI (`POST http://127.0.0.1:8190/free`). Nigdy nie trzymaj jednocześnie załadowanego Krea2 w ComfyUI i Qwen3-VL-8B w LM Studio.
2. **Analiza obrazu i `bbox_2d`:** obraz jest skalowany w pamięci do `1024×600` (JPEG) i wysyłany z prośbą o zwrot czystego JSON-a: `{"exits": [{"label", "visual_traits", "bbox_2d": [x1, y1, x2, y2]}]}` w natywnej dla Qwen-VL skali `0..1000`.
3. **Przeliczenie na współrzędne gry:**
   - `x = (x1 + x2) / 20.0` (procent szerokości kadru),
   - `y = (y1 + y2) / 20.0` (procent wysokości kadru).
4. **Zmierzona skuteczność na 14 scenach (`test_results/qwen_bbox_test/`):**
   - **30 / 32 (93.8%)** markerów wzorcowych znalazło się dokładnie wewnątrz ramek wyznaczonych przez `qwen3-vl-8b-instruct`.
   - Średnie odchylenie środka: **4.71%**; czas analizy: **4.4–6.2 s** na kadr (`5.76 GiB` VRAM przy kontekście `4096`).

### Poziom 2 (Fallback): Agent Gemini (analiza wizyjna przez `read_file`)
Gdy lokalny LLM nie może wykonać zadania lub wymaga korekty, kontrolę przejmuje **agent Gemini**:
- **Kiedy uruchamia się fallback:**
  1. Serwer LM Studio nie odpowiada na `127.0.0.1:1234` lub nie ma załadowanego modelu VLM.
  2. Model lokalny zwróci niepoprawny JSON, przekroczy timeout lub wykryje zbyt mało wyjść (np. wąski łuk na samej krawędzi kadru `x=7%` w `loc_poolrooms.png`).
  3. Wykryty `bbox_2d` obejmuje cały szeroki łuk wejściowy zamiast właściwej głębi przejścia (jak w `trans_underpass.png`, gdzie geometryczny środek łuku jest przesunięty względem głębi tunelu) albo pojawia się fałszywy drobny obiekt (zbyt mała ramka).
- **Jak działa fallback:**
  1. Agent Gemini otwiera wygenerowany plik `liminal_game/assets/*.png` bezpośrednio narzędziem `read_file`.
  2. Weryfikuje wizyjnie układ sceny, wskazuje dokładne `(x%, y%)` każdego przejścia, uzupełnia `visualTraits` oraz — jeśli kadr ma błąd merytoryczny (jak np. stół bilardowy w pierwszym podejściu do `trans_tunnel.png`) — koryguje prompt i zleca regenerację w ComfyUI.

---

## 6. Uruchamianie testów i wdrożenie na VPS

### Test detekcji `bbox_2d`
```powershell
# Tryb offline (weryfikacja spójności graph-data.js i renderowania bez LM Studio):
python tools/test_qwen_bbox.py --dry-run

# Test na żywo z LM Studio (po załadowaniu qwen3-vl-8b-instruct):
lms server start
lms load qwen3-vl-8b-instruct --context-length 4096 --yes
python tools/test_qwen_bbox.py
lms unload --all
```

### Generacja nowych grafik z `config.json`
```powershell
python tools/gen_krea2_batch.py path\to\jobs.json
```

### Wdrożenie na VPS (`lim-game.vps.wowkdigitalx.pl`)
Na serwer produkcyjny należy przesyłać **wyłącznie pliki aplikacji webowej** (`index.html`, `styles.css`, `app.js`, `graph-data.js`, `assets/`), bez katalogów `tools/` i `test_results/`:
```powershell
scp index.html styles.css app.js graph-data.js deploy@178.250.46.209:/home/deploy/lim-game/
scp -r assets/* deploy@178.250.46.209:/home/deploy/lim-game/assets/
ssh deploy@178.250.46.209 "chmod -R a+rX /home/deploy/lim-game"
```
*(Pamiętaj o podbiciu parametru `?v=` przy `styles.css`, `graph-data.js` i `app.js` w `index.html`, aby przeglądarki mobilne od razu pobrały nową wersję.)*
