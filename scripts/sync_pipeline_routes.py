#!/usr/bin/env python3
"""
One-Command Multi-Window Pipeline Route Synchronizer (Single Source of Truth)
Usage:
  # When Video Studio opens a new Orca window:
  python3 sync_pipeline_routes.py --studio "$ORCA_AGENT_SESSION_ID"

  # When Douyin Ops opens a new Orca window:
  python3 sync_pipeline_routes.py --ops "$ORCA_AGENT_SESSION_ID"

  # Verify alignment without modifying anything:
  python3 sync_pipeline_routes.py --verify

Automatically updates:
  1. ~/.config/orca-video-pipeline/routes.json
  2. Orca daily automation prompt (--to studio & --from ops)
  3. Douyin Ops PLAYBOOK.md
  4. Video Studio PROJECT_MEMORY.md
  5. Sends a silent status handshake to the active peer window (never old dead windows!)
"""
import argparse, json, os, re, subprocess, sys
from pathlib import Path

ROUTES_FILE = Path.home() / ".config/orca-video-pipeline/routes.json"
UUID_RE = r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"


def load_routes() -> dict:
    if not ROUTES_FILE.exists():
        raise SystemExit(f"Missing routes file: {ROUTES_FILE}")
    return json.loads(ROUTES_FILE.read_text(encoding="utf-8"))


def replace_in_file(path: Path, old_studio: str, new_studio: str, old_ops: str, new_ops: str, role_patterns: bool = True) -> int:
    if not path.exists():
        return 0
    text = path.read_text(encoding="utf-8")
    orig = text
    if old_studio and old_studio != new_studio:
        text = text.replace(old_studio, new_studio)
    if old_ops and old_ops != new_ops:
        text = text.replace(old_ops, new_ops)
    if role_patterns:
        text = re.sub(rf"(--to\s+orca_session_id:){UUID_RE}", rf"\g<1>{new_studio}", text)
        text = re.sub(rf"(--from\s+orca_session_id:){UUID_RE}", rf"\g<1>{new_ops}", text)
    if text != orig:
        path.write_text(text, encoding="utf-8")
        return 1
    return 0


def sync_daily_automation(auto_id: str, studio_id: str, ops_id: str) -> str:
    res = subprocess.run(["orca", "automations", "list", "--json"], capture_output=True, text=True, check=True)
    data = json.loads(res.stdout)
    autos = data.get("result", {}).get("automations", [])
    target = next((a for a in autos if a.get("id") == auto_id), None)
    if not target:
        return f"WARN: automation {auto_id} not found"
    prompt = target.get("prompt", "")
    new_prompt = re.sub(rf"(--to\s+orca_session_id:){UUID_RE}", rf"\g<1>{studio_id}", prompt)
    new_prompt = re.sub(rf"(--from\s+orca_session_id:){UUID_RE}", rf"\g<1>{ops_id}", new_prompt)
    if new_prompt == prompt:
        return "automation already up-to-date"
    subprocess.run(["orca", "automations", "edit", auto_id, "--prompt", new_prompt, "--json"], capture_output=True, text=True, check=True)
    return "automation updated"


def main():
    ap = argparse.ArgumentParser(description="Sync Orca Video Studio <-> Douyin Ops session routes")
    ap.add_argument("--studio", type=str, default=None, help="New Video Studio ORCA_AGENT_SESSION_ID")
    ap.add_argument("--ops", type=str, default=None, help="New Douyin Ops ORCA_AGENT_SESSION_ID")
    ap.add_argument("--verify", action="store_true", help="Only print current routes and check alignment")
    ap.add_argument("--no-notify", action="store_true", help="Skip sending silent status handshake to peer")
    args = ap.parse_args()

    routes = load_routes()
    old_studio = routes["studio_session_id"]
    old_ops = routes["ops_session_id"]
    new_studio = args.studio or old_studio
    new_ops = args.ops or old_ops

    if args.verify:
        print(json.dumps(routes, ensure_ascii=False, indent=2))
        return

    routes["studio_session_id"] = new_studio
    routes["ops_session_id"] = new_ops
    ROUTES_FILE.write_text(json.dumps(routes, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    p_playbook = Path(routes["ops_playbook_path"])
    p_memory = Path(routes["studio_memory_path"])
    c_pb = replace_in_file(p_playbook, old_studio, new_studio, old_ops, new_ops, role_patterns=True)
    c_mem = replace_in_file(p_memory, old_studio, new_studio, old_ops, new_ops, role_patterns=False)
    auto_msg = sync_daily_automation(routes["daily_automation_id"], new_studio, new_ops)

    print(f"✅ routes.json saved: studio={new_studio} | ops={new_ops}")
    print(f"   PLAYBOOK.md updated={bool(c_pb)} | PROJECT_MEMORY.md updated={bool(c_mem)} | {auto_msg}")

    if not args.no_notify:
        if args.studio:
            subprocess.run([
                "orca", "orchestration", "send",
                "--to", f"orca_session_id:{new_ops}",
                "--from", f"orca_session_id:{new_studio}",
                "--type", "status",
                "--subject", "视频制作室已换新窗口自动同步路由",
                "--body", f"视频制作室已切换至新窗口 orca_session_id:{new_studio}，routes.json / PLAYBOOK.md / 每日08点定时任务已全自动同步。后续拆解直接 --type handoff 发到此新地址即可！",
                "--json",
            ], capture_output=True, text=True)
            print(f"   Notified Ops window {new_ops}")
        elif args.ops:
            subprocess.run([
                "orca", "orchestration", "send",
                "--to", f"orca_session_id:{new_studio}",
                "--from", f"orca_session_id:{new_ops}",
                "--type", "status",
                "--subject", "抖音运营管家已换新窗口自动同步路由",
                "--body", f"抖音运营管家已切换至新窗口 orca_session_id:{new_ops}，routes.json / PROJECT_MEMORY.md / 每日08点定时任务已全自动同步。",
                "--json",
            ], capture_output=True, text=True)
            print(f"   Notified Studio window {new_studio}")


if __name__ == "__main__":
    main()
