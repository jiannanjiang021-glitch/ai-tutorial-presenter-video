#!/usr/bin/env python3
"""
Turnkey Dual-Mood Zero-Shot Voice Clone & Broadcast Audio Mixer (Apple Silicon MLX Qwen3-TTS):
- Incremental per-line SHA1 caching (only regenerates changed lines!)
- Chinese polyphone pronunciation dictionary (display subtitles stay untouched!)
- English-word-safe caption splitter (never splits ASCII words mid-token!)
- Dual-mood pacing & EQ (hook: 1.08x punchy; calm: 0.955x warm teacher)
- Procedural dual-mood BGM (124 BPM energetic hook -> 92 BPM warm Rhodes lo-fi) + SFX + sidechain ducking
- Outputs master_audio.wav, voiceover.wav, and exact millisecond timeline.json
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import shutil
import subprocess
import wave
from pathlib import Path
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    import numpy as np

SR = 48000

DEFAULT_PRONUNCIATION_MAP: list[tuple[str, str]] = [
    ("交差", "交钗"),
    ("出差", "出钗"),
    ("差事", "钗事"),
    ("重做", "虫做"),
    ("重来", "虫来"),
    ("重启", "虫启"),
    ("一行代码", "一航代码"),
    ("长按", "常按"),
]


def to_tts_text(display_text: str, pron_map: list[tuple[str, str]]) -> str:
    spoken = display_text
    for src, dst in pron_map:
        spoken = spoken.replace(src, dst)
    # Remove spaces between CJK and ASCII tokens so Qwen3-TTS never inserts awkward pauses mid-phrase
    spoken = re.sub(r"([\u4e00-\u9fff])\s+([A-Za-z0-9])", r"\1\2", spoken)
    spoken = re.sub(r"([A-Za-z0-9])\s+([\u4e00-\u9fff])", r"\1\2", spoken)
    return spoken


def run_cmd(cmd: list[str]):
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{res.stderr}")
    return res


def split_caption_chunks(text: str, max_len: int = 19) -> list[str]:
    raw_parts = [p.strip() for p in re.split(r"[，。！？、；：,!?]+", text) if p.strip()]
    chunks: list[str] = []
    for part in raw_parts:
        if len(part) <= max_len:
            chunks.append(part)
        else:
            mid = len(part) // 2
            while 0 < mid < len(part) and part[mid - 1].isascii() and part[mid - 1].isalnum() and part[mid].isascii() and part[mid].isalnum():
                mid -= 1
            if mid <= 2:
                mid = len(part) // 2
                while mid < len(part) and part[mid].isascii() and part[mid].isalnum():
                    mid += 1
            left, right = part[:mid].strip(), part[mid:].strip()
            if left:
                chunks.append(left)
            if right:
                chunks.append(right)
    return chunks or [text]


def write_wav_mono(path: Path, mono_f32: np.ndarray, sr: int):
    pcm = (np.clip(mono_f32, -0.98, 0.98) * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def write_wav_stereo(path: Path, stereo_f32: np.ndarray, sr: int = SR):
    pcm = (np.clip(stereo_f32, -0.98, 0.98) * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def read_wav_mono(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def polish_voice(raw_wav: Path, clean_wav: Path, mood: str, tempo: float | None = None):
    if mood == "hook":
        t_val = tempo if tempo is not None else 1.02
        af = (
            "silenceremove=start_periods=1:start_threshold=-44dB:start_silence=0.05,"
            "areverse,silenceremove=start_periods=1:start_threshold=-44dB:start_silence=0.06,areverse,"
            f"atempo={t_val:.3f},highpass=f=90,"
            "equalizer=f=260:t=q:w=1.1:g=1.4,"
            "equalizer=f=3400:t=q:w=1.2:g=2.6,"
            "equalizer=f=7800:t=q:w=1.0:g=1.2,"
            "acompressor=threshold=-17dB:ratio=3.0:attack=8:release=90:makeup=2.2,"
            f"aresample={SR}"
        )
    else:
        t_val = tempo if tempo is not None else 0.94
        af = (
            "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,"
            "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.07,areverse,"
            f"atempo={t_val:.3f},highpass=f=75,"
            "equalizer=f=200:t=q:w=1.0:g=2.2,"
            "equalizer=f=3000:t=q:w=1.3:g=0.8,"
            "equalizer=f=6500:t=q:w=1.0:g=-1.2,"
            "acompressor=threshold=-20dB:ratio=2.2:attack=16:release=140:makeup=1.8,"
            f"aresample={SR}"
        )
    run_cmd(["ffmpeg", "-y", "-v", "error", "-i", str(raw_wav), "-af", af, "-ac", "1", "-ar", str(SR), str(clean_wav)])


def bandpass(sig: np.ndarray, lo: float, hi: float, order: int = 3) -> np.ndarray:
    sos = butter(order, [lo / (SR * 0.5), hi / (SR * 0.5)], btype="band", output="sos")
    return sosfilt(sos, sig).astype(np.float32)


def lowpass(sig: np.ndarray, cutoff: float, order: int = 3) -> np.ndarray:
    sos = butter(order, cutoff / (SR * 0.5), btype="low", output="sos")
    return sosfilt(sos, sig).astype(np.float32)


def synthesize_dual_bgm(total_dur: float, hook_end: float) -> np.ndarray:
    n = int(math.ceil(total_dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(404)
    out_l = np.zeros(n, dtype=np.float32)
    out_r = np.zeros(n, dtype=np.float32)

    hn = min(n, int((hook_end + 0.8) * SR))
    if hn > 0:
        th = t[:hn]
        beat1 = 60.0 / 124.0
        b_idx = (th / beat1).astype(np.int32)
        bp = (th % beat1) / beat1
        bar = (b_idx // 4) % 4
        kick = np.sin(2 * np.pi * (48.0 + 110.0 * np.exp(-bp * 34.0)) * bp * beat1) * np.exp(-bp * 15.0) * 0.24
        clap = bandpass(rng.standard_normal(hn).astype(np.float32), 900, 4800) * np.exp(-bp * 22.0) * ((b_idx % 2) == 1).astype(np.float32) * 0.13
        chords1 = [
            [220.0, 261.63, 329.63, 392.0],
            [174.61, 220.0, 261.63, 329.63],
            [196.0, 261.63, 329.63, 392.0],
            [196.0, 246.94, 293.66, 329.63],
        ]
        pump = 0.3 + 0.7 * (1.0 - np.exp(-bp * 7.5))
        p1l, p1r = np.zeros(hn, dtype=np.float32), np.zeros(hn, dtype=np.float32)
        for ci, fs in enumerate(chords1):
            m = (bar == ci).astype(np.float32)
            for fi, f in enumerate(fs):
                s = (np.sin(2 * np.pi * f * th) + 0.4 * np.sin(4 * np.pi * f * th)) * 0.02
                p1l += m * s * (0.8 if fi % 2 == 0 else 1.2)
                p1r += m * s * (1.2 if fi % 2 == 0 else 0.8)
        p1l = lowpass(p1l, 1500.0) * pump
        p1r = lowpass(p1r, 1500.0) * pump
        env1 = np.ones(hn, dtype=np.float32)
        fo1 = min(hn, int(0.8 * SR))
        env1[-fo1:] = np.linspace(1.0, 0.0, fo1, dtype=np.float32)
        out_l[:hn] += (kick + clap * 0.9 + p1l) * env1
        out_r[:hn] += (kick + clap * 1.1 + p1r) * env1

    s2 = max(0, int((hook_end - 0.3) * SR))
    n2 = n - s2
    if n2 > 0:
        tc = np.arange(n2, dtype=np.float32) / SR
        beat2 = 60.0 / 92.0
        b2_idx = (tc / beat2).astype(np.int32)
        b2p = (tc % beat2) / beat2
        bar2 = (b2_idx // 4) % 4
        bar2p = (tc % (beat2 * 4)) / (beat2 * 4)
        chords2 = [
            [130.81, 196.00, 246.94, 293.66, 329.63],
            [110.00, 164.81, 196.00, 246.94, 261.63],
            [174.61, 220.00, 261.63, 329.63, 392.00],
            [196.00, 246.94, 293.66, 329.63, 349.23],
        ]
        rhodes_env = np.minimum(1.0, bar2p * 14.0) * np.exp(-bar2p * 1.45)
        rl, rr = np.zeros(n2, dtype=np.float32), np.zeros(n2, dtype=np.float32)
        for ci, fs in enumerate(chords2):
            m = (bar2 == ci).astype(np.float32)
            for fi, f in enumerate(fs):
                tone = (np.sin(2 * np.pi * f * tc) + 0.18 * np.sin(4 * np.pi * f * tc) * np.exp(-bar2p * 4.0)) * 0.028
                rl += m * tone * (0.85 if fi % 2 == 0 else 1.15)
                rr += m * tone * (1.15 if fi % 2 == 0 else 0.85)
        rl, rr = lowpass(rl * rhodes_env, 1200.0), lowpass(rr * rhodes_env, 1200.0)
        soft_k = np.sin(2 * np.pi * 62.0 * b2p * beat2) * np.exp(-b2p * 18.0) * ((b2_idx % 2) == 0).astype(np.float32) * 0.09
        env2 = np.ones(n2, dtype=np.float32)
        fi2, fo2 = min(n2, int(0.8 * SR)), min(n2, int(1.6 * SR))
        env2[:fi2] = np.linspace(0.0, 1.0, fi2, dtype=np.float32)
        env2[-fo2:] *= np.linspace(1.0, 0.0, fo2, dtype=np.float32)
        out_l[s2:] += (rl + soft_k) * env2
        out_r[s2:] += (rr + soft_k) * env2

    return np.stack([out_l, out_r], axis=1)


def add_sfx(buf: np.ndarray, kind: str, at_sec: float):
    n_total = buf.shape[0]
    start = int(at_sec * SR)
    if start >= n_total:
        return
    rng = np.random.default_rng(int(at_sec * 1000) + len(kind) * 23)
    if kind == "paper_whoosh":
        dur = 0.45
        m = min(int(dur * SR), n_total - start)
        t = np.arange(m, dtype=np.float32) / SR
        sig = bandpass(rng.standard_normal(m).astype(np.float32), 700, 4600) * (np.sin(np.pi * t / dur) ** 1.3) * 0.28
    elif kind == "boom_hit":
        dur = 0.72
        m = min(int(dur * SR), n_total - start)
        t = np.arange(m, dtype=np.float32) / SR
        sub = np.sin(2 * np.pi * (110.0 * np.exp(-t * 4.2) + 34.0) * t) * np.exp(-t * 3.5) * 0.40
        punch = bandpass(rng.standard_normal(m).astype(np.float32), 220, 2400) * np.exp(-t * 26.0) * 0.22
        sig = sub + punch
    elif kind == "ding_pop":
        dur = 0.28
        m = min(int(dur * SR), n_total - start)
        t = np.arange(m, dtype=np.float32) / SR
        sig = (np.sin(2 * np.pi * 1046.5 * t) * 0.16 + np.sin(2 * np.pi * 1567.98 * t) * 0.08) * np.exp(-t * 15.0)
    else:
        dur = 0.42
        m = min(int(dur * SR), n_total - start)
        t = np.arange(m, dtype=np.float32) / SR
        sig = (np.sin(2 * np.pi * 659.25 * t) * 0.10 + np.sin(2 * np.pi * 987.77 * t) * 0.07) * np.exp(-t * 9.5)
    buf[start:start + m, 0] += sig
    buf[start:start + m, 1] += sig


def main():
    ap = argparse.ArgumentParser(description="Build dual-mood voiceover, BGM/SFX master WAV, and millisecond timeline.json")
    ap.add_argument("--storyboard", required=True, type=Path, help="Input storyboard.json path")
    ap.add_argument("--out-dir", required=True, type=Path, help="Build output directory")
    ap.add_argument("--remotion-dir", type=Path, default=None, help="Optional Remotion project root to sync public/master_audio.wav & src/timeline.json")
    ap.add_argument("--pronunciation-json", type=Path, default=None, help="Optional extra JSON dict of polyphone overrides")
    ap.add_argument("--max-caption-chars", type=int, default=19, help="Max Chinese chars per subtitle chunk (default: 19)")
    ap.add_argument(
        "--bgm",
        type=str,
        default="default",
        help="BGM wav/mp3 path, 'default' (uses skill assets/default_bgm_48k.wav if present), or 'synth' (legacy dual synth)",
    )
    ap.add_argument("--bgm-gain", type=float, default=0.58, help="BGM base gain before sidechain ducking (default: 0.58)")
    ap.add_argument(
        "--pause-after",
        action="append",
        default=[],
        help="Insert dramatic silence + BGM dip after an act id, format: <act_id>:<seconds> (repeatable)",
    )
    ap.add_argument("--outro-tail", type=float, default=2.2, help="Clean BGM fade-out tail seconds for CircleFollowOutro (default: 2.2)")
    args = ap.parse_args()

    global np, butter, sosfilt
    import numpy as np
    from scipy.signal import butter, sosfilt

    sb_root = args.storyboard.parent
    sb = json.loads(args.storyboard.read_text(encoding="utf-8"))
    vc = sb["voice_clone"]
    ref_audio = str((sb_root / vc["ref_audio"]).resolve())
    ref_text = vc["ref_text"]

    pron_map = list(DEFAULT_PRONUNCIATION_MAP)
    if args.pronunciation_json:
        extra = json.loads(args.pronunciation_json.read_text(encoding="utf-8"))
        pron_map.extend(extra.items())

    clips_dir = args.out_dir / "voice_clips"
    args.out_dir.mkdir(parents=True, exist_ok=True)
    clips_dir.mkdir(parents=True, exist_ok=True)

    model = None
    model_sr = 24000
    line_records = []

    for a_idx, act in enumerate(sb["acts"]):
        mood = act.get("mood", "calm")
        for l_idx, text in enumerate(act["lines"]):
            spoken_text = to_tts_text(text, pron_map)
            stem = f"{a_idx:02d}_{l_idx:02d}_{act['id']}"
            raw_wav = clips_dir / f"{stem}_raw.wav"
            clean_wav = clips_dir / f"{stem}.wav"
            sig_file = clips_dir / f"{stem}.sig"
            sig_tempo = vc.get("hook_tempo", 1.02) if mood == "hook" else vc.get("calm_tempo", 0.94)
            sig = hashlib.sha1(f"{mood}|{sig_tempo:.3f}|{spoken_text}|{vc['model']}".encode("utf-8")).hexdigest()[:12]

            if clean_wav.exists() and sig_file.exists() and sig_file.read_text(encoding="utf-8").strip() == sig:
                print(f"  [CACHED {mood.upper()} {a_idx+1}/{len(sb['acts'])} L{l_idx+1}] {text}")
            else:
                if model is None:
                    import mlx.core as mx
                    from mlx_audio.tts.utils import load_model
                    print(f"Loading zero-shot voice clone model: {vc['model']} ...")
                    model = load_model(vc["model"])
                    model_sr = getattr(model, "sample_rate", 24000)
                else:
                    import mlx.core as mx
                print(f"  [GEN {mood.upper()} {a_idx+1}/{len(sb['acts'])} L{l_idx+1}] {text} -> TTS: {spoken_text}")
                mx.random.seed(1203 + a_idx * 17 + l_idx)
                chunks = [
                    np.array(res.audio, dtype=np.float32).flatten()
                    for res in model.generate(
                        text=spoken_text,
                        ref_audio=ref_audio,
                        ref_text=ref_text,
                        lang_code=vc.get("lang_code", "zh"),
                        temperature=0.66 if mood == "hook" else 0.52,
                    )
                ]
                full = np.concatenate(chunks) if chunks else np.zeros(int(model_sr * 0.5), dtype=np.float32)
                write_wav_mono(raw_wav, full, sr=model_sr)
                polish_voice(raw_wav, clean_wav, mood=mood, tempo=sig_tempo)
                sig_file.write_text(sig, encoding="utf-8")
            line_records.append((a_idx, l_idx, text, clean_wav))

    cursor = 0.25
    act_timelines, all_captions, voice_segments = [], [], []
    rec_map = {(a, l): w for a, l, _, w in line_records}
    hook_end = 0.0

    pause_map = {}
    for spec in args.pause_after or []:
        if ":" in spec:
            aid, sec_s = spec.split(":", 1)
            pause_map[aid.strip()] = float(sec_s)

    dip_windows = []
    for a_idx, act in enumerate(sb["acts"]):
        mood = act.get("mood", "calm")
        line_gap = float(vc.get("hook_line_gap", 0.22)) if mood == "hook" else float(vc.get("calm_line_gap", 0.34))
        act_gap = float(vc.get("hook_act_gap", 0.38)) if mood == "hook" else float(vc.get("calm_act_gap", 0.52))
        a_start = 0.0 if a_idx == 0 else cursor
        if a_idx == 0:
            cursor = 0.25
        a_lines = []
        for l_idx, text in enumerate(act["lines"]):
            samples = read_wav_mono(rec_map[(a_idx, l_idx)])
            dur = len(samples) / SR
            l_start, l_end = cursor, cursor + dur
            voice_segments.append((l_start, samples))

            chunks = split_caption_chunks(text, max_len=args.max_caption_chars)
            total_chars = sum(max(1, len(c)) for c in chunks)
            c_cur = l_start
            for c_i, chunk in enumerate(chunks):
                frac = max(1, len(chunk)) / total_chars
                c_end = l_end if c_i == len(chunks) - 1 else (c_cur + dur * frac)
                all_captions.append({
                    "act_id": act["id"],
                    "mood": mood,
                    "start": round(c_cur, 3),
                    "end": round(c_end, 3),
                    "text": chunk,
                })
                c_cur = c_end

            a_lines.append({"index": l_idx, "text": text, "start": round(l_start, 3), "end": round(l_end, 3)})
            cursor = l_end + (line_gap if l_idx < len(act["lines"]) - 1 else 0.0)

        extra_pause = pause_map.get(act["id"], 0.0)
        tail_gap = act_gap if a_idx < len(sb["acts"]) - 1 else float(args.outro_tail)
        a_end = cursor + tail_gap + extra_pause
        if extra_pause > 0:
            dip_windows.append((max(0.0, a_start - 0.05), a_end))
        if mood == "hook":
            hook_end = a_end
        act_timelines.append({
            **act,
            "start": round(a_start, 3),
            "end": round(a_end, 3),
            "duration": round(a_end - a_start, 3),
            "timed_lines": a_lines,
        })
        cursor = a_end

    total_duration = round(cursor, 3)
    print(f"Total: {total_duration:.2f}s (Hook 0..{hook_end:.2f}s -> Calm {hook_end:.2f}..{total_duration:.2f}s)")

    n_total = int(math.ceil(total_duration * SR))
    vo_mono = np.zeros(n_total, dtype=np.float32)
    for start_sec, samples in voice_segments:
        idx = int(round(start_sec * SR))
        end_idx = min(n_total, idx + len(samples))
        vo_mono[idx:end_idx] += samples[:end_idx - idx]

    vo_path = args.out_dir / "voiceover.wav"
    bgm_path = args.out_dir / "bgm.wav"
    sfx_path = args.out_dir / "sfx.wav"
    master_path = args.out_dir / "master_audio.wav"

    write_wav_stereo(vo_path, np.stack([vo_mono, vo_mono], axis=1))

    # Resolve BGM source: real external WAV/MP3 (default: skill assets/default_bgm_48k.wav) or legacy synth
    default_bgm_file = Path(__file__).resolve().parent.parent / "assets" / "default_bgm_48k.wav"
    bgm_src = None
    if args.bgm == "default" and default_bgm_file.exists():
        bgm_src = default_bgm_file
    elif args.bgm not in ("default", "synth"):
        cand = Path(args.bgm).expanduser()
        if cand.exists():
            bgm_src = cand

    if bgm_src is not None:
        tmp_bgm = args.out_dir / "_bgm_norm_48k.wav"
        run_cmd(["ffmpeg", "-y", "-v", "error", "-i", str(bgm_src), "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(tmp_bgm)])
        with wave.open(str(tmp_bgm), "rb") as wf:
            raw_b = wf.readframes(wf.getnframes())
        bgm_arr = np.frombuffer(raw_b, dtype=np.int16).astype(np.float32).reshape(-1, 2) / 32768.0
        reps = int(math.ceil(n_total / max(1, len(bgm_arr))))
        bgm_stereo = np.tile(bgm_arr, (reps, 1))[:n_total].copy()
        print(f"🎵 Using external BGM: {bgm_src}")
    else:
        bgm_stereo = synthesize_dual_bgm(total_duration, hook_end)
        print("🎵 Using built-in synthesized BGM")

    # Apply dramatic BGM dips (for rhetorical pauses) + smooth intro/outro fades
    env = np.ones(n_total, dtype=np.float32)
    for ds, de in dip_windows:
        s_i = int(round(ds * SR))
        e_i = min(n_total, int(round(de * SR)))
        fl = int(0.05 * SR)
        if e_i > s_i + 2 * fl:
            env[s_i : s_i + fl] = np.linspace(1.0, 0.06, fl)
            env[s_i + fl : e_i - fl] = 0.06
            env[e_i - fl : e_i] = np.linspace(0.06, 1.0, fl)
    intro_n = min(n_total, int(0.15 * SR))
    env[:intro_n] *= np.linspace(0.25, 1.0, intro_n)
    outro_n = min(n_total, int(min(3.0, max(1.2, args.outro_tail + 0.6)) * SR))
    env[-outro_n:] *= np.linspace(1.0, 0.0, outro_n)
    write_wav_stereo(bgm_path, bgm_stereo * env[:, None])

    sfx = np.zeros((n_total, 2), dtype=np.float32)
    for at in act_timelines:
        if at.get("sfx"):
            add_sfx(sfx, at["sfx"], at["start"])
    write_wav_stereo(sfx_path, sfx)

    run_cmd([
        "ffmpeg", "-y", "-v", "error",
        "-i", str(vo_path), "-i", str(bgm_path), "-i", str(sfx_path),
        "-filter_complex",
        (
            "[0:a]asplit=2[vo_main][vo_sc];"
            f"[1:a]volume={args.bgm_gain:.3f}[bgm_lvl];"
            "[bgm_lvl][vo_sc]sidechaincompress=threshold=0.02:ratio=6:attack=12:release=240:makeup=1[bgm_ducked];"
            "[vo_main]volume=1.22[vo_boost];"
            "[2:a]volume=0.88[sfx_lvl];"
            "[vo_boost][bgm_ducked][sfx_lvl]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.95[out]"
        ),
        "-map", "[out]", "-ar", str(SR), "-ac", "2", str(master_path),
    ])

    tl = {
        "meta": sb["meta"],
        "total_duration": total_duration,
        "hook_end": round(hook_end, 3),
        "acts": act_timelines,
        "captions": all_captions,
    }
    tl_path = args.out_dir / "timeline.json"
    tl_path.write_text(json.dumps(tl, ensure_ascii=False, indent=2), encoding="utf-8")

    if args.remotion_dir:
        pub = args.remotion_dir / "public"
        src = args.remotion_dir / "src"
        pub.mkdir(parents=True, exist_ok=True)
        src.mkdir(parents=True, exist_ok=True)
        shutil.copy2(master_path, pub / "master_audio.wav")
        shutil.copy2(tl_path, src / "timeline.json")
        print(f"✅ Synced into Remotion: {pub / 'master_audio.wav'} & {src / 'timeline.json'}")
    print(f"✅ Built master audio & timeline in {args.out_dir}")


if __name__ == "__main__":
    main()
