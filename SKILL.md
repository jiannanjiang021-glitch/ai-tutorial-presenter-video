---
name: ai-tutorial-presenter-video
description: >-
  End-to-end turnkey workflow for producing studio-grade AI software tutorial videos with
  an expressive photorealistic digital human presenter, Demucs-cleaned zero-shot voice cloning,
  real Retina app capture, Remotion editorial motion graphics (3x fullscreen AR presenter rhythm +
  fixed bottom-left circular PiP + sleek Circle-Follow Outro), and Muse direct viral pop-collage
  covers. Use when creating automated software/AI tutorial videos, tech explainer videos, or
  presenter-led product walkthroughs combining voice clone, Muse character IP & covers, Vidu
  vidu-s2 Offline Avatar, CuaDriver + FFmpeg screen capture, and Remotion rendering.
---

# AI Tutorial Presenter Video Pipeline

Turnkey 8-stage production runbook for creating high-retention, anti-AI-slop software tutorial videos (1080p 30fps) plus high-CTR viral covers combining:
- **Audio-first timing**: Demucs (`htdemucs`) vocal isolation → MLX Qwen3-TTS zero-shot voice clone + polyphone & CJK-ASCII space hygiene + dual-mood BGM/SFX ducking
- **Zero-popup real app capture**: `cua-driver` AX control + `ffmpeg avfoundation` 2x Retina window crop
- **Expressive photorealistic digital human**: Locked Muse 3-view IP sheet → `16:9` studio desk hero portrait → **Vidu `vidu-s2` Offline Avatar** (~2.5–3.5 min for 90–145s one-shot continuous video with **sparse 3–4 beat anti-repetition timeline**)
- **Editorial craft + reference choreography**: Warm paper editorial palette + **3x fullscreen presenter rhythm** (Opening AR floating cards → Fixed bottom-left circular PiP → Mid-hook fullscreen pop-back → Full-frame live demo with zoom/pan → **Sleek Circle-Follow Outro** with spin-morph `+ → ✓` & `点赞加关注` light-up, silent by default) + borderless outlined captions
- **High-CTR Viral Covers**: Generated **directly via Muse (`muse4ai`)** anchored to the character's `reference_asset_id` (pop-collage comic sticker style with crisp 3D Chinese typography — beats CSS/system fonts)

---

## Quick Prerequisites Check (Run Once Before Starting)

Check existing tools before installing anything:

```bash
which ffmpeg ffprobe pnpm uv cua-driver
```

| Tool / Service | Purpose | Auth / Location |
| :--- | :--- | :--- |
| `ffmpeg` / `ffprobe` | Audio polish, Retina capture, QA sheets | System PATH |
| `uv` + `~/.venvs/common` or `uv run` | Python scripts (`mlx-audio`, `demucs`, `scipy`, `numpy`) | Local Apple Silicon |
| `cua-driver` (`~/.local/bin/cua-driver`) | Exact AX window positioning & UI automation | macOS Accessibility |
| `muse4ai` MCP | Generate locked IP 3-view sheet, 16:9 desk hero & 3:4 viral covers | MCP server `muse4ai` |
| **Vidu API (`api.vidu.cn`)** | 1-shot 90–145s `vidu-s2` Offline Avatar (~1 credit/sec, ~2.5–3.5 min) | Env `VIDU_API_KEY` or `~/.config/vidu/api_key` |
| `pnpm` + Remotion | Deterministic React video composition & render | System Chrome / Remotion |

---

## 8-Stage Turnkey Workflow

### Stage 0: Reference Teardown (When Imitating a Reference Video)
Before writing code, extract **1fps opening frames (first 24s)** — sparse 16-frame sheets miss rapid intro fullscreen cuts!
```bash
ffmpeg -y -v error -t 24 -i <ref.mp4> -vf "fps=1,scale=480:-1,tile=6x4" -frames:v 1 -q:v 2 ref_opening_24s.jpg
```
Lock two explicit decisions with the user up front:
1. **Color palette** (default: Warm Editorial Paper `#F6F1E7` / Ink `#181614` / Vermilion `#D94A2A` / Moss `#1F6B4E` — or dark tech).
2. **Presenter choreography** (default: 3x fullscreen AR beats + fixed bottom-left circular PiP).

