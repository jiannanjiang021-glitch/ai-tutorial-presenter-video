#!/usr/bin/env python3
"""
One-command Video QA tool:
- Prints ffprobe resolution/fps/duration/bitrate/audio streams
- Runs ffmpeg volumedetect (mean_volume / max_volume)
- Generates an evenly sampled MxN JPEG contact sheet WITHOUT requiring libfreetype/drawtext.
"""
from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path


def main():
    ap = argparse.ArgumentParser(description="Probe video metadata, audio loudness, and generate QA contact sheet")
    ap.add_argument("--video", required=True, type=Path, help="Input MP4 video")
    ap.add_argument("--out", required=True, type=Path, help="Output QA JPEG sheet path")
    ap.add_argument("--cols", type=int, default=4, help="Grid columns (default: 4)")
    ap.add_argument("--rows", type=int, default=3, help="Grid rows (default: 3)")
    ap.add_argument("--tile-width", type=int, default=640, help="Each frame width in px (default: 640)")
    args = ap.parse_args()

    probe_raw = subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json",
            str(args.video),
        ],
        text=True,
    )
    info = json.loads(probe_raw)
    fmt = info.get("format", {})
    dur = float(fmt.get("duration", 0))
    size_mb = int(fmt.get("size", 0)) / (1024 * 1024)
    v_stream = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), {})
    a_stream = next((s for s in info.get("streams", []) if s.get("codec_type") == "audio"), {})

    fps_parts = str(v_stream.get("r_frame_rate", "30/1")).split("/")
    fps = float(fps_parts[0]) / float(fps_parts[1]) if len(fps_parts) == 2 and float(fps_parts[1]) else 30.0
    total_frames = max(1, int(dur * fps))

    print(f"File: {args.video} ({size_mb:.2f} MB)")
    print(f"Video: {v_stream.get('codec_name')} {v_stream.get('width')}x{v_stream.get('height')} @ {fps:.2f}fps, duration={dur:.3f}s (~{total_frames} frames)")
    if a_stream:
        print(f"Audio: {a_stream.get('codec_name')} {a_stream.get('sample_rate')}Hz ch={a_stream.get('channels')}")

    # Loudness check
    vol = subprocess.run(
        ["ffmpeg", "-i", str(args.video), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    for line in vol.stderr.splitlines():
        if "mean_volume" in line or "max_volume" in line:
            print(line.strip())

    # Evenly sample exact frame indices across 3% .. 97% of the video
    count = args.cols * args.rows
    indices = sorted(
        {
            min(total_frames - 1, max(0, int(total_frames * (0.025 + 0.95 * i / max(1, count - 1)))))
            for i in range(count)
        }
    )
    select_expr = "+".join(f"eq(n,{idx})" for idx in indices)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(args.video),
            "-vf", f"select='{select_expr}',scale={args.tile_width}:-1,tile={args.cols}x{args.rows}",
            "-vsync", "vfr", "-frames:v", "1", "-q:v", "2",
            str(args.out),
        ],
        check=True,
    )
    print(f"✅ QA sheet saved: {args.out} ({args.out.stat().st_size / 1024:.1f} KB, {len(indices)} frames)")


if __name__ == "__main__":
    main()
