#!/usr/bin/env python3
"""
Vidu Offline Avatar (vidu-s2 / POST /ent/s_avatar/offline) turnkey generator.
Uploads hero portrait + full audio via Vidu ssupload, submits act-aligned gesture timeline,
polls to completion, normalizes to exact 30fps CFR H.264 + 48kHz audio, and syncs to Remotion.

Auth: set VIDU_API_KEY env var (or store one or more keys, one per line, in ~/.config/vidu/api_key;
the script automatically falls back to the next key when the primary key runs low on credits).
"""
from __future__ import annotations

import argparse
import base64
import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path


def load_api_keys(cli_key: str | None) -> list[str]:
    if cli_key:
        return [cli_key.strip()]
    env_key = os.environ.get("VIDU_API_KEY", "").strip()
    if env_key:
        return [k.strip() for k in env_key.replace(",", "\n").splitlines() if k.strip() and not k.strip().startswith("#")]
    key_file = Path.home() / ".config" / "vidu" / "api_key"
    if key_file.exists():
        keys = [
            line.strip()
            for line in key_file.read_text(encoding="utf-8").splitlines()
            if line.strip() and not line.strip().startswith("#")
        ]
        if keys:
            return keys
    raise SystemExit("ERROR: Provide VIDU_API_KEY env var, --api-key, or ~/.config/vidu/api_key")


def probe_audio_seconds(audio_path: Path) -> float:
    try:
        res = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(audio_path)],
            capture_output=True,
            text=True,
            check=True,
        )
        return float(res.stdout.strip())
    except Exception:
        return 0.0


def extract_remaining_credits(credits_res: dict) -> int:
    for bucket in ("exclusive_remains", "remains", "general_remains"):
        items = credits_res.get(bucket) or []
        for item in items:
            if "credit_remain" in item:
                return int(item["credit_remain"])
    return -1


def select_api_key(base_url: str, keys: list[str], needed_credits: int) -> tuple[str, dict]:
    last_info: dict = {}
    for idx, key in enumerate(keys, 1):
        masked = f"{key[:12]}...{key[-4:]}" if len(key) > 20 else "***"
        c_code, c_res = api_json("GET", f"{base_url}/ent/v2/credits", key)
        remain = extract_remaining_credits(c_res) if c_code == 200 else -1
        print(f"[key #{idx} {masked}] HTTP {c_code}, credit_remain={remain} (need ~{needed_credits})", flush=True)
        last_info = c_res
        if c_code == 200 and (remain < 0 or remain >= needed_credits):
            return key, c_res
        print(f"[key #{idx} {masked}] insufficient credits or error, trying next key...", flush=True)
    raise SystemExit(f"ERROR: No Vidu API key has enough credits (need ~{needed_credits}). Last response: {last_info}")


def api_json(method: str, url: str, api_key: str, payload: dict | None = None, timeout: int = 120):
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Authorization": f"Token {api_key}", "Content-Type": "application/json"}
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            body = resp.read().decode("utf-8", errors="replace")
            return resp.status, json.loads(body) if body.strip() else {}
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        try:
            parsed = json.loads(body)
        except Exception:
            parsed = {"raw": body}
        return e.code, parsed


def ssupload_file(base_url: str, file_path: Path, api_key: str, content_type: str) -> str | None:
    for ver in ("v2", "v1"):
        code, res = api_json("POST", f"{base_url}/tools/{ver}/files/uploads", api_key, {"scene": "vidu"})
        print(f"[upload/{ver}] ticket HTTP {code}: {str(res)[:200]}", flush=True)
        if code == 200 and res.get("put_url") and res.get("id"):
            asset_id = res["id"]
            put_req = urllib.request.Request(
                res["put_url"],
                data=file_path.read_bytes(),
                headers={"Content-Type": content_type},
                method="PUT",
            )
            with urllib.request.urlopen(put_req, timeout=180) as put_resp:
                etag = put_resp.headers.get("ETag", "").strip('"')
                print(f"[upload/{ver}] PUT HTTP {put_resp.status}, ETag={etag}", flush=True)
            for finish_method in ("PUT", "POST"):
                f_code, f_res = api_json(
                    finish_method,
                    f"{base_url}/tools/{ver}/files/uploads/{asset_id}/finish",
                    api_key,
                    {"id": asset_id, "etag": etag},
                )
                print(f"[upload/{ver}] finish({finish_method}) HTTP {f_code}: {str(f_res)[:200]}", flush=True)
                if f_code == 200:
                    return f_res.get("uri") or f"ssupload:?id={asset_id}"
    return None


def prepare_mp3(audio_path: Path, tmp_dir: Path) -> Path:
    if audio_path.suffix.lower() == ".mp3":
        return audio_path
    mp3_path = tmp_dir / f"{audio_path.stem}.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(audio_path), "-ac", "1", "-ar", "44100", "-b:a", "128k", str(mp3_path)],
        check=True,
    )
    print(f"Prepared MP3: {mp3_path} ({mp3_path.stat().st_size / 1024:.1f} KB)", flush=True)
    return mp3_path