---

### Stage 1: Storyboard & Audio-First Master (`storyboard.json` → `master_audio.wav` + `timeline.json`)
1. **Isolate clean dry vocals first (MANDATORY when cloning from screen recordings or Douyin/Bilibili clips!)**:
   Screen-recorded clips almost always contain background piano/BGM or SFX that Qwen3-TTS will clone as ugly static noise into every single line! Separate pure vocals with Meta Demucs before cloning:
   ```bash
   uv run --with demucs --with soundfile --with torch --with torchaudio \
     python3 -m demucs --two-stems=vocals -n htdemucs ./voices/raw_clip.wav -o ./voices/demucs_out
   ```
   Trim out any non-speaker SFX or second voices (`5–8s` pure single-speaker dry clip) and transcribe the exact `ref_text`.
2. Draft `storyboard.json` following [storyboard.example.json](./templates/storyboard.example.json) with two moods:
   - `"hook"` (`0:00–0:30` or opening act): punchy `1.08x` tempo, tight `0.07s` gaps, energetic 124 BPM bed.
   - `"calm"` (tutorial body): unhurried `0.955x` tempo, `0.26s` breathing gaps, soft 92 BPM Rhodes bed.
3. Run the incremental voice-clone & broadcast mixer:
   ```bash
   uv run --with mlx-audio --with scipy --with numpy \
     python3 scripts/build_audio_tts.py \
       --storyboard ./storyboard.json \
       --out-dir ./build \
       --remotion-dir ./remotion-course
   ```
4. **Mandatory polyphone, pacing & subtitle hygiene** (built into [build_audio_tts.py](./scripts/build_audio_tts.py)):
   - Keep display subtitles exact; map Chinese polyphones (`交差→交钗`, `一行代码→一航代码`, `重做→虫做`) in `TTS_PRONUNCIATION_MAP`.
   - Automatically strips spaces between CJK and ASCII (`"学 AI 要"` → `"学AI要"`) in TTS input so Qwen3-TTS never inserts awkward pauses mid-phrase.
   - Per-line SHA1 cache regenerates ONLY edited lines.
   - Never split ASCII/English product names mid-word in captions.
   - Full list of pitfalls: [audio-capture-pitfalls.md](./references/audio-capture-pitfalls.md).

---

### Stage 2: Real Desktop App Capture (`cua-driver` + `ffmpeg avfoundation`)
Never use fake mockups when the real macOS app is available; never use ScreenCaptureKit APIs that trigger macOS recording popups.
1. Standardize window frame (`1152×760` at `40,40`) via `cua-driver` and crop exact `2x` Retina pixels via `ffmpeg -f avfoundation` using [cua_ffmpeg_capture.py](./scripts/cua_ffmpeg_capture.py):
   ```bash
   python3 scripts/cua_ffmpeg_capture.py \
     --app "WorkBuddy" --x 40 --y 40 --w 1152 --h 760 \
     --duration 20 --out ./assets/app_live_cfr.mp4
   ```
2. Trim/speed-ramp long waits into snappy `30fps CFR` clips (`-r 30 -pix_fmt yuv420p`) inside `remotion-course/public/`.
3. **Privacy check**: Always mask personal account names/paths at bottom-left or title bars in Remotion.

---

