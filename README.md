# ai-tutorial-presenter-video（AI 口播与软件实操数字人视频生产流水线）

一站式 Agent Skill，采用 **「中立工程底座 + 可生长审美基因库（`style-vault/`）」** 解耦架构，全自动生产 **1080p 30fps 高完播率口播/软件实操短视频** 与 **零错字 Meta Muse 爆款封面**。

---

## 核心架构升级（EP.01 → EP.05 实战沉淀）

1. **中立工程底座 × 可生长审美基因库（`references/style-vault/`）**
   - 底层工程铁律与视觉风格彻底解耦，避免所有视频长成同一个模板。
   - 开拍前可三选一：**调用已验证风格卡** / **读取抖音收藏自动候选箱 `_inbox/`** / **现场 `2fps` 拆解新参考片并沉淀新卡**。
   - 内置 3 张实战验收通过的种子风格卡：
     - [`zen-viral-office`](./references/style-vault/zen-viral-office.md) — **高网感职场爽片**（【Z嗯】黄金三秒四段空间变化 + 纯代码消息爆炸 + 瑞士网格左轨 + 立体弹出放大聚光框）
     - [`quiet-luxury-tech`](./references/style-vault/quiet-luxury-tech.md) — **暗调高定科技美学**（50mm 真实蓝琥珀工作室零抠像 + `Songti SC` 留白衬线 + 实景网页/动效快切）
     - [`warm-editorial-story`](./references/style-vault/warm-editorial-story.md) — **暖纸手绘编辑部科普**（`#F6F1E7` 暖纸颤线 + 3 次全屏 AR 卡 + 舒缓短句 + 暂停截屏速查卡）
2. **跨窗口联动：抖音收藏自动审美收件箱（`style-vault/_inbox/`）**
   - 与 `douyin-open-cli` 运营管家联动：手机刷抖音随手点收藏 → 每日增量拉取并智能过滤高价值剪辑/口播参考 → `video text` + `ego-browser` `2fps` 拆解落盘至本地 `_inbox/`（已 `.gitignore` 防污染正式库）→ 实战用上验收后再转正进正式 `style-vault/`。
3. **纯代码高网感动效积木（`templates/remotion-kit/`）**
   - **[`MessageExplosionOverlay.tsx`](./templates/remotion-kit/MessageExplosionOverlay.tsx)**：100% 纯 React + 矢量 SVG 图标替代 AI 生成消息动画（0 错字、0 积分、60fps 确定性），内置 **3D 深色来电/飞书悬浮窗 + 加速 `嘟嘟嘟` 白气泡铺屏 + 金光扫描清屏** 与 **iOS 白色通知条物理抛物线喷泉**。
   - **立体弹出放大聚光框 & 瑞士网格四零遮挡**：底层录屏压暗至 `32%`，目标文字/按钮原位弹性跃出放大（`1.32×–1.65×`）+ 动态虚线描边；右侧 `1528×860` 零拉伸录屏窗与左侧眉标轨、左下圆框画中画、底部描边字幕四零遮挡。
   - **无头 Chromium 渲染铁律**：禁用 `WebkitBackgroundClip: "text"` 与动态视频上方的 `backdropFilter: "blur(...)"` + 弱阻尼 `spring`，彻底杜绝色块与悬浮胶囊闪跳。
4. **音频先行的广播级母带（MLX Qwen3-TTS + Demucs）**
   - `htdemucs` 提纯参考干声 + 防双重猛降速黄金甜点（`0.94×` 参考音 + `1.04 / 0.99`）+ 完整句防断句歧义 + `--pronunciation-json` 品牌/昵称读音映射（如 `yoyo → 悠悠`）+ 单句 SHA1 增量缓存 + 双情绪 BGM 侧链闪避。
5. **无弹窗真机 Retina 录屏 & 防吞手 Vidu 数字人**
   - [`cua_ffmpeg_capture.py`](./scripts/cua_ffmpeg_capture.py) v2：后台准备、确定性等待、物理弧线虚拟光标、点击轨迹自动导出 `loupe_coords.json`、严格 0 拉伸 `16:9 30fps CFR`。
   - [`vidu_avatar_generate.py`](./scripts/vidu_avatar_generate.py)：多 Key 余额自动轮换、`vidu-s2` 一次成片、80/20 稀疏 3 秒动作点 + 双手分开平放防吞手规则 + 强制动作点抽帧验手。
