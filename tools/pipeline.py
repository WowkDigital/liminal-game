"""SQLite workflow database and CLI orchestrator for liminal_game.

Manages tools/liminal.db (nodes, edges, portals, generations) and automates:
  - init-db : Import graph-data.js into tools/liminal.db
  - gaps    : Report leaf nodes (degree < 2), dangling portals, and missing assets
  - run     : Generate scenes via ComfyUI Krea2 -> free VRAM -> detect exits via Qwen3-VL -> unload LM Studio
  - export  : Validate DB integrity, export graph-data.js, and bump ?v= in index.html
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sqlite3
import subprocess
import sys
from pathlib import Path
from typing import Any

GAME_DIR = Path(__file__).resolve().parent.parent
TOOLS_DIR = Path(__file__).resolve().parent
DB_PATH = TOOLS_DIR / "liminal.db"
GRAPH_JS = GAME_DIR / "graph-data.js"
INDEX_HTML = GAME_DIR / "index.html"
WORK_DIR = GAME_DIR / "work"
ASSETS_DIR = GAME_DIR / "assets"
CFG = json.loads((GAME_DIR / "config.json").read_text(encoding="utf-8"))

SCHEMA_SQL = """
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS nodes (
    id TEXT PRIMARY KEY,
    short_name TEXT NOT NULL,
    name TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    description TEXT NOT NULL,
    image TEXT NOT NULL,
    map_x REAL NOT NULL,
    map_y REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS edges (
    id TEXT PRIMARY KEY,
    node_a TEXT NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    node_b TEXT NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    short_name TEXT NOT NULL,
    name TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    description TEXT NOT NULL,
    image TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS portals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scene_kind TEXT NOT NULL CHECK (scene_kind IN ('node', 'edge')),
    scene_id TEXT NOT NULL,
    target_id TEXT NOT NULL,
    label TEXT NOT NULL,
    hint TEXT,
    x REAL NOT NULL,
    y REAL NOT NULL,
    raw_x REAL,
    raw_y REAL,
    visual_traits TEXT,
    behind_camera INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS generations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scene_id TEXT NOT NULL,
    prompt TEXT NOT NULL,
    seed INTEGER,
    output_file TEXT NOT NULL,
    created_at TEXT NOT NULL
);
"""


def connect_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.executescript(SCHEMA_SQL)
    try:
        conn.execute("ALTER TABLE portals ADD COLUMN behind_camera INTEGER NOT NULL DEFAULT 0")
    except sqlite3.OperationalError:
        pass
    return conn


def load_js_graph() -> dict[str, Any]:
    proc = subprocess.run(
        [
            "node",
            "-e",
            f'global.window={{}}; require("./{GRAPH_JS.name}"); console.log(JSON.stringify(window.LIMINAL_GRAPH))',
        ],
        cwd=str(GAME_DIR),
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Failed to load {GRAPH_JS}: {proc.stderr}")
    return json.loads(proc.stdout)


def cmd_init_db(_args: argparse.Namespace) -> int:
    data = load_js_graph()
    with connect_db() as conn:
        conn.execute("DELETE FROM portals")
        conn.execute("DELETE FROM edges")
        conn.execute("DELETE FROM nodes")

        for nid, n in data["nodes"].items():
            conn.execute(
                """INSERT INTO nodes (id, short_name, name, subtitle, description, image, map_x, map_y)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    nid,
                    n["shortName"],
                    n["name"],
                    n["subtitle"],
                    n["description"],
                    n["image"],
                    float(n["mapPos"]["x"]),
                    float(n["mapPos"]["y"]),
                ),
            )
            for h in n["hotspots"]:
                conn.execute(
                    """INSERT INTO portals (scene_kind, scene_id, target_id, label, hint, x, y, raw_x, raw_y, visual_traits, behind_camera)
                       VALUES ('node', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        nid,
                        h["targetEdgeId"],
                        h["label"],
                        h.get("hint", ""),
                        float(h["x"]),
                        float(h["y"]),
                        float(h["x"]),
                        float(h["y"]),
                        h.get("visualTraits", ""),
                        1 if h.get("behindCamera") else 0,
                    ),
                )

        for eid, e in data["edges"].items():
            na, nb = e["connects"]
            conn.execute(
                """INSERT INTO edges (id, node_a, node_b, short_name, name, subtitle, description, image)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    eid,
                    na,
                    nb,
                    e["shortName"],
                    e["name"],
                    e["subtitle"],
                    e["description"],
                    e["image"],
                ),
            )
            for target_node, h in e["hotspots"].items():
                conn.execute(
                    """INSERT INTO portals (scene_kind, scene_id, target_id, label, hint, x, y, raw_x, raw_y, visual_traits)
                       VALUES ('edge', ?, ?, ?, '', ?, ?, ?, ?, '')""",
                    (
                        eid,
                        target_node,
                        h["label"],
                        float(h["x"]),
                        float(h["y"]),
                        float(h["x"]),
                        float(h["y"]),
                    ),
                )
        conn.commit()
    print(f"Initialized {DB_PATH} with {len(data['nodes'])} nodes and {len(data['edges'])} edges.")
    return 0


