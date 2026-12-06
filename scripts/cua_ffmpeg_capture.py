#!/usr/bin/env python3
"""
Zero-popup macOS Retina desktop app automation & 0-stretch 16:9 capture (v2) using:
- Control: cua-driver 0.28+ Rust daemon:
  * Background-first delivery ladder (AX element_token -> background px -> foreground fallback)
  * Deterministic `verify_state` waits (replaces brittle blind `time.sleep(...)`)
  * Lifecycle sessions with physics-based smooth Agent Cursor (`glide_duration_ms`, `spring`,
    `arc_flow`, `idle_hide_ms` auto-fade so tooltips never photobomb captures)
  * Trajectory recording (`start_recording` / `stop_recording`) with automatic export of
    Remotion `CircularLoupe` normalized 1920x1080 coordinates (`loupe_coords.json`)
- Capture:
  * Default `ffmpeg` avfoundation with automatic 'Capture screen 0' detection (immune to iPhone
    Continuity Camera) and strict 0-stretch 16:9 2x Retina crop -> 1920x1080 30fps CFR
  * Optional `cua_native` backend using cua-driver's macOS 15+ daemon-owned ScreenCaptureKit
    (`start_recording(record_video=True)`) + post-crop to exact 16:9 1920x1080 30fps CFR.

100% backward-compatible with v1 CLI flags and `CuaAppController` methods.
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
from typing import Any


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


def probe_duration(video_path: Path) -> float:
    """Return video duration in seconds via ffprobe."""
    res = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(video_path),
        ],
        capture_output=True,
        text=True,
    )
    try:
        return round(float(res.stdout.strip()), 2)
    except Exception:
        return 0.0


def crop_to_exact_16x9_cfr(
    src_mp4: Path,
    out_mp4: Path,
    cx: int,
    cy: int,
    cw: int,
    ch: int,
    fps: int = 30,
    crf: int = 16,
) -> Path:
    """Crop a full-screen or raw recording to exact 16:9 1920x1080 CFR with zero stretching."""
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(src_mp4),
            "-vf", f"crop={cw}:{ch}:{cx}:{cy},scale=1920:1080:flags=lanczos,fps={fps}",
            "-r", str(fps),
            "-c:v", "libx264", "-preset", "fast", "-crf", str(crf),
            "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            str(out_mp4),
        ],
        check=True,
    )
    return out_mp4


class CuaAppController:
    """Battle-tested window-scoped AX controller wrapping cua-driver 0.28+."""

    _SESSION_TOOLS = frozenset({
        "click", "right_click", "double_click", "drag", "scroll",
        "type_text", "press_key", "hotkey", "set_value", "move_cursor",
        "get_window_state", "verify_state", "zoom",
    })

    def __init__(
        self,
        app_name: str,
        cua_bin: str | None = None,
        session: str | None = None,
        default_delivery: str = "background",
    ):
        self.app_name = app_name
        self.cua_bin = cua_bin or shutil.which("cua-driver") or str(Path.home() / ".local" / "bin" / "cua-driver")
        self.pid: int = 0
        self.wid: int = 0
        self.bounds: dict[str, Any] = {}
        self.scale: float = 2.0
        self.session: str | None = session
        self.default_delivery: str = default_delivery
        self._session_started: bool = False
        self._trajectory_dir: Path | None = None

    def __enter__(self) -> "CuaAppController":
        if self.session and not self._session_started:
            self.begin_session(self.session)
        return self

    def __exit__(self, exc_type, exc, tb) -> None:
        if self._trajectory_dir is not None:
            try:
                self.stop_trajectory()
            except Exception:
                pass
        if self._session_started:
            try:
                self.finish_session()
            except Exception:
                pass

    def call(self, tool: str, args: dict[str, Any]) -> dict[str, Any]:
        payload = dict(args)
        if self.session and tool in self._SESSION_TOOLS and "session" not in payload:
            payload["session"] = self.session
        res = subprocess.run(
            [self.cua_bin, "call", tool, json.dumps(payload, ensure_ascii=False)],
            capture_output=True,
            text=True,
        )
        lines = [l for l in res.stdout.splitlines() if not l.startswith("Cua Driver sends")]
        clean = "\n".join(lines).strip()
        try:
            return json.loads(clean) if clean else {}
        except Exception:
            return {"raw": clean, "stderr": res.stderr.strip(), "returncode": res.returncode}

    # ------------------------------------------------------------------
    # Lifecycle session & physics smooth Agent Cursor (cua-driver 0.28+)
    # ------------------------------------------------------------------
    def begin_session(
        self,
        session: str | None = None,
        smooth_cursor: bool = True,
        glide_duration_ms: float = 340.0,
        spring: float = 0.85,
        arc_flow: float = 0.35,
        arc_size: float = 0.18,
        dwell_after_click_ms: float = 160.0,
        idle_hide_ms: float = 900.0,
    ) -> dict[str, Any]:
        """Start a cua-driver lifecycle session and optionally configure smooth presenter cursor."""
        self.session = session or self.session or f"capture-{int(time.time())}"
        res = self.call("start_session", {"session": self.session})
        self._session_started = True
        if smooth_cursor:
            self.configure_smooth_cursor(
                enabled=True,
                glide_duration_ms=glide_duration_ms,
                spring=spring,
                arc_flow=arc_flow,
                arc_size=arc_size,
                dwell_after_click_ms=dwell_after_click_ms,
                idle_hide_ms=idle_hide_ms,
            )
        return res

    def configure_smooth_cursor(
        self,
        enabled: bool = True,
        glide_duration_ms: float = 340.0,
        spring: float = 0.85,
        arc_flow: float = 0.35,
        arc_size: float = 0.18,
        dwell_after_click_ms: float = 160.0,
        idle_hide_ms: float = 900.0,
    ) -> dict[str, Any]:
        """Enable/disable session virtual cursor with smooth physics glide & auto-hide on idle."""
        if not self.session:
            self.begin_session(smooth_cursor=False)
        r_en = self.call("set_agent_cursor_enabled", {"session": self.session, "enabled": enabled})
        r_mo = {}
        if enabled:
            r_mo = self.call(
                "set_agent_cursor_motion",
                {
                    "session": self.session,
                    "glide_duration_ms": glide_duration_ms,
                    "spring": spring,
                    "arc_flow": arc_flow,
                    "arc_size": arc_size,
                    "dwell_after_click_ms": dwell_after_click_ms,
                    "idle_hide_ms": idle_hide_ms,
                },
            )
        return {"enabled": r_en, "motion": r_mo}

    def finish_session(self) -> dict[str, Any]:
        """End lifecycle session cleanly (runs cursor & recording cleanup hooks once)."""
        if not self.session:
            return {}
        res = self.call("end_session", {"session": self.session})
        self._session_started = False
        return res

    # ------------------------------------------------------------------
    # Window attach & deterministic verify_state (replaces blind sleeps)
    # ------------------------------------------------------------------
    def attach(
        self,
        app_path: str | None = None,
        x: int = 40,
        y: int = 40,
        w: int = 1280,
        h: int = 720,
        background: bool = False,
    ) -> dict[str, Any]:
        """Attach to app main window, set exact frame (default 1280x720 = 16:9), optionally in background."""
        if app_path:
            if background:
                self.call("launch_app", {"app_name": self.app_name})
            else:
                subprocess.run(["open", "-a", app_path], check=False)
            time.sleep(0.8)

        wins_res = self.call("list_windows", {"on_screen_only": not background})
        wins = wins_res if isinstance(wins_res, list) else wins_res.get("windows", [])
        matches = [
            win for win in wins
            if win.get("app_name") == self.app_name
            and (background or win.get("is_on_screen"))
            and win.get("bounds", {}).get("width", 0) > 300
        ]
        if not matches:
            raise RuntimeError(f"Main window for app '{self.app_name}' not found.")

        win = max(matches, key=lambda item: item["bounds"]["width"] * item["bounds"]["height"])
        self.pid, self.wid = int(win["pid"]), int(win["window_id"])

        self.call("set_window_frame", {"pid": self.pid, "window_id": self.wid, "x": x, "y": y, "width": w, "height": h})
        if not background:
            self.call("bring_to_front", {"pid": self.pid, "window_id": self.wid})
        self.wait_for_bounds(x=x, y=y, width=w, height=h, tolerance_px=12, timeout_ms=2500)

        wins2 = self.call("list_windows", {"on_screen_only": not background, "pid": self.pid})
        w2_list = [
            item for item in (wins2 if isinstance(wins2, list) else wins2.get("windows", []))
            if item.get("window_id") == self.wid
        ]
        self.bounds = w2_list[0]["bounds"] if w2_list else win["bounds"]
        return self.bounds

    def verify_state(
        self,
        expect: list[dict[str, Any]],
        timeout_ms: int = 5000,
        stable_samples: int = 2,
        include_screenshot: bool = False,
    ) -> dict[str, Any]:
        """Run cua-driver deterministic predicate wait against the attached window."""
        return self.call(
            "verify_state",
            {
                "pid": self.pid,
                "window_id": self.wid,
                "expect": expect,
                "timeout_ms": max(0, min(10000, int(timeout_ms))),
                "stable_samples": max(1, min(5, int(stable_samples))),
                "include_screenshot": include_screenshot,
            },
        )

    def wait_for_element(
        self,
        label_contains: str | None = None,
        role: str | None = None,
        enabled: bool | None = None,
        selected: bool | None = None,
        value_equals: str | None = None,
        timeout_ms: int = 5000,
        stable_samples: int = 2,
    ) -> dict[str, Any]:
        """Deterministically wait until a matching AX element exists and stabilizes."""
        selector: dict[str, Any] = {}
        if label_contains:
            selector["label_contains"] = label_contains
        if role:
            selector["role"] = role
        el_pred: dict[str, Any] = {"exists": True, "selector": selector}
        if enabled is not None:
            el_pred["enabled"] = enabled
        if selected is not None:
            el_pred["selected"] = selected
        if value_equals is not None:
            el_pred["value_equals"] = value_equals
        return self.verify_state([{"element": el_pred}], timeout_ms=timeout_ms, stable_samples=stable_samples)

    def wait_for_bounds(
        self,
        x: float,
        y: float,
        width: float,
        height: float,
        tolerance_px: float = 12.0,
        timeout_ms: int = 2500,
    ) -> dict[str, Any]:
        """Verify window bounds have settled before starting pixel capture."""
        return self.verify_state(
            [
                {
                    "window": {
                        "exists": True,
                        "bounds": {
                            "x": float(x),
                            "y": float(y),
                            "width": float(width),
                            "height": float(height),
                            "tolerance_px": float(tolerance_px),
                        },
                    }
                }
            ],
            timeout_ms=timeout_ms,
            stable_samples=1,
        )

    @staticmethod
    def is_verified(res: dict[str, Any]) -> bool:
        """Check whether a verify_state result reported satisfied."""
        status = str(res.get("status") or res.get("overall") or res.get("verdict") or "").lower()
        if status == "satisfied" or res.get("satisfied") is True or res.get("ok") is True:
            return True
        preds = res.get("predicates") or res.get("results") or []
        if isinstance(preds, list) and preds:
            return all(str(p.get("status") or "").lower() == "satisfied" for p in preds if isinstance(p, dict))
        return False

    # ------------------------------------------------------------------
    # AX inspection & background-first interaction ladder
    # ------------------------------------------------------------------
    def get_state(self, max_elements: int = 300, include_screenshot: bool = False) -> list[dict[str, Any]]:
        st = self.call(
            "get_window_state",
            {
                "pid": self.pid,
                "window_id": self.wid,
                "include_screenshot": include_screenshot,
                "max_elements": max_elements,
            },
        )
        self.scale = float(st.get("screenshot_scale") or self.scale or 2.0)
        return st.get("elements") or []

    def el_local_px(self, el: dict[str, Any]) -> tuple[float, float]:
        f = el["frame"]
        bx, by = float(self.bounds["x"]), float(self.bounds["y"])
        lx = (float(f["x"]) - bx) + float(f["w"]) / 2.0
        ly = (float(f["y"]) - by) + float(f["h"]) / 2.0
        return round(lx * self.scale, 1), round(ly * self.scale, 1)

    @staticmethod
    def find_el(
        elements: list[dict[str, Any]],
        keyword: str = "",
        roles: tuple[str, ...] = (),
        min_w: float = 2.0,
        min_h: float = 2.0,
    ) -> dict[str, Any] | None:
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

    def click_el(
        self,
        el: dict[str, Any],
        prefer_token: bool = True,
        delivery_mode: str | None = None,
        button: str = "left",
        debug_image_out: str | None = None,
    ) -> dict[str, Any]:
        """Click an element via AX token (background-safe) or window-local screenshot pixels."""
        mode = delivery_mode or self.default_delivery
        args: dict[str, Any] = {
            "pid": self.pid,
            "window_id": self.wid,
            "delivery_mode": mode,
            "button": button,
        }
        if prefer_token and el.get("element_token"):
            args["element_token"] = el["element_token"]
        else:
            px, py = self.el_local_px(el)
            args.update({"x": px, "y": py})
            if debug_image_out:
                args["debug_image_out"] = debug_image_out
        return self.call("click", args)

    def type_into_el(
        self,
        el: dict[str, Any],
        text: str,
        delivery_mode: str | None = None,
    ) -> dict[str, Any]:
        """Insert text via cua-driver `type_text` (defaults to background without stealing focus)."""
        mode = delivery_mode or self.default_delivery
        args: dict[str, Any] = {
            "pid": self.pid,
            "window_id": self.wid,
            "text": text,
            "delivery_mode": mode,
        }
        if el.get("element_token"):
            args["element_token"] = el["element_token"]
        else:
            ix, iy = self.el_local_px(el)
            args.update({"x": ix, "y": iy})
        return self.call("type_text", args)

    def paste_into_el(self, el: dict[str, Any], text: str, delivery_mode: str = "foreground") -> dict[str, Any]:
        """Reliable CJK/long-prompt paste via clipboard + Cmd+V (macOS requires foreground for Cmd+V)."""
        self.call("clipboard_write", {"text": text})
        ix, iy = self.el_local_px(el)
        return self.call(
            "hotkey",
            {
                "pid": self.pid,
                "window_id": self.wid,
                "x": ix,
                "y": iy,
                "keys": ["cmd", "v"],
                "delivery_mode": delivery_mode,
            },
        )

    def click_workbuddy_send(self, delivery_mode: str = "foreground") -> dict[str, Any]:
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
        res = self.click_el(el_send, prefer_token=True, delivery_mode=delivery_mode)
        time.sleep(0.3)
        els_after = self.get_state(150)
        if self.find_el(els_after, "发送", roles=("AXButton",), min_w=20, min_h=20):
            res = self.click_el(el_send, prefer_token=False, delivery_mode="foreground")
        return res

    # ------------------------------------------------------------------
    # Trajectory recording & auto-export of Remotion CircularLoupe coords
    # ------------------------------------------------------------------
    def start_trajectory(self, output_dir: Path | str, record_video: bool = False) -> dict[str, Any]:
        """Start cua-driver trajectory recording (saves click.png + action.json per step; optional native SCStream video)."""
        out = Path(output_dir).expanduser().resolve()
        out.mkdir(parents=True, exist_ok=True)
        self._trajectory_dir = out
        return self.call("start_recording", {"output_dir": str(out), "record_video": bool(record_video)})

    def stop_trajectory(self, export_loupe: bool = True) -> dict[str, Any]:
        """Stop trajectory recording and optionally export Remotion CircularLoupe normalized coords."""
        res = self.call("stop_recording", {})
        out_dir = self._trajectory_dir
        self._trajectory_dir = None
        if export_loupe and out_dir and out_dir.exists():
            coords = self.export_loupe_coords(out_dir)
            res["loupe_coords_path"] = str(out_dir / "loupe_coords.json")
            res["loupe_count"] = len(coords)
        return res

    def export_loupe_coords(self, trajectory_dir: Path | str) -> list[dict[str, Any]]:
        """Parse turn-*/action.json click points into 0..1 & 1920x1080 coordinates for Remotion CircularLoupe."""
        tdir = Path(trajectory_dir)
        _, _, cw, ch = self.retina_crop_16x9() if self.bounds else (0, 0, 2560, 1440)
        items: list[dict[str, Any]] = []
        for turn_dir in sorted(tdir.glob("turn-*")):
            act_file = turn_dir / "action.json"
            if not act_file.exists():
                continue
            try:
                act = json.loads(act_file.read_text(encoding="utf-8"))
            except Exception:
                continue
            pt = act.get("click_point") or act.get("point")
            if not isinstance(pt, dict):
                inp = act.get("input") or act.get("arguments") or {}
                if isinstance(inp, dict) and "x" in inp and "y" in inp:
                    pt = {"x": inp["x"], "y": inp["y"]}
            if not isinstance(pt, dict) or "x" not in pt or "y" not in pt:
                continue
            rx, ry = float(pt["x"]), float(pt["y"])
            fx = round(max(0.0, min(1.0, rx / float(cw))), 4)
            fy = round(max(0.0, min(1.0, ry / float(ch))), 4)
            items.append(
                {
                    "turn": turn_dir.name,
                    "tool": act.get("tool") or act.get("tool_name"),
                    "timestamp": act.get("timestamp"),
                    "window_px": {"x": round(rx, 1), "y": round(ry, 1)},
                    "norm_16x9": {"fx": fx, "fy": fy},
                    "remotion_1080p": {"x": int(round(fx * 1920)), "y": int(round(fy * 1080))},
                    "click_png": str(turn_dir / "click.png") if (turn_dir / "click.png").exists() else None,
                }
            )
        (tdir / "loupe_coords.json").write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
        return items

    # ------------------------------------------------------------------
    # Exact Retina & Zero-Stretch 16:9 crop geometry
    # ------------------------------------------------------------------
    def retina_crop(self) -> tuple[int, int, int, int]:
        cx = int(round(self.bounds["x"] * self.scale))
        cy = int(round(self.bounds["y"] * self.scale))
        cw = int(round(self.bounds["width"] * self.scale)) & ~1
        ch = int(round(self.bounds["height"] * self.scale)) & ~1
        return cx, cy, cw, ch

    def retina_crop_16x9(self) -> tuple[int, int, int, int]:
        """Enforce EXACT 16:9 (1.7778) Retina crop dimensions so 1920x1080 output has 0.00% stretch."""
        cx, cy, cw, ch = self.retina_crop()
        target_ch = int(round(cw * 9.0 / 16.0))
        if target_ch <= ch:
            ch = target_ch
        else:
            cw = int(round(ch * 16.0 / 9.0))
        cw &= ~1
        ch &= ~1
        return cx, cy, cw, ch


class ScreenRecorder:
    """Zero-stretch 16:9 1920x1080 30fps CFR screen recorder supporting `ffmpeg` or `cua_native` (macOS 15+ SCStream)."""

    def __init__(
        self,
        ctrl: CuaAppController,
        out_mp4: Path | str,
        fps: int = 30,
        crf: int = 16,
        backend: str = "ffmpeg",
        screen_index: str = "auto",
        trajectory_dir: Path | str | None = None,
    ):
        self.ctrl = ctrl
        self.out_mp4 = Path(out_mp4)
        self.fps = fps
        self.crf = crf
        self.backend = backend
        self.screen_index = detect_screen_index() if screen_index == "auto" else screen_index
        self.trajectory_dir = Path(trajectory_dir) if trajectory_dir else None
        self._ff_proc: subprocess.Popen | None = None
        self._raw_mp4: Path = self.out_mp4.with_suffix(".raw.mp4")

    def start(self) -> None:
        self.out_mp4.parent.mkdir(parents=True, exist_ok=True)
        cx, cy, cw, ch = self.ctrl.retina_crop_16x9()
        if self.backend == "cua_native":
            tdir = self.trajectory_dir or (self.out_mp4.parent / f"{self.out_mp4.stem}_traj")
            self.trajectory_dir = tdir
            self.ctrl.start_trajectory(tdir, record_video=True)
            return

        if self.trajectory_dir:
            self.ctrl.start_trajectory(self.trajectory_dir, record_video=False)

        self._ff_proc = subprocess.Popen(
            [
                "ffmpeg", "-y", "-v", "error",
                "-f", "avfoundation", "-framerate", str(self.fps), "-capture_cursor", "1",
                "-i", f"{self.screen_index}:none",
                "-vf", f"crop={cw}:{ch}:{cx}:{cy},scale=1920:1080:flags=lanczos,fps={self.fps}",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", str(self.crf),
                "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                str(self._raw_mp4),
            ],
            stdin=subprocess.PIPE,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

    def stop(self) -> Path:
        cx, cy, cw, ch = self.ctrl.retina_crop_16x9()
        if self.backend == "cua_native":
            res = self.ctrl.stop_trajectory(export_loupe=True)
            native_mp4 = Path(res.get("last_video_path") or (self.trajectory_dir / "recording.mp4"))
            if not native_mp4.exists():
                raise RuntimeError(f"cua_native recording did not produce {native_mp4}: {res}")
            crop_to_exact_16x9_cfr(native_mp4, self.out_mp4, cx, cy, cw, ch, fps=self.fps, crf=self.crf)
            return self.out_mp4

        if self._ff_proc is not None and self._ff_proc.poll() is None:
            try:
                assert self._ff_proc.stdin is not None
                self._ff_proc.stdin.write(b"q\n")
                self._ff_proc.stdin.flush()
            except Exception:
                self._ff_proc.send_signal(signal.SIGINT)
            try:
                self._ff_proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                self._ff_proc.kill()
                self._ff_proc.wait()

        if self.trajectory_dir:
            self.ctrl.stop_trajectory(export_loupe=True)

        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-i", str(self._raw_mp4),
                "-r", str(self.fps),
                "-c:v", "libx264", "-preset", "fast", "-crf", str(self.crf),
                "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                str(self.out_mp4),
            ],
            check=True,
        )
        self._raw_mp4.unlink(missing_ok=True)
        return self.out_mp4

    def __enter__(self) -> "ScreenRecorder":
        self.start()
        return self

    def __exit__(self, exc_type, exc, tb) -> None:
        self.stop()


def main():
    ap = argparse.ArgumentParser(
        description="Position/automate a macOS app via cua-driver 0.28+ AX and capture 0-stretch 16:9 2x Retina video"
    )
    ap.add_argument("--app", required=True, help="macOS app name as reported by cua-driver (e.g., WorkBuddy)")
    ap.add_argument("--app-path", default=None, help="Optional .app path to open first (e.g., /Applications/WorkBuddy.app)")
    ap.add_argument("--x", type=int, default=40)
    ap.add_argument("--y", type=int, default=40)
    ap.add_argument("--w", type=int, default=1280)
    ap.add_argument("--h", type=int, default=720)
    ap.add_argument("--scale", type=float, default=2.0, help="Display backing scale factor (default: 2.0 for Retina)")
    ap.add_argument("--screen-index", default="auto", help="FFmpeg avfoundation screen device index ('auto' detects Capture screen 0)")
    ap.add_argument("--backend", choices=("ffmpeg", "cua_native"), default="ffmpeg", help="Capture backend: ffmpeg avfoundation (default) or cua-driver native ScreenCaptureKit")
    ap.add_argument("--smooth-cursor", action="store_true", help="Enable cua-driver physics smooth session cursor with idle auto-hide")
    ap.add_argument("--trajectory-dir", type=Path, default=None, help="Optional directory for per-turn click.png/action.json & Remotion loupe_coords.json")
    ap.add_argument("--duration", type=float, default=15.0, help="Recording duration in seconds")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--prompt", default=None, help="Optional prompt text to paste into WorkBuddy input box and submit via AX Send button")
    ap.add_argument("--out", required=True, type=Path, help="Output 1920x1080 30fps CFR MP4 path")
    ap.add_argument("--cua-bin", default=None)
    args = ap.parse_args()

    ctrl = CuaAppController(args.app, cua_bin=args.cua_bin, default_delivery="background")
    ctrl.scale = args.scale
    with ctrl:
        if args.smooth_cursor:
            ctrl.begin_session(smooth_cursor=True)
        ctrl.attach(app_path=args.app_path, x=args.x, y=args.y, w=args.w, h=args.h, background=False)
        cx, cy, cw, ch = ctrl.retina_crop_16x9()
        print(
            f"Recording {args.app} (pid={ctrl.pid}, wid={ctrl.wid}, backend={args.backend}) "
            f"0-stretch crop={cw}x{ch}+{cx}+{cy} (ratio={cw/ch:.4f}) for {args.duration:.1f}s...",
            flush=True,
        )
        with ScreenRecorder(
            ctrl,
            args.out,
            fps=args.fps,
            backend=args.backend,
            screen_index=args.screen_index,
            trajectory_dir=args.trajectory_dir,
        ):
            t0 = time.time()
            time.sleep(0.5)
            if args.prompt:
                ctrl.wait_for_element(role="AXTextArea", timeout_ms=4000, stable_samples=1)
                els = ctrl.get_state(300)
                el_in = (
                    ctrl.find_el(els, "今天帮你做些什么", roles=("AXTextArea", "AXTextField"), min_w=200)
                    or ctrl.find_el(els, "", roles=("AXTextArea", "AXTextField"), min_w=200)
                )
                if not el_in:
                    raise RuntimeError("Input box not found in AX tree.")
                ctrl.paste_into_el(el_in, args.prompt, delivery_mode="foreground")
                time.sleep(0.4)
                ctrl.click_workbuddy_send(delivery_mode="foreground")
                print("  ✅ Pasted prompt and clicked AX Send button!", flush=True)
            remaining = max(0.5, args.duration - (time.time() - t0))
            time.sleep(remaining)

    print(
        f"✅ Saved 0-stretch 16:9 CFR capture: {args.out} "
        f"({args.out.stat().st_size / 1024 / 1024:.2f} MB, {probe_duration(args.out)}s)",
        flush=True,
    )


if __name__ == "__main__":
    main()
