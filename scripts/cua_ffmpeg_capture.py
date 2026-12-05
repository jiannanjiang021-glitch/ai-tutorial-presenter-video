#!/usr/bin/env python3
"""
Zero-popup macOS Retina desktop app automation & capture using:
- Control: cua-driver Rust daemon (~45ms AX queries, exact element_token clicks,
  window-scoped pid/window_id foreground hotkeys — NEVER bare desktop clicks!)
- Capture: system ffmpeg avfoundation with automatic 'Capture screen 0' index detection
  (immune to iPhone Continuity Camera shifting device indices!) and exact 2x Retina crop.

Can be used both as a CLI tool AND imported as a reusable Python module (CuaAppController).
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import signal
import subprocess
import time
from pathlib import Path


def detect_screen_index() -> str:
    """Dynamically detect macOS 'Capture screen 0' index so Continuity Camera never breaks capture."""
    res = subprocess.run(
        ["ffmpeg", "-f", "avfoundation", "-list_devices", "true", "-i", ""],
        capture_output=True,
        text=True,
    )
    for line in res.stderr.splitlines():
        if "Capture screen 0" in line:
            m = re.search(r"\[(\d+)\]\s*Capture screen 0", line)
            if m:
                return m.group(1)
    return "1"


class CuaAppController:
    """Battle-tested window-scoped AX controller wrapping cua-driver."""

    def __init__(self, app_name: str, cua_bin: str | None = None):
        self.app_name = app_name
        self.cua_bin = cua_bin or shutil.which("cua-driver") or str(Path.home() / ".local" / "bin" / "cua-driver")
        self.pid: int = 0
        self.wid: int = 0
        self.bounds: dict = {}
        self.scale: float = 2.0

    def call(self, tool: str, args: dict) -> dict:
        res = subprocess.run(
            [self.cua_bin, "call", tool, json.dumps(args, ensure_ascii=False)],
            capture_output=True,
            text=True,
        )
        lines = [l for l in res.stdout.splitlines() if not l.startswith("Cua Driver sends")]
        clean = "\n".join(lines).strip()
        try:
            return json.loads(clean) if clean else {}
        except Exception:
            return {"raw": clean, "stderr": res.stderr.strip(), "returncode": res.returncode}

    def attach(self, app_path: str | None = None, x: int = 40, y: int = 40, w: int = 1152, h: int = 760) -> dict:
        if app_path:
            subprocess.run(["open", "-a", app_path], check=False)
            time.sleep(0.8)

        wins_res = self.call("list_windows", {"on_screen_only": True})
        wins = wins_res if isinstance(wins_res, list) else wins_res.get("windows", [])
        matches = [
            win for win in wins
            if win.get("app_name") == self.app_name
            and win.get("is_on_screen")
            and win.get("bounds", {}).get("width", 0) > 300
        ]
        if not matches:
            raise RuntimeError(f"On-screen main window for app '{self.app_name}' not found.")

        win = max(matches, key=lambda item: item["bounds"]["width"] * item["bounds"]["height"])
        self.pid, self.wid = int(win["pid"]), int(win["window_id"])

        self.call("set_window_frame", {"pid": self.pid, "window_id": self.wid, "x": x, "y": y, "width": w, "height": h})
        self.call("bring_to_front", {"pid": self.pid, "window_id": self.wid})
        time.sleep(0.35)

        wins2 = self.call("list_windows", {"on_screen_only": True, "pid": self.pid})
        w2_list = [item for item in (wins2 if isinstance(wins2, list) else wins2.get("windows", [])) if item.get("window_id") == self.wid]
        self.bounds = w2_list[0]["bounds"] if w2_list else win["bounds"]
        return self.bounds

    def get_state(self, max_elements: int = 300) -> list[dict]:
        st = self.call("get_window_state", {
            "pid": self.pid,
            "window_id": self.wid,
            "include_screenshot": False,
            "max_elements": max_elements,
        })
        self.scale = float(st.get("screenshot_scale") or self.scale or 2.0)
        return st.get("elements") or []

    def el_local_px(self, el: dict) -> tuple[float, float]:
        f = el["frame"]
        bx, by = float(self.bounds["x"]), float(self.bounds["y"])
        lx = (float(f["x"]) - bx) + float(f["w"]) / 2.0
        ly = (float(f["y"]) - by) + float(f["h"]) / 2.0
        return round(lx * self.scale, 1), round(ly * self.scale, 1)

    @staticmethod
    def find_el(elements: list[dict], keyword: str = "", roles: tuple[str, ...] = (), min_w: float = 2.0, min_h: float = 2.0) -> dict | None:
        for el in elements:
            role = str(el.get("role") or "")
            if roles and role not in roles:
                continue
            txt = f"{el.get('label') or ''} {el.get('value') or ''} {el.get('title') or ''}"
            if keyword and keyword not in txt:
                continue
            f = el.get("frame") or {}
            if float(f.get("w", 0)) >= min_w and float(f.get("h", 0)) >= min_h:
                return el
        return None

    def click_el(self, el: dict, prefer_token: bool = True) -> dict:
        args: dict = {"pid": self.pid, "window_id": self.wid, "delivery_mode": "foreground"}
        if prefer_token and el.get("element_token"):
            args["element_token"] = el["element_token"]
        else:
            px, py = self.el_local_px(el)
            args.update({"x": px, "y": py})
        return self.call("click", args)

    def paste_into_el(self, el: dict, text: str) -> dict:
        self.call("clipboard_write", {"text": text})
        ix, iy = self.el_local_px(el)
        return self.call("hotkey", {
            "pid": self.pid,
            "window_id": self.wid,
            "x": ix,
            "y": iy,
            "keys": ["cmd", "v"],
            "delivery_mode": "foreground",
        })

    def click_workbuddy_send(self) -> dict:
        """Locate and click WorkBuddy's Send button via AX tree (with right-of-voice fallback)."""
        els = self.get_state(300)
        el_send = self.find_el(els, "发送", roles=("AXButton",), min_w=20, min_h=20)
        if not el_send:
            el_voice = self.find_el(els, "语音输入", roles=("AXButton",))
            if el_voice:
                vf = el_voice["frame"]
                cands = [
                    e for e in els
                    if e.get("role") == "AXButton" and e.get("enabled")
                    and e.get("frame", {}).get("x", 0) > vf["x"] + 15
                    and abs(e.get("frame", {}).get("y", 0) - vf["y"]) <= 12
                    and e.get("frame", {}).get("w", 0) >= 24
                ]
                if cands:
                    el_send = min(cands, key=lambda e: e["frame"]["x"])
        if not el_send:
            raise RuntimeError("WorkBuddy Send button not found in AX tree.")
        res = self.click_el(el_send, prefer_token=True)
        time.sleep(0.3)
        # Pixel click fallback if React didn't submit via AXPress
        els_after = self.get_state(150)
        if self.find_el(els_after, "发送", roles=("AXButton",), min_w=20, min_h=20):
            res = self.click_el(el_send, prefer_token=False)
        return res

    def retina_crop(self) -> tuple[int, int, int, int]:
        cx = int(round(self.bounds["x"] * self.scale))
        cy = int(round(self.bounds["y"] * self.scale))
        cw = int(round(self.bounds["width"] * self.scale)) & ~1
        ch = int(round(self.bounds["height"] * self.scale)) & ~1
        return cx, cy, cw, ch


