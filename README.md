# ai-tutorial-presenter-video（AI 软件教程数字人视频生产流水线）

一站式 Agent Skill，用于全自动制作 **1080p 30fps 高完播率 AI 软件教程视频** 与 **高点击率 3:4 爆款封面**。

## 核心能力

- **Demucs 干声分离 + 零样本声音克隆**：从录屏或短视频提取参考音前先用 Meta `htdemucs` 分离纯净人声，再通过 Apple Silicon MLX Qwen3-TTS 克隆配音，内置多音字纠偏、中英文空格自动清理、单句 SHA1 增量缓存、双情绪 BGM 侧链闪避混音。
- **无弹窗真机 Retina 录屏**：`cua-driver` 辅助功能精准定位窗口 + `ffmpeg avfoundation` 2x Retina 像素无损裁剪（`30fps CFR`），不触发 macOS 录屏权限弹窗。
- **真人感数字人一次成片**：Muse 真人比例 3 视图设定表 → `16:9` 书桌定妆照 → **Vidu `vidu-s2` 离线数字人**（90–145 秒连续出片仅需 2.5–3.5 分钟），内置 **80/20 稀疏 3–4 节点反重复动作规则**，告别机械循环手势。
- **Remotion 杂志风动效 + 圆框关注片尾**：暖纸编辑部配色、**3 次全屏 AR 悬浮卡节奏**、固定左下角圆框画中画（防遮挡镜头平移）、无黑底描边字幕、以及丝滑 **圆框点赞关注片尾**（红 `+` 旋变白底红 `✓` + `点赞加关注` 扫光，默认静音）。
- **Muse 直出爆款波普贴纸封面**：直接通过 Muse（`muse4ai`）绑定 `reference_asset_id` 生成 `3:4`（`1344×1792`）高点击率中文海报封面，3D 粗描边大字 + 人物白边贴纸轮廓，彻底告别系统字体 CSS 拼图。

---

## 安装方式（Agent Skill）

```bash
# Antigravity / Gemini CLI
git clone https://github.com/jiannanjiang021-glitch/ai-tutorial-presenter-video.git \
  ~/.gemini/config/skills/ai-tutorial-presenter-video

# Claude Code / Codex
git clone https://github.com/jiannanjiang021-glitch/ai-tutorial-presenter-video.git \
  ~/.claude/skills/ai-tutorial-presenter-video
```

---

## 目录结构

```text
ai-tutorial-presenter-video/
├── SKILL.md                                # 8 阶段全自动生产总手册（中文版）
├── references/
│   ├── audio-capture-pitfalls.md           # Demucs 干声、多音字、Retina 录屏与质检避坑
│   ├── digital-human-providers.md          # Muse IP 定妆 + Vidu vidu-s2 接口与稀疏动作规范
│   └── visual-craft-and-choreography.md    # 杂志风配色、3 次全屏节奏、圆框片尾与封面公式
├── scripts/
│   ├── build_audio_tts.py                  # MLX Qwen3-TTS 零样本配音 + 双情绪 BGM 混音
│   ├── cua_ffmpeg_capture.py               # 无弹窗 CuaDriver + FFmpeg Retina 录屏脚本
│   ├── vidu_avatar_generate.py             # Vidu vidu-s2 上传、生成与 30fps CFR 封装
│   └── qa_contact_sheet.py                 # ffprobe + 响度检测 + 无 drawtext 依赖联系表
└── templates/
    ├── storyboard.example.json             # 双情绪分镜脚本模板
    ├── vidu_timeline.example.json          # 80/20 稀疏 4 节点反重复动作模板
    ├── muse_cover_prompt.md                # 零错字 3:4 爆款波普贴纸封面提示词模板
    └── remotion-kit/
        ├── CraftPrimitives.tsx             # 暖纸配色、手绘沸腾滤镜、手绘圈/箭头组件
        ├── PresenterLayer.tsx              # 全屏 <-> 左下圆框 <-> 片尾居中圆框弹簧变形层
        ├── FullscreenAROverlay.tsx         # 全屏 AR 悬浮卡片 + 脑后 3D 渐隐虚线弧
        └── CircleFollowOutro.tsx           # 丝滑红 '+' -> 白底红 '✓' + 点赞加关注片尾
```

## 环境要求

- **系统**：macOS（推荐 Apple Silicon，本地流畅跑 MLX Qwen3-TTS 与 Demucs）
- **基础工具**：`ffmpeg`、`ffprobe`、`uv`、`pnpm`、`cua-driver`
- **数字人接口**：`VIDU_API_KEY`（环境变量或存入 `~/.config/vidu/api_key`）
- **生图服务**：`muse4ai` MCP（用于真人 IP 定妆照与爆款封面直出）

详细步骤与命令参数请直接阅读 [SKILL.md](./SKILL.md)。