### Stage 3: Locked Photorealistic Presenter IP & Desk Hero Frame (Muse)
1. **For a brand-new original IP**: Generate a **photorealistic 3-view character turnaround sheet** (`2048×1152`) first via `muse4ai` MCP (explicitly specifying *documentary real-human portrait photography, true 1:7 adult human proportions, NOT chibi/Q-version/cartoon*) and get user approval. Record its `asset_id` as the master identity anchor for all future desk heroes and covers.
2. Generate **1 high-res `16:9` (`2048×1152`) waist-up studio desk hero portrait** (`assets/hero_firstframe.jpg`) anchored to the approved character `reference_asset_id`:
   - **Framing rule**: Waist-up with **both hands resting visibly on a wooden desk**, neutral warm wall matching the editorial palette, camera at eye level, slight headroom above hair crown (`≥ 8%` top margin) for overhead AR arcs.
   - Save the hero frame before generating motion so identity, lighting, and desk never drift.

---

### Stage 4: Full-Length Synced Digital Human Video (Vidu `vidu-s2` Offline Avatar)
Fast, 1-shot continuous generation (~2.5–3.5 min for 90–145s, ~1 credit/sec, zero loop seams — full API notes in [digital-human-providers.md](./references/digital-human-providers.md)):

1. Author a **sparse 3–4 beat anti-repetition `vidu_timeline.json`** matching peak timestamps from `timeline.json` (template: [vidu_timeline.example.json](./templates/vidu_timeline.example.json)):
   - **CRITICAL Anti-Repetition Rule**: **NEVER** assign long `time_range` spans (>5s) or fill 100% of the video! Long spans force `vidu-s2` to loop the same hand gesture mechanically.
   - Leave **80–90% of the timeline blank** so Vidu drives natural, restrained head nods and breathing directly from the audio cadence, and place only **3–4 short 3-second accent beats** (opening hook, myth-buster/emphasis, giveaway pop-back, final sign-off wave).
2. Run [vidu_avatar_generate.py](./scripts/vidu_avatar_generate.py):
   ```bash
   export VIDU_API_KEY="vda_..." # or store once in ~/.config/vidu/api_key
   python3 scripts/vidu_avatar_generate.py \
     --image ./assets/hero_firstframe.jpg \
     --audio ./build/master_audio.wav \
     --timeline ./vidu_timeline.json \
     --out ./output/presenter_vidu_full.mp4 \
     --remotion-public ./remotion-course/public/presenter_synced.mp4
   ```
   - Uploads hero image + MP3 via `POST /tools/v2/files/uploads` (`ssupload`), submits `POST /ent/s_avatar/offline` at `720p`, polls to completion, and normalizes to exact `30fps CFR` muxed with 48kHz `master_audio.wav`.

**User Gate**: If generating a brand-new presenter look or voice for the first time, extract an 8-frame QA sheet via `qa_contact_sheet.py` and let the user preview the raw synced presenter video before running the final Remotion render.

---

### Stage 5: Remotion Editorial Composition & Choreography
Copy starter components from [templates/remotion-kit/](./templates/remotion-kit/) into `remotion-course/src/components/`:
- [CraftPrimitives.tsx](./templates/remotion-kit/CraftPrimitives.tsx): Warm paper palette, `LineBoilDefs`, `PaperTexture`, `WashiTape`, `HandCircle`, `HandArrow`, `CelSparkBurst`, `LineIcon` (zero neon slop, zero static emojis).
- [PresenterLayer.tsx](./templates/remotion-kit/PresenterLayer.tsx): Smooth spring morph between `fullscreen` (`1920×1080`), **fixed bottom-left `pip_circle` (`276×276`)**, and centered **`outro_circle` (`460×460`)** — never jumps corners.
- [FullscreenAROverlay.tsx](./templates/remotion-kit/FullscreenAROverlay.tsx): Floating frosted glass left/right cards + 3D depth-faded overhead dotted arc + travelling beacon dot for **Opening (`0:00`)** and **Mid-Hook Pop-Back**.
- [CircleFollowOutro.tsx](./templates/remotion-kit/CircleFollowOutro.tsx): Sleek viral **Circle-Follow Outro** — dark radial backdrop, presenter shrinks into centered white-rimmed live circle, red `+` spin-morphs into white/red `✓` with dual halo ripples + left-to-right **`点赞加关注`** illumination (**silent by default**, `playSound = false` — no clunky cursor arrows, stick sparks, or synthetic oscillator dings).