6. **Meta Muse 直出 0 错字爆款封面 + 抖音 2026 合规终检**
   - 锁定 `muse4ai` MCP 绑定 `reference_asset_id` 直出 `3:4` 与 `4:3` 封面，逐字核验汉字笔画与自然克制神态；全片零引流敏感词、话题 `# ` 空格格式，提醒勾选「内容由AI生成」。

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
├── SKILL.md                                    # 中立工程底座总手册（含阶段 0 风格基因路由）
├── references/
│   ├── style-vault/                            # ★ 可生长的审美基因库（实战验收后持续扩充）
│   │   ├── README.md                           # 风格总索引 + 参考片 2fps 入库协议 + _inbox 联动说明
│   │   ├── zen-viral-office.md                 # 种子卡1：高网感职场爽片（Z嗯空间 + 消息爆炸 + 弹出聚光）
│   │   ├── quiet-luxury-tech.md                # 种子卡2：暗调高定科技美学（Songti SC 留白 + 动效快切）
│   │   └── warm-editorial-story.md             # 种子卡3：暖纸手绘编辑部科普（老奶/零基础保姆课）
│   ├── audio-capture-pitfalls.md               # Demucs 干声、防双重降速、多音字与 Retina 录屏避坑
│   ├── digital-human-providers.md              # Muse 暗调工作室定妆 + Vidu vidu-s2 Schema 与防吞手铁律
│   └── visual-craft-and-choreography.md        # EP.01–EP.05 全量视觉复盘与无头 Chromium 渲染铁律
├── scripts/
│   ├── build_audio_tts.py                      # MLX Qwen3-TTS 零样本配音 + 发音映射 + 双情绪 BGM 混音
│   ├── cua_ffmpeg_capture.py                   # v2 无弹窗 CuaDriver + FFmpeg 0 拉伸 16:9 录屏脚本
│   ├── vidu_avatar_generate.py                 # Vidu vidu-s2 多 Key 轮换上传、生成与 30fps CFR 封装
│   └── qa_contact_sheet.py                     # ffprobe + 响度检测 + 12 帧视觉质检联系表
└── templates/
    ├── PROJECT_MEMORY.example.md               # 跨会话防失忆活档案模板
    ├── storyboard.example.json                 # 双情绪分镜脚本模板
    ├── vidu_timeline.example.json              # 80/20 稀疏防吞手动作模板
    ├── muse_cover_prompt.md                    # 零错字 3:4 & 4:3 Meta Muse 波普封面提示词模板
    └── remotion-kit/
        ├── MessageExplosionOverlay.tsx         # ★ 纯代码 3D 悬浮通知 + 嘟嘟嘟铺屏 + iOS 通知条物理喷泉
        ├── MagnifierCallout.tsx                # 剪映同款圆形玻璃放大镜 CircularLoupe + 逐条大字速查卡
        ├── CraftPrimitives.tsx                 # 暖纸配色、手绘沸腾滤镜、手绘圈/箭头组件
        ├── PresenterLayer.tsx                  # 全屏 <-> 左下圆框 <-> 片尾居中圆框弹簧变形层
        ├── FullscreenAROverlay.tsx             # 全屏 AR 悬浮卡片 + 脑后 3D 渐隐虚线弧
        └── CircleFollowOutro.tsx               # 丝滑静音圆框点赞加关注片尾
```

## 环境要求

- **系统**：macOS（推荐 Apple Silicon，本地流畅跑 MLX Qwen3-TTS 与 Demucs）
- **基础工具**：`ffmpeg`、`ffprobe`、`uv`、`pnpm`、`cua-driver`
- **数字人接口**：`VIDU_API_KEY`（环境变量或存入 `~/.config/vidu/api_key`，支持多 Key 轮换）
- **生图服务**：`muse4ai` MCP（用于真人 IP 定妆照、零错字爆款封面与电影级产品 B-roll）

详细执行流程与规范请直接阅读 [SKILL.md](./SKILL.md)。