def main():
    ap = argparse.ArgumentParser(description="Position/automate a macOS app via cua-driver AX and capture 2x Retina crop via ffmpeg")
    ap.add_argument("--app", required=True, help="macOS app name as reported by cua-driver (e.g., WorkBuddy)")
    ap.add_argument("--app-path", default=None, help="Optional .app path to open first (e.g., /Applications/WorkBuddy.app)")
    ap.add_argument("--x", type=int, default=40)
    ap.add_argument("--y", type=int, default=40)
    ap.add_argument("--w", type=int, default=1152)
    ap.add_argument("--h", type=int, default=760)
    ap.add_argument("--scale", type=float, default=2.0, help="Display backing scale factor (default: 2.0 for Retina)")
    ap.add_argument("--screen-index", default="auto", help="FFmpeg avfoundation screen device index ('auto' detects Capture screen 0)")
    ap.add_argument("--duration", type=float, default=15.0, help="Recording duration in seconds")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--prompt", default=None, help="Optional prompt text to paste into WorkBuddy input box and submit via AX Send button")
    ap.add_argument("--out", required=True, type=Path, help="Output 30fps CFR MP4 path")
    ap.add_argument("--cua-bin", default=None)
    args = ap.parse_args()

    screen_idx = detect_screen_index() if args.screen_index == "auto" else args.screen_index
    ctrl = CuaAppController(args.app, cua_bin=args.cua_bin)
    ctrl.scale = args.scale
    ctrl.attach(app_path=args.app_path, x=args.x, y=args.y, w=args.w, h=args.h)
    cx, cy, cw, ch = ctrl.retina_crop()
    print(f"Recording {args.app} (pid={ctrl.pid}, wid={ctrl.wid}, screen={screen_idx}) crop={cw}x{ch}+{cx}+{cy} for {args.duration:.1f}s...", flush=True)

    args.out.parent.mkdir(parents=True, exist_ok=True)
    raw_mp4 = args.out.with_suffix(".raw.mp4")
    ff = subprocess.Popen(
        [
            "ffmpeg", "-y", "-v", "error",
            "-f", "avfoundation", "-pixel_format", "nv12", "-framerate", str(args.fps), "-capture_cursor", "1",
            "-i", f"{screen_idx}:none",
            "-vf", f"crop={cw}:{ch}:{cx}:{cy},scale=-2:1080",
            "-c:v", "libx264", "-preset", "ultrafast", "-crf", "16", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart",
            str(raw_mp4),
        ],
        stdin=subprocess.PIPE,
    )
    t0 = time.time()
    try:
        time.sleep(0.5)
        if args.prompt:
            els = ctrl.get_state(300)
            el_in = (
                ctrl.find_el(els, "今天帮你做些什么", roles=("AXTextArea", "AXTextField"), min_w=200)
                or ctrl.find_el(els, "", roles=("AXTextArea", "AXTextField"), min_w=200)
            )
            if not el_in:
                raise RuntimeError("Input box not found in AX tree.")
            ctrl.paste_into_el(el_in, args.prompt)
            time.sleep(0.4)
            ctrl.click_workbuddy_send()
            print("  ✅ Pasted prompt and clicked AX Send button!", flush=True)
        remaining = max(0.5, args.duration - (time.time() - t0))
        time.sleep(remaining)
    finally:
        try:
            ff.stdin.write(b"q\n")
            ff.stdin.flush()
            ff.wait(timeout=10)
        except Exception:
            ff.send_signal(signal.SIGINT)
            ff.wait(timeout=10)

    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw_mp4),
            "-r", str(args.fps), "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart", str(args.out),
        ],
        check=True,
    )
    raw_mp4.unlink(missing_ok=True)
    print(f"✅ Saved CFR Retina capture: {args.out} ({args.out.stat().st_size / 1024 / 1024:.2f} MB)", flush=True)


if __name__ == "__main__":
    main()