def main():
    ap = argparse.ArgumentParser(description="Generate full-length synced presenter via Vidu vidu-s2 Offline Avatar API")
    ap.add_argument("--image", required=True, type=Path, help="Locked hero portrait image (jpg/png)")
    ap.add_argument("--audio", required=True, type=Path, help="Full voiceover/master audio (wav/mp3)")
    ap.add_argument("--timeline", type=Path, default=None, help="JSON file with {'actions': [{'text': ..., 'time_range': [s, e]}]}")
    ap.add_argument("--out", required=True, type=Path, help="Output normalized 30fps MP4 path")
    ap.add_argument("--remotion-public", type=Path, default=None, help="Optional path to copy presenter_synced.mp4 into Remotion public/")
    ap.add_argument("--resolution", default="720p", help="Preferred resolution (default: 720p, auto-falls back to 540p)")
    ap.add_argument("--model", default="vidu-s2", help="Vidu avatar model (default: vidu-s2)")
    ap.add_argument("--base-url", default="https://api.vidu.cn", help="Vidu API host (default: https://api.vidu.cn)")
    ap.add_argument("--api-key", default=None, help="Optional API key (prefers VIDU_API_KEY env)")
    ap.add_argument("--poll-interval", type=int, default=5, help="Polling interval in seconds (default: 5)")
    args = ap.parse_args()

    api_keys = load_api_keys(args.api_key)
    base_url = args.base_url.rstrip("/")
    t0 = time.time()

    audio_secs = probe_audio_seconds(args.audio)
    needed_credits = max(10, math.ceil(audio_secs) + 10)
    api_key, c_before = select_api_key(base_url, api_keys, needed_credits)
    print(f"[credits before] {json.dumps(c_before, ensure_ascii=False)[:280]}", flush=True)

    timeline_str = None
    if args.timeline:
        tl_obj = json.loads(args.timeline.read_text(encoding="utf-8"))
        timeline_str = json.dumps(tl_obj, ensure_ascii=False)

    with tempfile.TemporaryDirectory(prefix="vidu_avatar_") as td:
        tmp_dir = Path(td)
        mp3_path = prepare_mp3(args.audio, tmp_dir)

        mime_img = "image/png" if args.image.suffix.lower() == ".png" else "image/jpeg"
        img_uri = ssupload_file(base_url, args.image, api_key, mime_img)
        aud_uri = ssupload_file(base_url, mp3_path, api_key, "audio/mpeg")

        if not img_uri:
            img_uri = f"data:{mime_img};base64," + base64.b64encode(args.image.read_bytes()).decode("ascii")
        if not aud_uri:
            aud_uri = "data:audio/mp3;base64," + base64.b64encode(mp3_path.read_bytes()).decode("ascii")

        candidates = [args.resolution] + [r for r in ("540p", None) if r != args.resolution]
        task_id = None
        for res_opt in candidates:
            payload = {
                "model": args.model,
                "image": img_uri,
                "audio": aud_uri,
                "watermark": False,
            }
            if timeline_str:
                payload["timeline"] = timeline_str
            if res_opt is not None:
                payload["resolution"] = res_opt
            print(f"\n>>> POST /ent/s_avatar/offline (model={args.model}, resolution={res_opt})...", flush=True)
            code, res = api_json("POST", f"{base_url}/ent/s_avatar/offline", api_key, payload, timeout=180)
            print(f"[create] HTTP {code}: {json.dumps(res, ensure_ascii=False)[:400]}", flush=True)
            if code == 200 and (res.get("task_id") or res.get("id")):
                task_id = res.get("task_id") or res.get("id")
                break

        if not task_id:
            raise SystemExit("FAILED to create Vidu offline_avatar task.")

        print(f"✅ Task created: task_id={task_id}", flush=True)
        video_url = None
        last_state = None
        while True:
            time.sleep(args.poll_interval)
            q_code, q_res = api_json("GET", f"{base_url}/ent/v2/tasks/{task_id}/creations", api_key, timeout=60)
            state = q_res.get("state") or q_res.get("status")
            elapsed = time.time() - t0
            if state != last_state or int(elapsed) % 20 < args.poll_interval:
                print(f"[{elapsed:6.1f}s] HTTP {q_code} state={state} credits={q_res.get('credits')} err={q_res.get('err_code')}", flush=True)
                last_state = state
            if state == "success":
                creations = q_res.get("creations") or []
                if creations and creations[0].get("url"):
                    video_url = creations[0]["url"]
                break
            if state in ("failed", "canceled", "cancelled", "error"):
                raise SystemExit(f"❌ Task failed: {json.dumps(q_res, ensure_ascii=False)}")

        if not video_url:
            raise SystemExit("❌ Missing video URL in success response.")

        raw_mp4 = tmp_dir / "vidu_raw.mp4"
        print(">>> Downloading Vidu output...", flush=True)
        with urllib.request.urlopen(video_url, timeout=300) as resp, open(raw_mp4, "wb") as f:
            shutil.copyfileobj(resp, f)
        print(f"Downloaded raw video ({raw_mp4.stat().st_size / 1024 / 1024:.2f} MB)", flush=True)

        args.out.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-i", str(raw_mp4),
                "-i", str(args.audio),
                "-map", "0:v:0", "-map", "1:a:0",
                "-r", "30", "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                "-shortest", "-movflags", "+faststart",
                str(args.out),
            ],
            check=True,
        )
        print(f"✅ Saved normalized 30fps MP4: {args.out} ({args.out.stat().st_size / 1024 / 1024:.2f} MB)", flush=True)

        if args.remotion_public:
            args.remotion_public.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(args.out, args.remotion_public)
            print(f"✅ Synced to Remotion public: {args.remotion_public}", flush=True)

    c_code2, c_after = api_json("GET", f"{base_url}/ent/v2/credits", api_key)
    print(f"[credits after] HTTP {c_code2}: {json.dumps(c_after, ensure_ascii=False)[:280]}", flush=True)
    print(f"🎉 Done in {time.time() - t0:.1f}s!", flush=True)


if __name__ == "__main__":
    main()
