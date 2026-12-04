import argparse
import http.server
import json
import os
import re
import socketserver
import urllib.request
from datetime import datetime
from pathlib import Path
from urllib.parse import unquote

DEFAULT_PORT = 8799
COMFY_URL = "http://127.0.0.1:8190"
GAME_DIR = Path(__file__).resolve().parent.parent
WORK_DIR = GAME_DIR / "work"
ASSETS_DIR = GAME_DIR / "assets"
QWEN_FILE = WORK_DIR / "qwen_latest.json"
ERROR_FILE = WORK_DIR / "pipeline_error.json"
GRAPH_FILE = GAME_DIR / "graph-data.js"

HTML_PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Liminal Builder // Live Progress</title>
  <style>
    :root {
      --bg: #080b12;
      --panel: #101624;
      --border: #1e2a42;
      --text: #e2e8f0;
      --muted: #8b9bb4;
      --cyan: #22d3ee;
      --magenta: #f472b6;
      --green: #34d399;
      --amber: #fbbf24;
      --red: #f87171;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: radial-gradient(circle at top right, #111b33 0%, var(--bg) 55%);
      color: var(--text);
      padding: 24px;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
    }
    h1 { margin: 0; font-size: 1.5rem; letter-spacing: 0.04em; }
    .tag {
      background: rgba(34, 211, 238, 0.12);
      color: var(--cyan);
      border: 1px solid rgba(34, 211, 238, 0.35);
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.82rem;
      font-weight: 600;
    }
    .tag.error {
      background: rgba(248, 113, 113, 0.15);
      color: var(--red);
      border-color: rgba(248, 113, 113, 0.45);
    }
    .error-banner {
      display: none;
      background: rgba(248, 113, 113, 0.1);
      border: 1px solid rgba(248, 113, 113, 0.5);
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 20px;
    }
    .error-banner.visible { display: block; }
    .error-header {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      color: var(--red);
      margin-bottom: 6px;
    }
    .error-code {
      background: rgba(248, 113, 113, 0.2);
      border: 1px solid rgba(248, 113, 113, 0.4);
      padding: 2px 8px;
      border-radius: 6px;
      font-family: monospace;
      font-size: 0.8rem;
    }
    .error-message {
      font-size: 0.9rem;
      color: #fecaca;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 14px;
      margin-bottom: 24px;
    }
    .stat-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
    }
    .stat-label { color: var(--muted); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.06em; }
    .stat-value { font-size: 1.9rem; font-weight: 700; margin-top: 6px; color: var(--cyan); }
    .stat-sub { font-size: 0.82rem; color: var(--muted); margin-top: 4px; }
    .section-title {
      font-size: 1rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--muted);
      margin: 24px 0 12px;
    }
    .steps {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
      gap: 10px;
      margin-bottom: 24px;
    }
    .step {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px;
      font-size: 0.86rem;
    }
    .step.done { border-color: rgba(52, 211, 153, 0.5); }
    .step.active { border-color: rgba(34, 211, 238, 0.7); box-shadow: 0 0 16px rgba(34, 211, 238, 0.12); }
    .step.failed { border-color: rgba(248, 113, 113, 0.7); box-shadow: 0 0 16px rgba(248, 113, 113, 0.15); }
    .step-badge {
      display: inline-block;
      font-size: 0.7rem;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 6px;
      margin-bottom: 6px;
    }
    .badge-done { background: rgba(52, 211, 153, 0.16); color: var(--green); }
    .badge-active { background: rgba(34, 211, 238, 0.16); color: var(--cyan); }
    .badge-pending { background: rgba(139, 155, 180, 0.14); color: var(--muted); }
    .badge-failed { background: rgba(248, 113, 113, 0.2); color: var(--red); }
    .progress-bar-wrap {
      background: #0d1320;
      border: 1px solid var(--border);
      border-radius: 999px;
      height: 14px;
      overflow: hidden;
      margin-bottom: 20px;
    }
    .progress-bar {
      height: 100%;
      background: linear-gradient(90deg, var(--cyan), var(--magenta));
      transition: width 0.4s ease;
    }
    .assets-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 16px;
    }
    .asset-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .asset-thumb {
      width: 100%;
      aspect-ratio: 1024 / 600;
      background: #060911;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--muted);
      font-size: 0.85rem;
      border-bottom: 1px solid var(--border);
    }
    .asset-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      cursor: zoom-in;
      transition: transform 0.2s ease;
    }
    .asset-thumb img:hover { transform: scale(1.03); }
    .lightbox {
      position: fixed;
      inset: 0;
      background: rgba(4, 7, 14, 0.88);
      backdrop-filter: blur(6px);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      padding: 24px;
      cursor: zoom-out;
    }
    .lightbox.open { display: flex; }
    .lightbox-content {
      position: relative;
      max-width: 94vw;
      max-height: 92vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      cursor: default;
    }
    .lightbox-content img {
      max-width: 94vw;
      max-height: 84vh;
      border-radius: 10px;
      border: 1px solid var(--border);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.7);
      object-fit: contain;
    }
    .lightbox-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
      color: var(--text);
      font-size: 0.9rem;
    }
    .lightbox-close {
      background: var(--panel);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 4px 12px;
      cursor: pointer;
      font-size: 0.9rem;
    }
    .lightbox-close:hover { border-color: var(--cyan); color: var(--cyan); }
    .asset-body { padding: 12px; }
    .asset-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .asset-name { font-weight: 700; font-size: 0.95rem; }
    .asset-meta { font-size: 0.78rem; color: var(--muted); margin-top: 6px; }
    pre {
      background: #05080f;
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px;
      font-size: 0.8rem;
      color: #cbd5e1;
      overflow-x: auto;
      max-height: 220px;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1>LIMINAL_GAME // Live Map Builder</h1>
        <div class="stat-sub">Live map expansion progress (auto-refresh every 3s) • <span id="batch-name">-</span></div>
      </div>
      <span class="tag" id="last-updated">Loading...</span>
    </header>

    <div class="error-banner" id="error-banner">
      <div class="error-header">
        <span>PIPELINE ERROR</span>
        <span class="error-code" id="error-code">ERR_UNKNOWN</span>
      </div>
      <div class="error-message" id="error-message"></div>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Current Batch Assets</div>
        <div class="stat-value" id="batch-count">- / -</div>
        <div class="stat-sub" id="batch-sub">-</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Generation Progress</div>
        <div class="stat-value" id="pct-done">0%</div>
        <div class="stat-sub" id="current-job">Waiting...</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total PNGs in assets/</div>
        <div class="stat-value" id="total-assets">-</div>
        <div class="stat-sub" id="comfy-status">ComfyUI: checking...</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Exit Detection (Qwen VLM)</div>
        <div class="stat-value" id="qwen-status">-</div>
        <div class="stat-sub" id="qwen-sub">Runs after rendering</div>
      </div>
    </div>

    <div class="progress-bar-wrap">
      <div class="progress-bar" id="progress-bar" style="width: 0%"></div>
    </div>

    <div class="section-title">Pipeline Stages</div>
    <div class="steps" id="steps-grid"></div>

    <div class="section-title">Current Batch Assets (click thumbnail to zoom)</div>
    <div class="assets-grid" id="assets-grid"></div>

    <div class="section-title">Pipeline &amp; ComfyUI Log</div>
    <pre id="log-box">Loading logs...</pre>
  </div>

  <div class="lightbox" id="lightbox" onclick="closeLightbox(event)">
    <div class="lightbox-content" onclick="event.stopPropagation()">
      <img id="lightbox-img" src="" alt="" />
      <div class="lightbox-bar">
        <span id="lightbox-caption"></span>
        <button class="lightbox-close" onclick="closeLightbox()">Close (ESC)</button>
      </div>
    </div>
  </div>

  <script>
    function openLightbox(src, caption) {
      const lb = document.getElementById('lightbox');
      document.getElementById('lightbox-img').src = src;
      document.getElementById('lightbox-caption').textContent = caption;
      lb.classList.add('open');
    }
    function closeLightbox() {
      document.getElementById('lightbox').classList.remove('open');
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
    });
    async function refresh() {
      try {
        const res = await fetch('/api/status?_=' + Date.now());
        const data = await res.json();

        const tag = document.getElementById('last-updated');
        tag.textContent = (data.error ? 'ERROR • ' : 'LIVE • ') + data.timestamp;
        tag.classList.toggle('error', Boolean(data.error));

        const errBanner = document.getElementById('error-banner');
        if (data.error) {
          errBanner.classList.add('visible');
          document.getElementById('error-code').textContent = data.error.code || 'ERR_PIPELINE';
          document.getElementById('error-message').textContent = data.error.message || 'Unknown error';
        } else {
          errBanner.classList.remove('visible');
        }

        document.getElementById('batch-name').textContent = data.jobs_file || 'no active batch';
        document.getElementById('batch-count').textContent = `${data.done_count} / ${data.total_jobs}`;
        document.getElementById('batch-sub').textContent =
          `${data.rendering_count} rendering • ${data.queued_count} queued`;

        const pct = data.total_jobs ? Math.round((data.done_count / data.total_jobs) * 100) : 0;
        document.getElementById('pct-done').textContent = `${pct}%`;
        document.getElementById('progress-bar').style.width = `${pct}%`;
        document.getElementById('current-job').textContent =
          data.current_job ? `Rendering: ${data.current_job}` : (pct === 100 && data.total_jobs > 0 ? 'All assets ready!' : 'Waiting for batch...');

        document.getElementById('total-assets').textContent = data.total_assets_png;
        document.getElementById('comfy-status').textContent = data.comfyui_reachable
          ? 'ComfyUI (8190): ONLINE'
          : 'ComfyUI (8190): OFFLINE';

        document.getElementById('qwen-status').textContent = data.qwen_detected_count > 0 ? `${data.qwen_detected_count} scenes` : 'Standby';
        document.getElementById('qwen-sub').textContent = data.qwen_detected_count > 0 ? 'work/qwen_latest.json ready' : 'Runs after ComfyUI or via Gemini Vision';

        const stepsHtml = data.steps.map((s, idx) => {
          const cls = s.status === 'done' ? 'done' : (s.status === 'active' ? 'active' : (s.status === 'failed' ? 'failed' : ''));
          const bCls = s.status === 'done' ? 'badge-done' : (s.status === 'active' ? 'badge-active' : (s.status === 'failed' ? 'badge-failed' : 'badge-pending'));
          const bTxt = s.status === 'done' ? 'DONE' : (s.status === 'active' ? 'IN PROGRESS' : (s.status === 'failed' ? 'FAILED' : 'PENDING'));
          return `<div class="step ${cls}">
            <span class="step-badge ${bCls}">${idx + 1}. ${bTxt}</span>
            <div>${s.title}</div>
          </div>`;
        }).join('');
        document.getElementById('steps-grid').innerHTML = stepsHtml;

        const assetsHtml = data.jobs.map(j => {
          const bCls = j.status === 'done' ? 'badge-done' : (j.status === 'rendering' ? 'badge-active' : 'badge-pending');
          const bTxt = j.status === 'done' ? 'DONE' : (j.status === 'rendering' ? 'RENDERING...' : 'QUEUED');
          const thumb = j.exists
            ? `<img src="/assets/${j.output}?t=${j.mtime}" alt="${j.name}" onclick="openLightbox('/assets/${j.output}?t=${j.mtime}', '${j.name} (${j.output})')" />`
            : `<span>${j.status === 'rendering' ? 'Generating in ComfyUI (Krea2)...' : 'Waiting in queue'}</span>`;
          const meta = j.exists
            ? `${(j.size_bytes / 1024 / 1024).toFixed(2)} MB` + (j.duration ? ` • ${j.duration}` : '')
            : (j.name.startsWith('loc_') ? 'Location (2048×1200)' : 'Transition (2048×1200)');
          return `<div class="asset-card">
            <div class="asset-thumb">${thumb}</div>
            <div class="asset-body">
              <div class="asset-head">
                <span class="asset-name">${j.name}</span>
                <span class="step-badge ${bCls}">${bTxt}</span>
              </div>
              <div class="asset-meta">${meta}</div>
            </div>
          </div>`;
        }).join('');
        document.getElementById('assets-grid').innerHTML = assetsHtml;

        document.getElementById('log-box').textContent = data.log_tail || '(no active logs)';
      } catch (err) {
        console.error(err);
      }
    }
    refresh();
    setInterval(refresh, 3000);
  </script>
