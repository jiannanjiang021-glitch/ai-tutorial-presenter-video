#!/usr/bin/env python3
"""
Zero-popup macOS Retina desktop app capture using CuaDriver (exact AX window bounds)
+ FFmpeg avfoundation (exact 2x Retina crop, 30fps CFR H.264).
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import time
from pathlib import Path


def cua_call(cua_bin: str, tool: str, args: dict):
    res = subprocess.run([cua_bin, "call", tool, json.dumps(args, ensure_ascii=False)], capture_output=True, text=True)
    lines = [l for l in res.stdout.splitlines() if not l.startswith("Cua Driver sends")]
    clean = "\n".join(lines).strip()
    try:
        return json.loads(clean) if clean else {}
    except Exception:
        return {"raw": clean, "stderr": res.stderr.strip()}


def main():
    ap = argparse.ArgumentParser(description="Position a macOS app window via cua-driver and capture 2x Retina crop via ffmpeg")
    ap.add_argument("--app", required=True, help="macOS app name as reported by cua-driver (e.g., WorkBuddy)")
    ap.add_argument("--app-path", default=None, help="Optional .app path to open first (e.g., /Applications/WorkBuddy.app)")
    ap.add_argument("--x", type=int, default=40)
    ap.add_argument("--y", type=int, default=40)
    ap.add_argument("--w", type=int, default=1152)
    ap.add_argument("--h", type=int, default=760)
    ap.add_argument("--scale", type=float, default=2.0, help="Display backing scale factor (default: 2.0 for Retina)")
    ap.add_argument("--screen-index", default="1", help="FFmpeg avfoundation screen device index (default: 1)")
    ap.add_argument("--duration", type=float, default=15.0, help="Recording duration in seconds")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--out", required=True, type=Path, help="Output 30fps CFR MP4 path")
    ap.add_argument("--cua-bin", default=shutil.which("cua-driver") or str(Path.home() / ".local" / "bin" / "cua-driver"))
    args = ap.parse_args()

    if args.app_path:
        subprocess.run(["open", "-a", args.app_path], check=False)
        time.sleep(0.8)

    wins_res = cua_call(args.cua_bin, "list_windows", {"on_screen_only": True})
    wins = wins_res if isinstance(wins_res, list) else wins_res.get("windows", [])
    matches = [w for w in wins if w.get("app_name") == args.app and w.get("is_on_screen") and w.get("bounds", {}).get("width", 0) > 300]
    if not matches:
        raise SystemExit(f"ERROR: On-screen window for app '{args.app}' not found.")

    win = max(matches, key=lambda w: w["bounds"]["width"] * w["bounds"]["height"])
    pid, wid = int(win["pid"]), int(win["window_id"])

    cua_call(args.cua_bin, "set_window_frame", {"pid": pid, "window_id": wid, "x": args.x, "y": args.y, "width": args.w, "height": args.h})
    cua_call(args.cua_bin, "bring_to_front", {"pid": pid, "window_id": wid})
    time.sleep(0.35)

    # Re-read actual OS-applied bounds
    wins2 = cua_call(args.cua_bin, "list_windows", {"on_screen_only": True, "pid": pid})
    w2_list = [w for w in (wins2 if isinstance(wins2, list) else wins2.get("windows", [])) if w.get("window_id") == wid]
    b = w2_list[0]["bounds"] if w2_list else win["bounds"]

    cx = int(round(b["x"] * args.scale))
    cy = int(round(b["y"] * args.scale))
    cw = int(round(b["width"] * args.scale)) & ~1
    ch = int(round(b["height"] * args.scale)) & ~1
    print(f"Recording {args.app} (pid={pid}, wid={wid}) crop={cw}x{ch}+{cx}+{cy} for {args.duration:.1f}s...", flush=True)

    args.out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-f", "avfoundation", "-framerate", str(args.fps), "-capture_cursor", "1",
            "-i", f"{args.screen_index}:none",
            "-t", f"{args.duration:.2f}",
            "-vf", f"crop={cw}:{ch}:{cx}:{cy},scale=-2:1080,fps={args.fps}",
            "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart",
            str(args.out),
        ],
        check=True,
    )
    print(f"✅ Saved CFR Retina capture: {args.out} ({args.out.stat().st_size / 1024 / 1024:.2f} MB)", flush=True)


if __name__ == "__main__":
    main()
