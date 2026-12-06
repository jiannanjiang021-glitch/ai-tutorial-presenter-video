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
- **Reference Voice Native Speed & Per-Persona Tempo (EP.03 Post-Mortem!)**:
  - Zero-shot Qwen3-TTS clones the **exact speaking speed** of `ref_audio`! If a fast Douyin-style reference voice already speaks at `>5.2 chars/sec`, layering `atempo=1.08` + `0.07s` gaps makes it sound rushed (`6–7 chars/sec`) with garbled phrasing.
  - Configure `hook_tempo`, `calm_tempo`, `hook_line_gap`, `calm_line_gap` inside `storyboard.json`'s `voice_clone` block (defaults in `build_audio_tts.py`: `1.02 / 0.94`, gaps `0.22s / 0.34s`, soft `-44dB` silence trim).
  - **Anti-Double-Slowing Guardrail (EP.04 v2 Benchmark!)**: Never aggressively pre-slow `ref_audio` (e.g. `0.84×`) AND ALSO stack `calm_tempo: 0.91` + long `0.35s` gaps — cumulative `~0.76×` sounds sluggish for punchy short-form videos. For fast `~6.0 chars/sec` Douyin female references, the verified crisp sweet spot is gentle `0.94×` ref pre-slow + `hook_tempo: 1.04`, `calm_tempo: 0.99`, `hook_line_gap: 0.14`, `calm_line_gap: 0.18`, `hook_act_gap: 0.28`, `calm_act_gap: 0.34` (~`57s` snappy pacing, zero swallowed syllables).
- **Complete-Sentence Phrasing Guardrail (Anti-Ambiguity Rule!)**:
  - **NEVER split half a sentence across two `lines` at a comma, enumeration pause (`、`), or colon (`：`)** — each independent TTS call ends with falling final intonation + `0.24–0.35s` silence, creating unnatural fake periods mid-thought!
  - Every item in `lines` MUST be a **complete, self-contained spoken sentence** ending in `。` / `？` / `！` (`18–32` chars).
  - Avoid dense written modifiers (`粘进写清XX的指令`) and unspaced ordinals (`一设/二绑/三配完`); rewrite into natural spoken clauses (`把指令粘进去，写清……`, `第一，…… / 第二，…… / 第三，……`).
- **Sidechain Mix & Outro SFX Hygiene**:
  - Sidechain compress BGM against voiceover (`threshold=0.02:ratio=7:attack=12:release=240`) + `alimiter=limit=0.95` → clean `-17 dB` to `-12 dB` broadcast loudness with zero clipping.
  - Keep `CircleFollowOutro` **silent by default (`playSound = false`)** — synthetic sine-bell dings sound artificial over a warm cloned voice; only attach an outro sound if the user supplies a real recorded UI SFX.

---

## 2. macOS Real App Capture (`cua-driver` + `ffmpeg avfoundation`)
- **Why not ScreenCaptureKit / `screencapture -v`**: Can trigger macOS system recording permission popups mid-capture. Using `cua-driver` (`list_windows`, `set_window_frame`, `bring_to_front`) for exact AX layout + system `ffmpeg -f avfoundation` for pixel capture produces **zero popups**.
- **Retina 2x Exact Crop**: Multiply logical AX window bounds `(x, y, w, h)` by backing scale `2.0`, round width/height to even integers (`& ~1` for `yuv420p`), and force CFR (`fps=30 -pix_fmt yuv420p`) so Remotion `<OffthreadVideo>` never stutters or drifts.
- **Speed-Ramping Waits**: When capturing real AI tool execution (e.g., 25s LLM generation), speed-ramp or jump-cut dead waiting frames into a snappy 15–18s clip before importing into `remotion-course/public/`.
- **ZERO-STRETCH Exact 16:9 Capture Rule (CRITICAL!)**: Never crop off a sidebar (`1488×1080`, `1.38:1`) and blindly `scale=1920:1080` (`1.78:1`) — that stretches all UI fonts horizontally by 29%! Instead:
  1. Natively click the app's **collapse-sidebar button** (`收起侧边栏`) BEFORE recording (eliminates sidebar `/Users/...` privacy leaks with zero cropping!).
  2. Set window to native `16:9` (e.g. `1280×720`) and enforce `crop` ratio `=== 16/9` before `scale=1920:1080`, and use exact `16:9` container + `objectFit: "contain"` in Remotion.
- **macOS `NSOpenPanel` Choose-Folder Pitfall**: In folder-only dialogs, individual files inside the folder are intentionally greyed out. After `Shift+Cmd+G` + pasting the folder path + `Return`, do **NOT** blindly send a second `Return` — explicitly locate and click the bottom-right blue **`打开` / `Open`** button (or click bottom-right panel offset), then verify the bound folder name appears in the main app form.
- **Privacy Masking & Clean Cursor**: Enable `ctrl.begin_session(smooth_cursor=True)` (uses `cua-driver 0.28+` physics smooth glide + `idle_hide_ms=900` auto-fade so tooltips never photobomb captures), and use `ctrl.wait_for_element(...)` (`verify_state`) instead of brittle blind `time.sleep(...)`. When recording, pass `trajectory_dir` to `ScreenRecorder` so `loupe_coords.json` + `click.png` auto-export exact `1920×1080` coordinates for Remotion `CircularLoupe`. If `avfoundation` drops frames or conflicts with Continuity Camera, switch to `backend="cua_native"` (daemon-owned macOS 15+ ScreenCaptureKit + exact 16:9 post-crop).

---

## 3. Reference Video & Visual QA Pitfalls
- **1fps Opening Rule**: Never rely solely on a 16-frame whole-video sheet when imitating a reference video — fast intro cuts (`0:00–0:24`) get skipped between samples! Always extract `fps=1` for the first 24 seconds (`tile=6x4`).
- **FFmpeg Without `drawtext`**: Homebrew / minimal macOS ffmpeg builds often omit `libfreetype` (`No such filter: 'drawtext'`). Use `scripts/qa_contact_sheet.py`, which samples exact frame indices (`select='eq(n,...)'`) cleanly with zero font dependencies.
- **5-Second Pre-Render Still Gate**: Always render 2–3 key Remotion stills (`remotion still ... --frame=65`) and visually inspect them BEFORE launching a 4–5 minute full 1080p render.