def find_gaps(conn: sqlite3.Connection) -> tuple[list[tuple[str, int]], list[str]]:
    nodes = conn.execute("SELECT id, image FROM nodes ORDER BY rowid").fetchall()
    edges = conn.execute("SELECT id, node_a, node_b, image FROM edges ORDER BY rowid").fetchall()

    degrees: dict[str, int] = {n["id"]: 0 for n in nodes}
    for e in edges:
        degrees[e["node_a"]] = degrees.get(e["node_a"], 0) + 1
        degrees[e["node_b"]] = degrees.get(e["node_b"], 0) + 1

    isolated_nodes = [(nid, deg) for nid, deg in degrees.items() if deg == 0]
    leaf_nodes = [(nid, deg) for nid, deg in degrees.items() if deg == 1]
    missing_assets: list[str] = []
    for row in list(nodes) + list(edges):
        if not (GAME_DIR / row["image"]).exists():
            missing_assets.append(row["image"])
    return isolated_nodes + leaf_nodes, missing_assets


def cmd_gaps(_args: argparse.Namespace) -> int:
    with connect_db() as conn:
        underconnected, missing_assets = find_gaps(conn)
        node_count = conn.execute("SELECT COUNT(*) FROM nodes").fetchone()[0]
        edge_count = conn.execute("SELECT COUNT(*) FROM edges").fetchone()[0]
        portal_count = conn.execute("SELECT COUNT(*) FROM portals").fetchone()[0]

    isolated = [(nid, deg) for nid, deg in underconnected if deg == 0]
    leaves = [(nid, deg) for nid, deg in underconnected if deg == 1]

    print(f"DB summary: {node_count} nodes, {edge_count} edges, {portal_count} portals")
    if isolated:
        print("Isolated nodes (degree == 0):")
        for nid, deg in isolated:
            print(f"  - {nid}: degree={deg}")
    else:
        print("Isolated nodes (degree == 0): NONE")

    if leaves:
        print("Leaf rooms (degree == 1, return-only allowed):")
        for nid, deg in leaves:
            print(f"  - {nid}: degree={deg}")
    else:
        print("Leaf rooms (degree == 1): NONE (all nodes have degree >= 2)")

    if missing_assets:
        print("Missing assets:")
        for img in missing_assets:
            print(f"  - {img}")
    else:
        print("Missing assets: NONE")
    return 0


def cmd_run(args: argparse.Namespace) -> int:
    jobs_path = Path(args.jobs)
    if not jobs_path.is_absolute():
        jobs_path = (GAME_DIR / jobs_path).resolve()
    jobs = json.loads(jobs_path.read_text(encoding="utf-8"))

    # 1. ComfyUI generation + VRAM free
    gen_cmd = [sys.executable, str(TOOLS_DIR / "gen_krea2_batch.py"), str(jobs_path)]
    rc = subprocess.run(gen_cmd, cwd=str(GAME_DIR)).returncode
    if rc != 0:
        raise RuntimeError(f"gen_krea2_batch.py exited with code {rc}")

    now = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    with connect_db() as conn:
        for job in jobs:
            conn.execute(
                """INSERT INTO generations (scene_id, prompt, seed, output_file, created_at)
                   VALUES (?, ?, ?, ?, ?)""",
                (
                    job["name"],
                    job["prompt"],
                    job.get("seed"),
                    f"assets/{job['output']}",
                    now,
                ),
            )
        conn.commit()

    # 2. Load Qwen3-VL in LM Studio
    model_name = CFG.get("vision_llm", {}).get("preferred_model", "qwen3-vl-8b-instruct")
    ctx_len = str(CFG.get("vision_llm", {}).get("context_length", 4096))
    lm_url = CFG.get("vision_llm", {}).get("url", "http://127.0.0.1:1234/v1")

    subprocess.run(
        ["lms", "load", model_name, "--context-length", ctx_len, "--yes"],
        check=True,
    )

    try:
        sys.path.insert(0, str(TOOLS_DIR))
        import test_qwen_bbox as qb

        results = []
        for job in jobs:
            img_path = ASSETS_DIR / job["output"]
            preds, elapsed, _ = qb.query_qwen_exits(lm_url, model_name, img_path)
            results.append(
                {
                    "name": job["name"],
                    "output": f"assets/{job['output']}",
                    "elapsed_s": elapsed,
                    "predictions": preds,
                }
            )
            print(
                f"[Qwen3-VL] {job['output']} ({elapsed}s): "
                + ", ".join(f"{p['label']}@({p['x_pct']},{p['y_pct']})" for p in preds),
                flush=True,
            )

        WORK_DIR.mkdir(parents=True, exist_ok=True)
        out_json = WORK_DIR / "qwen_latest.json"
        out_json.write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"Saved Qwen3-VL detections to {out_json}")
    finally:
        subprocess.run(["lms", "unload", "--all"], check=False)

    return 0