</body>
</html>
"""


def check_comfyui() -> bool:
    try:
        with urllib.request.urlopen(f"{COMFY_URL}/system_stats", timeout=0.6) as resp:
            return resp.status == 200
    except Exception:
        return False


def detect_error(log_text: str, comfy_ok: bool) -> dict | None:
    if ERROR_FILE.exists():
        try:
            err = json.loads(ERROR_FILE.read_text(encoding="utf-8"))
            if err and err.get("code"):
                return err
        except Exception:
            pass

    if not log_text:
        return None

    lines = log_text.splitlines()
    patterns = [
        (r"127\.0\.0\.1:8190.*(?:refused|ConnectionError|Max retries)", "ERR_COMFYUI_UNREACHABLE"),
        (r"127\.0\.0\.1:1234.*(?:refused|ConnectionError|Max retries)", "ERR_LM_STUDIO_UNREACHABLE"),
        (r"CUDA out of memory|OutOfMemoryError", "ERR_CUDA_OOM"),
        (r"RuntimeError|OSError|sqlite3\.\w+Error|Traceback \(most recent call last\)", "ERR_PIPELINE_EXCEPTION"),
    ]
    for pattern, code in patterns:
        for idx, line in enumerate(lines):
            if re.search(pattern, line, re.IGNORECASE):
                snippet = "\n".join(lines[max(0, idx - 1) : min(len(lines), idx + 5)])
                return {"code": code, "message": snippet}

    if not comfy_ok and ">>> Queued" in log_text and "ComfyUI VRAM freed." not in log_text:
        return {
            "code": "ERR_COMFYUI_OFFLINE",
            "message": "ComfyUI on http://127.0.0.1:8190 stopped responding during generation.",
        }
    return None


def resolve_jobs_file(explicit_jobs: str | None) -> Path | None:
    if explicit_jobs:
        p = Path(explicit_jobs)
        return p if p.is_absolute() else (GAME_DIR / p)
    env_jobs = os.environ.get("LIMINAL_JOBS_FILE")
    if env_jobs:
        p = Path(env_jobs)
        return p if p.is_absolute() else (GAME_DIR / p)
    if WORK_DIR.exists():
        candidates = sorted(
            WORK_DIR.glob("jobs*.json"),
            key=lambda p: p.stat().st_mtime,
            reverse=True,
        )
        if candidates:
            return candidates[0]
    return None


def resolve_log_file(explicit_log: str | None) -> Path | None:
    if explicit_log:
        p = Path(explicit_log)
        return p if p.is_absolute() else (GAME_DIR / p)
    env_log = os.environ.get("LIMINAL_LOG_FILE")
    if env_log:
        p = Path(env_log)
        return p if p.is_absolute() else (GAME_DIR / p)
    default_log = WORK_DIR / "pipeline.log"
    return default_log if default_log.exists() else None


def build_status(explicit_jobs: str | None = None, explicit_log: str | None = None) -> dict:
    jobs_file = resolve_jobs_file(explicit_jobs)
    log_file = resolve_log_file(explicit_log)

    jobs = []
    if jobs_file and jobs_file.exists():
        try:
            jobs = json.loads(jobs_file.read_text(encoding="utf-8"))
        except Exception:
            jobs = []

    log_text = ""
    if log_file and log_file.exists():
        log_text = log_file.read_text(encoding="utf-8", errors="replace")

    comfy_ok = check_comfyui()
    error_info = detect_error(log_text, comfy_ok)

    queued_names = re.findall(r">>> Queued (\S+)", log_text)
    done_matches = re.findall(r"DONE in ([\d.]+s) -> .*?[/\\]([^/\\]+\.png)", log_text)
    done_durations = {fname: dur for dur, fname in done_matches}
    last_queued = queued_names[-1] if queued_names else None

    job_items = []
    done_count = 0
    rendering_count = 0
    current_job = None

    for j in jobs:
        out_path = ASSETS_DIR / j["output"]
        exists = out_path.exists()
        if exists:
            status = "done"
            done_count += 1
        elif j["name"] == last_queued and not error_info:
            status = "rendering"
            rendering_count += 1
            current_job = j["name"]
        else:
            status = "queued"

        stat = out_path.stat() if exists else None
        job_items.append(
            {
                "name": j["name"],
                "output": j["output"],
                "status": status,
                "exists": exists,
                "size_bytes": stat.st_size if stat else 0,
                "mtime": int(stat.st_mtime) if stat else 0,
                "duration": done_durations.get(j["output"]),
            }
        )

    total_assets_png = len(list(ASSETS_DIR.glob("*.png"))) if ASSETS_DIR.exists() else 0

    qwen_detected_count = 0
    if QWEN_FILE.exists():
        try:
            qdata = json.loads(QWEN_FILE.read_text(encoding="utf-8"))
            if isinstance(qdata, dict):
                qwen_detected_count = len(qdata)
        except Exception:
            pass

    graph_has_new = False
    if GRAPH_FILE.exists() and jobs:
        gtext = GRAPH_FILE.read_text(encoding="utf-8", errors="replace")
        graph_has_new = all(j["output"] in gtext for j in jobs)

    all_images_done = len(jobs) > 0 and done_count == len(jobs)
    gen_status = "done" if all_images_done else ("failed" if error_info else ("active" if len(jobs) > 0 else "pending"))

    steps = [
        {"title": "Start live preview & check environment", "status": "done"},
        {
            "title": "Plan spatial graph & Krea2 prompts",
            "status": "done" if len(jobs) > 0 else "active",
        },
        {
            "title": "Generate Krea2 assets & detect exits",
            "status": gen_status,
        },
        {
            "title": "Inspect visuals & calibrate hotspots",
            "status": "done" if graph_has_new else ("active" if all_images_done else "pending"),
        },
        {
            "title": "Update SQLite DB & export graph-data.js",
            "status": "done" if graph_has_new else "pending",
        },
        {
            "title": "Deploy to VPS & verify HTTP 200",
            "status": "done" if graph_has_new else "pending",
        },
    ]

    return {
        "timestamp": datetime.now().strftime("%H:%M:%S"),
        "jobs_file": jobs_file.name if jobs_file else None,
        "comfyui_reachable": comfy_ok,
        "error": error_info,
        "total_jobs": len(jobs),
        "done_count": done_count,
        "rendering_count": rendering_count,
        "queued_count": max(0, len(jobs) - done_count - rendering_count),
        "current_job": current_job,
        "total_assets_png": total_assets_png,
        "qwen_detected_count": qwen_detected_count,
        "jobs": job_items,
        "steps": steps,
        "log_tail": "\n".join(log_text.splitlines()[-18:]),
    }


def make_handler(explicit_jobs: str | None, explicit_log: str | None):
    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self, format, *args):
            pass

        def do_GET(self):
            if self.path == "/" or self.path.startswith("/?"):
                body = HTML_PAGE.encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            elif self.path.startswith("/api/status"):
                body = json.dumps(
                    build_status(explicit_jobs, explicit_log), ensure_ascii=False
                ).encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            elif self.path.startswith("/assets/"):
                rel = unquote(self.path[len("/assets/") :].split("?")[0])
                fname = os.path.basename(rel)
                fpath = ASSETS_DIR / fname
                if fpath.is_file():
                    data = fpath.read_bytes()
                    self.send_response(200)
                    self.send_header("Content-Type", "image/png")
                    self.send_header("Content-Length", str(len(data)))
                    self.end_headers()
                    self.wfile.write(data)
                else:
                    self.send_error(404)
            else:
                self.send_error(404)

    return Handler


def main():
    parser = argparse.ArgumentParser(description="Liminal Builder Live Progress Dashboard")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT)
    parser.add_argument("--jobs", type=str, default=None, help="Path to jobs JSON file")
    parser.add_argument("--log", type=str, default=None, help="Path to pipeline log file")
    args = parser.parse_args()

    socketserver.ThreadingTCPServer.allow_reuse_address = True
    handler = make_handler(args.jobs, args.log)
    with socketserver.ThreadingTCPServer(("127.0.0.1", args.port), handler) as httpd:
        print(f"Progress server listening on http://127.0.0.1:{args.port}", flush=True)
        httpd.serve_forever()


if __name__ == "__main__":
    main()
