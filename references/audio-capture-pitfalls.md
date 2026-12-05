# Audio, Screen Capture & QA Pitfalls

## 1. Zero-Shot Voice Clone (MLX Qwen3-TTS) Pitfalls
- **Demucs Vocal Isolation Before Cloning (CRITICAL for screen recordings!)**: Never feed a raw Douyin/Bilibili screen recording directly into Qwen3-TTS — background piano/music or short sound effects get cloned as fuzzy static noise into EVERY generated sentence! Always run Meta Demucs first:
  ```bash
  uv run --with demucs --with soundfile --with torch --with torchaudio \
    python3 -m demucs --two-stems=vocals -n htdemucs raw_clip.wav -o ./demucs_out
  ```
  Then surgically splice `5–8s` of pure single-speaker dry vocals (cutting out any short SFX or second speaker) and verify the `ref_text` matches word-for-word.
- **CJK–ASCII Space Stripping**: Remove spaces between Chinese characters and ASCII/English tokens in TTS input (`"学 AI 要"` → `"学AI要"`, built into `to_tts_text()`) so Qwen3-TTS doesn't insert unnatural mid-phrase pauses, while keeping display subtitles neatly spaced.
- **Chinese Polyphones (多音字)**: Never alter display subtitles to fix pronunciation! Keep display text accurate and apply homophone overrides ONLY to the TTS input string (`TTS_PRONUNCIATION_MAP` in `scripts/build_audio_tts.py`):
  - `交差 → 交钗` (`chāi`), `出差 → 出钗`, `差事 → 钗事`
  - `重做 → 虫做` (`chóng`), `重来 → 虫来`, `重启 → 虫启`
  - `一行代码 → 一航代码` (`háng`), `长按 → 常按` (`cháng`)
- **Incremental Per-Line Cache**: Store a SHA1 signature (`mood|spoken_text|model`) per line (`*.sig`) so fixing one polyphone regenerates only that 1 line in 2 seconds instead of the entire 90–145s voiceover.
- **English-Word-Safe Caption Splitting**: When wrapping long Chinese/English sentences (`max_len=19`), never split mid-ASCII token (e.g., never produce `"WorkBu"` / `"ddy"`). Always walk the split index outside contiguous alphanumeric ASCII runs.
- **Dual-Mood Pacing & Outro SFX Hygiene**:
  - `hook`: `atempo=1.08`, tight `0.07s` line gap, energetic 124 BPM bed.
  - `calm`: `atempo=0.955`, natural `0.26s` breathing pause, warm 92 BPM lo-fi Rhodes bed.
  - Sidechain compress BGM against voiceover (`threshold=0.02:ratio=7:attack=12:release=240`) + `alimiter=limit=0.95` → clean `-17 dB` to `-12 dB` broadcast loudness with zero clipping.
  - Keep `CircleFollowOutro` **silent by default (`playSound = false`)** — synthetic sine-bell dings sound artificial over a warm cloned voice; only attach an outro sound if the user supplies a real recorded UI SFX.

---

## 2. macOS Real App Capture (`cua-driver` + `ffmpeg avfoundation`)
- **Why not ScreenCaptureKit / `screencapture -v`**: Can trigger macOS system recording permission popups mid-capture. Using `cua-driver` (`list_windows`, `set_window_frame`, `bring_to_front`) for exact AX layout + system `ffmpeg -f avfoundation` for pixel capture produces **zero popups**.
- **Retina 2x Exact Crop**: Multiply logical AX window bounds `(x, y, w, h)` by backing scale `2.0`, round width/height to even integers (`& ~1` for `yuv420p`), and force CFR (`fps=30 -pix_fmt yuv420p`) so Remotion `<OffthreadVideo>` never stutters or drifts.
- **Speed-Ramping Waits**: When capturing real AI tool execution (e.g., 25s LLM generation), speed-ramp or jump-cut dead waiting frames into a snappy 15–18s clip before importing into `remotion-course/public/`.
- **Privacy Masking**: Always cover local macOS usernames, email addresses, or private workspace paths visible in app sidebars using a clean editorial mask inside Remotion.

---

## 3. Reference Video & Visual QA Pitfalls
- **1fps Opening Rule**: Never rely solely on a 16-frame whole-video sheet when imitating a reference video — fast intro cuts (`0:00–0:24`) get skipped between samples! Always extract `fps=1` for the first 24 seconds (`tile=6x4`).
- **FFmpeg Without `drawtext`**: Homebrew / minimal macOS ffmpeg builds often omit `libfreetype` (`No such filter: 'drawtext'`). Use `scripts/qa_contact_sheet.py`, which samples exact frame indices (`select='eq(n,...)'`) cleanly with zero font dependencies.
- **5-Second Pre-Render Still Gate**: Always render 2–3 key Remotion stills (`remotion still ... --frame=65`) and visually inspect them BEFORE launching a 4–5 minute full 1080p render.