def cmd_export(args: argparse.Namespace) -> int:
    with connect_db() as conn:
        underconnected, missing_assets = find_gaps(conn)
        isolated_nodes = [(nid, deg) for nid, deg in underconnected if deg == 0]
        if missing_assets:
            raise RuntimeError(f"Cannot export; missing assets: {missing_assets}")
        if isolated_nodes:
            raise RuntimeError(f"Isolated nodes found (degree == 0): {isolated_nodes}")

        nodes_rows = conn.execute("SELECT * FROM nodes ORDER BY rowid").fetchall()
        edges_rows = conn.execute("SELECT * FROM edges ORDER BY rowid").fetchall()

        nodes_dict: dict[str, Any] = {}
        for n in nodes_rows:
            portals = conn.execute(
                "SELECT * FROM portals WHERE scene_kind='node' AND scene_id=? ORDER BY id",
                (n["id"],),
            ).fetchall()
            nodes_dict[n["id"]] = {
                "id": n["id"],
                "shortName": n["short_name"],
                "name": n["name"],
                "subtitle": n["subtitle"],
                "description": n["description"],
                "image": n["image"],
                "mapPos": {
                    "x": int(n["map_x"]) if float(n["map_x"]).is_integer() else round(float(n["map_x"]), 2),
                    "y": int(n["map_y"]) if float(n["map_y"]).is_integer() else round(float(n["map_y"]), 2),
                },
                "hotspots": [
                    {
                        "targetEdgeId": p["target_id"],
                        "label": p["label"],
                        "hint": p["hint"] or "",
                        "x": int(p["x"]) if float(p["x"]).is_integer() else round(float(p["x"]), 2),
                        "y": int(p["y"]) if float(p["y"]).is_integer() else round(float(p["y"]), 2),
                        **({"behindCamera": True} if p["behind_camera"] else {}),
                    }
                    for p in portals
                ],
            }

        edges_dict: dict[str, Any] = {}
        for e in edges_rows:
            portals = conn.execute(
                "SELECT * FROM portals WHERE scene_kind='edge' AND scene_id=? ORDER BY id",
                (e["id"],),
            ).fetchall()
            hotspots_obj = {}
            for p in portals:
                hotspots_obj[p["target_id"]] = {
                    "x": int(p["x"]) if float(p["x"]).is_integer() else round(float(p["x"]), 2),
                    "y": int(p["y"]) if float(p["y"]).is_integer() else round(float(p["y"]), 2),
                    "label": p["label"],
                }
            edges_dict[e["id"]] = {
                "id": e["id"],
                "shortName": e["short_name"],
                "name": e["name"],
                "subtitle": e["subtitle"],
                "description": e["description"],
                "image": e["image"],
                "connects": [e["node_a"], e["node_b"]],
                "hotspots": hotspots_obj,
            }

    payload = {"nodes": nodes_dict, "edges": edges_dict}
    GRAPH_JS.write_text(
        "window.LIMINAL_GRAPH = " + json.dumps(payload, indent=2, ensure_ascii=False) + ";\n",
        encoding="utf-8",
    )

    stamp = dt.datetime.now().strftime("%Y%m%d%H%M")
    html = INDEX_HTML.read_text(encoding="utf-8")
    updated_html = re.sub(r"\?v=\d+", f"?v={stamp}", html)
    INDEX_HTML.write_text(updated_html, encoding="utf-8")

    print(
        f"Exported {len(nodes_dict)} nodes and {len(edges_dict)} edges to {GRAPH_JS.name} "
        f"(cache-buster ?v={stamp})."
    )
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="SQLite orchestrator for liminal_game")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("init-db", help="Import graph-data.js into tools/liminal.db")
    sub.add_parser("gaps", help="Report leaf nodes and missing assets")

    p_run = sub.add_parser("run", help="Generate batch in ComfyUI and detect exits with Qwen3-VL")
    p_run.add_argument("jobs", help="Path to jobs JSON")

    p_exp = sub.add_parser("export", help="Validate DB, export graph-data.js, and bump ?v= in index.html")
    p_exp.add_argument("--allow-leaves", action="store_true", help="Allow exporting nodes with degree < 2")

    args = parser.parse_args()
    if args.cmd == "init-db":
        return cmd_init_db(args)
    if args.cmd == "gaps":
        return cmd_gaps(args)
    if args.cmd == "run":
        return cmd_run(args)
    if args.cmd == "export":
        return cmd_export(args)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
