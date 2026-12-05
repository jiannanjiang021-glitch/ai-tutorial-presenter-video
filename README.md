# ai-tutorial-presenter-video

Turnkey Agent Skill for producing studio-grade **AI software tutorial videos** (1080p 30fps) + **high-CTR viral pop-collage covers** end-to-end:

- **Demucs + Zero-Shot Voice Clone**: Isolate pure dry vocals with Meta `htdemucs` before cloning via Apple Silicon MLX Qwen3-TTS, with Chinese polyphone overrides, CJK–ASCII space stripping, incremental SHA1 per-line caching, and dual-mood BGM/SFX ducking.
- **Zero-Popup Real macOS App Capture**: `cua-driver` Accessibility window alignment + `ffmpeg avfoundation` exact 2x Retina crop (`30fps CFR`).
- **Photorealistic Digital Human**: Locked Muse 3-view character IP sheet → `16:9` studio desk hero portrait → **Vidu `vidu-s2` Offline Avatar** (one-shot 90–145s continuous 720p video using the **80/20 sparse 3–4 beat anti-repetition rule**).
- **Remotion Editorial Choreography**: Warm editorial paper palette (`#F6F1E7` / `#181614` / `#D94A2A` / `#1F6B4E`), **3x fullscreen AR presenter rhythm**, fixed bottom-left circular PiP (`276×276`) with zero UI collisions, borderless outlined subtitles, and a sleek **Circle-Follow Outro** (spin-morph `+ → ✓` + `点赞加关注` light-up sweep, silent by default).
- **Muse Direct Viral Pop-Collage Covers**: Generate crisp `3:4` (`1344×1792`) / `16:9` Chinese comic-sticker covers directly via Muse (`muse4ai`) anchored to the character's `reference_asset_id`.

---

## Install as an Agent Skill

```bash
# Antigravity / Gemini CLI
git clone https://github.com/jiannanjiang021-glitch/ai-tutorial-presenter-video.git \
  ~/.gemini/config/skills/ai-tutorial-presenter-video

# Claude Code / Codex (symlink or clone into your skills directory)
git clone https://github.com/jiannanjiang021-glitch/ai-tutorial-presenter-video.git \
  ~/.claude/skills/ai-tutorial-presenter-video
```

---

## Repository Structure

```text
ai-tutorial-presenter-video/
├── SKILL.md                                # 8-stage turnkey workflow runbook
├── references/
│   ├── audio-capture-pitfalls.md           # Demucs isolation, polyphones, Retina crop & QA
│   ├── digital-human-providers.md          # Muse IP bible + Vidu vidu-s2 API & sparse timeline
│   └── visual-craft-and-choreography.md    # Editorial palette, 3x AR rhythm, Circle-Follow & covers
├── scripts/
│   ├── build_audio_tts.py                  # MLX Qwen3-TTS voice clone + dual-mood BGM mixer
│   ├── cua_ffmpeg_capture.py               # Zero-popup CuaDriver + FFmpeg Retina app capture
│   ├── vidu_avatar_generate.py             # Vidu vidu-s2 ssupload + offline avatar + 30fps CFR mux
│   └── qa_contact_sheet.py                 # ffprobe + volumedetect + drawtext-free MxN QA sheet
└── templates/
    ├── storyboard.example.json             # Dual-mood storyboard schema
    ├── vidu_timeline.example.json          # Sparse 4-beat anti-repetition Vidu gesture script
    ├── muse_cover_prompt.md                # High-CTR 3:4 viral pop-collage cover prompt blueprint
    └── remotion-kit/
        ├── CraftPrimitives.tsx             # Editorial palette, boil SVG defs, hand-drawn shapes
        ├── PresenterLayer.tsx              # Smooth fullscreen <-> pip_circle <-> outro_circle morph
        ├── FullscreenAROverlay.tsx         # Floating AR cards + 3D behind-head dotted arc
        └── CircleFollowOutro.tsx           # Sleek red '+' -> white/red '✓' + 点赞加关注 outro
```

## Prerequisites

- macOS (Apple Silicon recommended for MLX Qwen3-TTS)
- `ffmpeg`, `ffprobe`, `uv`, `pnpm`, `cua-driver`
- `VIDU_API_KEY` (via env var or `~/.config/vidu/api_key`) for Vidu `vidu-s2` Offline Avatar
- `muse4ai` MCP (or Muse image generation) for locked character IP portraits & viral covers

Read [SKILL.md](./SKILL.md) for the complete 8-stage execution runbook.