Design rules (full spec in [visual-craft-and-choreography.md](./references/visual-craft-and-choreography.md)):
1. **3x Fullscreen + Circle-Follow Rhythm**: Fullscreen AR opening → Fixed bottom-left circle for concept/demo → Fullscreen AR pop-back on giveaway/trust beat → Fixed bottom-left circle for live demo → **Sleek Circle-Follow Outro** (`outro_circle` over last `4.5s`).
2. **Zero PiP Collisions**: When zooming onto a bottom-left UI control, pan the zoomed stage toward center-right (`translate(+290px, -145px) scale(1.56)`) rather than moving the presenter circle.
3. **Borderless Outlined Captions**: Bold white PingFang SC + `2.6px #181614` stroke (`paintOrder: "stroke fill"`) + soft drop shadow — never a heavy opaque black box.

---

### Stage 6: Fast Pre-Render Stills → Full Render → Mandatory Visual QA
1. **Type-check & 5-second still check BEFORE full render**:
   ```bash
   cd remotion-course && ./node_modules/.bin/tsc --noEmit
   ./node_modules/.bin/remotion still src/index.ts WorkBuddyCoursePresenter ../build/still_open.png --frame=65
   ./node_modules/.bin/remotion still src/index.ts WorkBuddyCoursePresenter ../build/still_popback.png --frame=765
   ```
   Visually inspect stills with `read_file` to catch arc/head overlap, caption truncation, or PiP collisions in 5 seconds instead of 5 minutes.
2. **Full 1080p render**:
   ```bash
   cd remotion-course && ./node_modules/.bin/remotion render src/index.ts WorkBuddyCoursePresenter ../output/final_video.mp4 --concurrency=6 --crf=18
   ```
3. **Final QA contact sheet + loudness check**:
   ```bash
   python3 scripts/qa_contact_sheet.py \
     --video ./output/final_video.mp4 \
     --out ./output/qa_final_sheet.jpg \
     --cols 4 --rows 3
   ```
   Inspect `qa_final_sheet.jpg` via `read_file` and verify:
   - Exact duration matches `timeline.json` (`±0.1s`), `1920×1080`, `30fps CFR`, `48kHz` stereo.
   - `mean_volume` between `-19 dB` and `-12 dB`, `max_volume <= 0.0 dB`.
   - Zero card/text/PiP overlaps across all 12 frames.

---

### Stage 7: Viral Pop-Collage Cover Generation (Muse Direct — Never CSS System Fonts!)
Do **NOT** build viral Chinese social covers in Remotion/HTML using macOS system fonts (`PingFang SC` lacks poster weight and looks flat/amateur). Generate high-CTR covers **directly via Muse (`muse4ai` MCP)**:

1. Anchor `reference_asset_id` to the approved presenter character sheet or cover pose image (never let the face drift).
2. Use the battle-tested pop-collage prompt blueprint in [muse_cover_prompt.md](./templates/muse_cover_prompt.md):
   - **Aspect ratio**: `3:4` (`1344×1792`) for Douyin / Xiaohongshu / WeChat Channels vertical feed (plus optional `16:9` `2048×1152` for horizontal / Bilibili).
   - **Visual hierarchy**: Dark comic starburst background → Top 2-line ultra-bold poster headline (Line 1 white + thick black/white outline, Line 2 golden-yellow gradient + thick black/white outline) → Center real-human presenter pointing up with **crisp white die-cut sticker outline** → Left 3 green-check benefit pills → Right floating app/badge stickers → Bottom-left comic burst sticker + Bottom dual gold/dark pills.
   - Generate **2 variants** (`count: 2` or 2 seeds), download PNGs, and inspect **every single Chinese character** with `read_file` to confirm 100% zero typos and exact face consistency before delivering.
