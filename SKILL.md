---
name: ai-tutorial-presenter-video
description: >-
  一站式 AI 软件教程视频全自动生产流水线：融合真人感数字人出镜（Muse IP 定妆 + Vidu vidu-s2 稀疏节点离线数字人）、
  Demucs 纯人声分离 + MLX Qwen3-TTS 零样本声音克隆、CuaDriver + FFmpeg 无弹窗 2x Retina 真实软件录屏、
  Remotion 纸感杂志风动效编排（3 次全屏 AR 卡片节奏 + 固定左下圆框画中画 + 丝滑圆框点赞关注片尾），以及
  Muse 直出 3:4 高点击率波普贴纸爆款封面。适用于制作自动化软件/AI 工具保姆级教程、科技科普讲解、口播+实操演示视频。
---

# AI 软件教程数字人视频生产流水线

面向高完播率、拒绝廉价 AI 塑料感（anti-AI-slop）的 **8 阶段一站式成片与封面生产手册**（`1080p 30fps`）：

- **音频先行的精准时间轴**：Meta Demucs (`htdemucs`) 干声分离 → Apple Silicon MLX Qwen3-TTS 零样本声音克隆 + 多音字纠偏 + 中英文空格自动清理 + 双情绪 BGM/侧链闪避混音
- **无弹窗真机软件录屏**：`cua-driver` 辅助功能精准定位窗口 + `ffmpeg avfoundation` 2x Retina 无损裁剪（`30fps CFR`）
- **自然灵动的真人感数字人**：Muse 真人比例 3 视图设定表 → `16:9` 书桌定妆照 → **Vidu `vidu-s2` 离线数字人**（90–145 秒一次连续出片，耗时 2.5–3.5 分钟，严格遵循 **80/20 稀疏 3–4 节点反重复动作规则**）
- **杂志级视觉与高留存节奏**：暖纸质编辑部配色 + **3 次全屏出镜节奏**（开场全屏 AR 悬浮卡 → 固定左下角圆框画中画 → 干货/福利段全屏回切 → 全屏真机演示缩放平移 → **丝滑圆框关注片尾**：红 `+` 旋变白底红 `✓` + `点赞加关注` 扫光，默认静音）+ 无黑底描边字幕
- **高点击率爆款封面**：直接用 **Muse (`muse4ai`) 绑定角色 `reference_asset_id` 直出** 3:4 波普漫画贴纸风封面（3D 粗描边中文大字 + 人物白边贴纸轮廓，彻底告别扁平难看的系统字体 CSS 拼图）

---

## 前置环境检查与防失忆规范（新会话 / `/compact` 后必做！）

> **防上下文压缩丢记忆铁律（External Brain Protocol）**：
> 1. **先读活档案再动手**：每次新开会话或执行 `/compact` 后，**第一时间读取项目根目录的 `PROJECT_MEMORY.md`**（模板见 [PROJECT_MEMORY.example.md](./templates/PROJECT_MEMORY.example.md)），里面永久记录了锁定的 IP `reference_asset_id`、纯净音色路径、已发集数、桌面归档目录和用户红线偏好。
> 2. **直接复用 `scripts/` 禁止凭记忆重写**：操控 `cua-driver`、跑 Vidu 多 Key 轮换、合成 TTS 等全部直接调用或 `import` 本 Skill 里的 `scripts/*.py`（严禁压缩上下文后凭印象手敲 CLI 参数！）。
> 3. **一集一会话 + 完结落盘**：每做完一集视频，把新产出的资产 ID、下集预告钩子和复盘教训追加写回 `PROJECT_MEMORY.md`，下一集直接开新会话轻装上阵。

遵循「先查后装」原则，确认已有工具直接复用：

```bash
which ffmpeg ffprobe pnpm uv cua-driver
```

| 工具 / 服务 | 用途 | 认证 / 位置 |
| :--- | :--- | :--- |
| `ffmpeg` / `ffprobe` | 音频母带处理、Retina 录屏裁剪、QA 抽帧质检 | 系统 PATH |
| `uv` + `~/.venvs/common` 或 `uv run` | 运行 Python 脚本（`mlx-audio`、`demucs`、`scipy`、`numpy`） | 本机 Apple Silicon |
| `cua-driver`（`~/.local/bin/cua-driver`） | macOS 辅助功能精准控制软件窗口尺寸与操作 | macOS 辅助功能权限 |
| `muse4ai` MCP | 生成真人 IP 3 视图、16:9 书桌定妆照、3:4 爆款封面 | MCP 服务 `muse4ai` |
| **Vidu API（`api.vidu.cn`）** | 90–145s 一次成片 `vidu-s2` 离线数字人（约 1 积分/秒，2.5–3.5 分钟） | 环境变量 `VIDU_API_KEY` 或 `~/.config/vidu/api_key` |
| `pnpm` + Remotion | React 确定性视频合成与 1080p 渲染 | 系统 Chrome / Remotion |

---

## 8 阶段全自动生产流程

> **抖音 / 短视频平台合规铁律（每期必检，防止「风险引流」与「AI 未声明」违规！）**：
> 1. **主动勾选 AI 声明**：使用数字人或克隆音色发布抖音时，发布页务必勾选 **「自主声明 → 内容由AI生成」**（否则系统检出 AIGC 会强制加提示语并判不符合社区规范）。
> 2. **零引流词红线（ASR 语音 + OCR 画面 + 封面同审）**：**严禁**出现 `评论区留言/扣1 + 免费领/免费发/不收费/直接带走`、`加V/私信发你/微信` 等词组合！把 `发微信打字` 改为 `手机打字聊天`。
> 3. **高收藏合规替代**：把福利段改为 **「暂停截屏速查卡」**（`"怕记不住直接暂停截屏存下来"`），互动改为纯讨论提问（`"评论区说说你最头疼哪种表格"`）；长图文清单请直接发公开图文作品放合集/主页置顶。

### 阶段 0：风格基因路由与「学骨不抄皮」铁律（开拍前必做！）
本 Skill 采用 **「中立工程底座 + 可生长的审美基因库（`references/style-vault/`）」** 解耦架构，避免所有视频长成同一个模板：
1. **对标复刻铁律——「学骨不抄皮」**：
   - 借鉴高赞爆款时，**只复刻其核心骨架（钩子逻辑、短句信息密度、反问停顿与痛点闭环）**，**绝不照搬廉价简笔画/低质 PPT 画风**把自家炫酷高定视觉改没！
   - 必须结合原片评论区前排真实痛点，主动补齐至少 **1 个降维超车点**（例如国内网络免折腾配置、真实软件证据或一键配置卡）。
2. **双主力视觉引擎路由（彻底告别粗糙低多边形积木，按题材选引擎）**：
   - **先扫候选灵感收件箱**：检查 `references/style-vault/_inbox/` 是否有运营管家自动 `handoff` 入箱的新拆解卡；
   - **引擎 A · 45–65s 快节奏爆款首选（纯 Remotion 高精 SVG + CSS 透视 + 体积光锥）**：`obsidian-kinetic-cinema`（曜石黑空间动效 × 2.0s 开场 + 左下圆框常驻，实战验证高藏赞比）、`zen-viral-office`（【Z嗯】空间剪辑 + 纯代码消息爆炸）、`quiet-luxury-tech`、`warm-editorial-story`；
   - **引擎 B · 知识图解 / 防坑拆解 / 一镜到底首选（`lemo-opuscar` 99 种全代码电影风格库）**：调用本机 `~/lemo-opuscar`（优先 `whiteboard` 物理白板一镜到底、`briefing-board` 简报板、`visual-investigation` 视觉调查、`dark-keynote`），通过 `PLAYWRIGHT_CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"` 复用系统 Chrome 5 路并行极速出片（120s 仅 ~52s），并直接用 `events.json` 合成每笔白板笔摩擦/吱嘎/磁铁/板擦真实拟音，再用 Remotion 无缝合入 `PresenterLayer`（2.0s 全屏 + 左下圆框 + 静音居中片尾）与白板圆角字幕；
   - **3D 避坑铁律**：**严禁用无 PBR 贴图与无 HDRI 环境反射的裸 `Three.js` 几何体（方块/圆柱）拼 3D 场景**——渲染出来会像廉价低多边形积木，质感远不如引擎 A 与引擎 B！
```bash
ffmpeg -y -v error -t 12 -i <ref.mp4> -vf "fps=2,scale=360:-1,tile=6x4" -frames:v 1 -q:v 2 ref_opening_12s_2fps.jpg
```

---

### 阶段 1：分镜脚本与音频先行母带（`storyboard.json` → `master_audio.wav` + `timeline.json`）
1. **克隆前先分离纯净干声（从录屏 / 抖音 / B 站提取参考音时必做！）**：
   录屏片段几乎都带有钢琴 BGM 或转场音效，直接喂给 Qwen3-TTS 会把背景噪音克隆进每一句台词！先用 Meta Demucs 分离纯人声：
   ```bash
   uv run --with demucs --with soundfile --with torch --with torchaudio \
     python3 -m demucs --two-stems=vocals -n htdemucs ./voices/raw_clip.wav -o ./voices/demucs_out
   ```
   截取 `5–8` 秒干净单人干声（剔除多余音效或第二人说话），并确保 `ref_text` 逐字准确。
2. **开拍前防题材重合 + 编写口语完整句 `storyboard.json`**（模板：[storyboard.example.json](./templates/storyboard.example.json)）：
   - **题材防重合**：开拍前先核对 `PROJECT_MEMORY.md`，相邻集数严禁复用同类表格/演示题材（例如上集用销售业绩表，下集改用五部门工作进度/卡点日报）。
   - **参考干声原速体检（防双重降速 & 防强拉超速！）**：零样本克隆会 1:1 复刻参考干声语速！实测黄金甜点为参考音轻降 **`0.94×`** + 死守 **`hook_tempo: 1.04 / calm_tempo: 0.99`** + 紧停顿 `hook_line_gap: 0.12–0.14 / calm_line_gap: 0.14–0.18`；**严禁为压缩总时长强拉 `atempo` 至 `1.10×–1.14×`（会把声线拽僵发紧！）**，控时长一律靠精简文案字数！
   - **完整句 + 克制中英混读铁律**：每条 `lines` 必须是**语义完整的独立句**（句号/问号/感叹号自然收尾，**绝不在逗号、顿号、冒号后跨行硬劈**）；高能快节奏爆款控制在 `10–22` 字短句（单句时长 `≤ 4.4s`）；**严禁使用 `诶/哔/西` 等生硬中文谐音映射，也严禁单句连塞 3 个英文术语加顿号**（嘴上说顺口中文如「一号员工当财务，二号当运营，三号当主播」「多智能体编排、工作流」，英文原词留给画面大字展示）；人设名通过 `--pronunciation-json` 仅做必要自然映射（如 `{"yoyo": "悠悠"}`），序号用 **`第一，…… / 第二，……`**。
   - **默认 BGM 锚点**：优先使用已提取的共享高质感 BGM 母带 `~/.gemini/config/skills/ai-tutorial-presenter-video/assets/default_bgm_48k.wav`（`103.4 BPM`，`169.93s`），贴合人声侧链闪避至 `-15dB` 左右。
3. 运行增量声音克隆与广播级混音脚本（原生支持 `--bgm default` 自动调用共享新抖音 BGM `assets/default_bgm_48k.wav` 及 `--pause-after <act_id>:<sec>` 反问急停空拍）：
   ```bash
   uv run --with mlx-audio --with scipy --with numpy \
     python3 scripts/build_audio_tts.py \
       --storyboard ./storyboard.json \
       --pronunciation-json ./pronunciation.json \
       --bgm default \
       --pause-after act4_why_pause:0.32 \
       --out-dir ./build \
       --remotion-dir ./remotion-course
   ```
   - **人耳先听与逐句字速体检闸口（Audio Gate v2 — 跑 Vidu 前必检！）**：音频合成完立刻核对 `timeline.json` 逐句字速（稳在 `4.5–6.8 字/秒`、单句 `≤ 4.4s`、零异常卡顿），并先交用户**亲耳试听纯干声 `voiceover.wav`**；若某句偏卡或读音不顺，改文案 2 秒增量重跑那 1 句，**确认 100% 顺耳后再调 Vidu 绝不白烧积分！**
4. **必守配音与字幕规范**（已内置于 [build_audio_tts.py](./scripts/build_audio_tts.py)）：
   - 字幕显示文字保持准确，多音字仅在 `TTS_PRONUNCIATION_MAP` 中映射给语音输入（如 `交差→交钗`、`一行代码→一航代码`、`重做→虫做`）。
   - 自动剔除中文与英文/数字间的空格（`"学 AI 要"` → `"学AI要"`），防止 Qwen3-TTS 句中异常停顿。
   - 单句 SHA1 增量缓存：修改某一句只重跑那 1 句（2 秒完成）。
   - 英文产品名断行保护：绝不把 `WorkBuddy` 等英文词从中间截断。
   - 完整避坑清单见 [audio-capture-pitfalls.md](./references/audio-capture-pitfalls.md)。

---

### 阶段 2：真机桌面软件录屏（`cua-driver` AX 操控 + `ffmpeg avfoundation`）
能录真实 macOS 软件就绝不用假 UI 占位图；禁用容易触发 macOS 录屏权限弹窗的 ScreenCaptureKit。
1. 直接调用或 `import` [cua_ffmpeg_capture.py](./scripts/cua_ffmpeg_capture.py)（v2 升级版，内置 `CuaAppController` + `ScreenRecorder`：默认 `background` 后台优先阶梯操作不抢键鼠、**`verify_state` / `wait_for_element` 确定性等待替代盲等 `time.sleep`**、**`begin_session(smooth_cursor=True)` 物理平滑弧线虚拟光标 + `idle_hide_ms` 自动隐身**、**`start_trajectory()` 自动导出 `click.png` 与 Remotion `CircularLoupe` 1080p 精准坐标 `loupe_coords.json`**，以及**0 拉伸 16:9 裁切**双录屏后端 `--backend ffmpeg` / `cua_native`）：
   ```bash
   python3 scripts/cua_ffmpeg_capture.py \
     --app "WorkBuddy" --app-path /Applications/WorkBuddy.app \
     --x 40 --y 40 --w 1280 --h 720 --screen-index auto \
     --smooth-cursor --trajectory-dir ./build/traj \
     --prompt "你的演示指令" --duration 25 --out ./assets/app_live_cfr.mp4
   ```
   > 若遇到连续互通相机或静态屏幕导致 `avfoundation` 异常，直接改由用户 `Cmd+Shift+5` 录屏后按「一镜一坐标」裁切接入。
2. **0 拉伸 16:9 录屏铁律**：录屏前先在目标软件里**原生点击「收起侧边栏」**（天然隐藏本机用户名/本地路径，无需后期裁切），再严格按 **16:9 等比裁切**（`crop` 宽高比 `= 1.778`）输出 `1920×1080 30fps CFR`（`-r 30 -pix_fmt yuv420p`）；**绝对禁止**将 `4:3` 或窄裁切画面硬缩放拉宽成 `16:9`！
3. **macOS 文件夹选择弹窗避坑**：操控 `NSOpenPanel`「仅选文件夹」弹窗时，里面的单个文件天生灰掉不可点；`Shift+Cmd+G` 跳转路径后禁止盲按两次回车，应直接查找并点击右下角蓝色 **`打开`** 按钮（详见 [audio-capture-pitfalls.md](./references/audio-capture-pitfalls.md)）。

---

### 阶段 3：锁定真人感数字人 IP 与书桌定妆照（Muse）
1. **全新原创 IP 先出 3 视图设定表**：通过 `muse4ai` MCP 生成一张 `2048×1152` 真人感三视图（正面 / 45° / 侧面），提示词务必明确 **纪实真人人像摄影、正常 1:7 成人头身比例、自然皮肤纹理、禁止 Q 版 / 大头娃娃 / 卡通化**。用户确认后记下 `asset_id` 作为后续所有定妆照和封面的唯一身份锚点。
2. 绑定该 `reference_asset_id`，生成 **1 张高清 `16:9`（`2048×1152`）腰部以上书桌定妆首帧**（`assets/hero_firstframe.jpg`）：
   - **构图铁律**：腰部以上取景，**双手自然分开平放木质书桌上（绝不交叉叠放，从源头防 Vidu 吞手）**；现代科技/建站类优先生成 **50mm 真实深色景深工作室背景**（如蓝琥珀冷暖光 + 发丝轮廓光，天然承托亮色排版、零抠像不发虚），平视镜头，头顶留出 `≥ 10–12%` 安全空间。
   - 先锁死定妆照再做动态，确保全片五官、服饰、灯光零漂移。

---

### 阶段 4：全片口型同步数字人生成（Vidu `vidu-s2` 离线数字人）
高速一次成片（90–145 秒连续 720p 视频仅需 2.5–3.5 分钟，约 1 积分/秒，无循环接缝；完整 API 说明见 [digital-human-providers.md](./references/digital-human-providers.md)）：

1. 对齐 `timeline.json` 关键情绪节点编写 **4 组高表现力情节动作 `vidu_timeline.json`**（模板：[vidu_timeline.example.json](./templates/vidu_timeline.example.json)）：
   - **告别呆板站桩 + 防吞手铁律**：不要只给 3 个微弱动作导致数字人木讷！按口播情节设计 **4 组自然递进手势**（① 开场前倾+对称抬手点题、② 反问歪头挑眉+双掌轻摊、③ 金句自信展掌+肯定点头、④ 片尾微笑点头+胸前温暖告别手势），严格使用 **整数秒区间 `[s, e]`**（如 `[0, 3]`），**严禁对桌面双手定妆照下发单手高举过头指令**（防吞手），生成后必抽 6 帧验手。
   - **2.0s 开场 + 左下圆框常驻出镜节奏**：全屏真人开场严格控制在 **`2.0s`**，随后立即通过 `PresenterLayer` 丝滑缩进固定左下角圆框（`pip_circle`，`left: 44, top: 752, size: 276`）全程陪伴，避免同屏出现重复真人窗口；主舞台动效全部避开左下安全区（`x ∈ [0, 340], y ∈ [720, 1080]`）。
2. 运行 [vidu_avatar_generate.py](./scripts/vidu_avatar_generate.py)：
   ```bash
   export VIDU_API_KEY="vda_..." # 或一次性存入 ~/.config/vidu/api_key
   python3 scripts/vidu_avatar_generate.py \
     --image ./assets/hero_firstframe.jpg \
     --audio ./build/master_audio.wav \
     --timeline ./vidu_timeline.json \
     --out ./output/presenter_vidu_full.mp4 \
     --remotion-public ./remotion-course/public/presenter_synced.mp4
   ```
   - 自动通过 `POST /tools/v2/files/uploads`（`ssupload`）上传定妆照与 MP3，提交 `POST /ent/s_avatar/offline`（`720p`），轮询下载并无损封装为严格 `30fps CFR` + 48kHz `master_audio.wav`。

**用户确认闸口**：首次使用新形象或新克隆音色时，先用 `qa_contact_sheet.py` 抽 8 帧联系表并让用户抽看数字人毛片，确认自然后再渲染终版。

---

### 阶段 5：Remotion 编辑部质感合成与镜头编排
从 [templates/remotion-kit/](./templates/remotion-kit/) 复制核心组件到 `remotion-course/src/components/`：
- [CraftPrimitives.tsx](./templates/remotion-kit/CraftPrimitives.tsx)：暖纸配色系统、`LineBoilDefs` 逐帧手绘微颤、`PaperTexture`、`WashiTape`、`HandCircle`、`HandArrow`、`CelSparkBurst`、`LineIcon`（杜绝霓虹光效与静态系统 Emoji）。
- [PresenterLayer.tsx](./templates/remotion-kit/PresenterLayer.tsx)：在 `fullscreen`（`1920×1080`）、**固定左下角 `pip_circle`（`276×276`）** 与居中 **`outro_circle`（`460×460`）** 之间丝滑弹簧变形，绝不四角乱跳。
- [FullscreenAROverlay.tsx](./templates/remotion-kit/FullscreenAROverlay.tsx)：左右磨砂玻璃悬浮卡片 + 脑后 3D 景深渐隐虚线弧 + 流动光点，用于 **开场钩子** 与 **中段福利回切**。
- [CircleFollowOutro.tsx](./templates/remotion-kit/CircleFollowOutro.tsx)：爆款 **丝滑圆框关注片尾** —— 暗色径向背景、讲师缩入居中白边圆框、红色 `+` 旋缩放闪变为白底红 `✓` + 双层光晕扩散 + **`点赞加关注`** 从左到右点亮（**默认静音 `playSound = false`**，无笨重鼠标箭头、无杂乱放射线条、无廉价合成叮咚音）。
- [MagnifierCallout.tsx](./templates/remotion-kit/MagnifierCallout.tsx)：**剪映同款圆形玻璃放大镜 + 逐条闪现大字速查卡**（`CircularLoupe` / `BeatPopChecklist` / `SpotlightMagnifier`）。
- [MessageExplosionOverlay.tsx](./templates/remotion-kit/MessageExplosionOverlay.tsx)：**纯代码消息爆炸与通知喷泉组件** —— 3D 透视深色玻璃来电/飞书悬浮窗 + `@杭州沐林` 同款加速 `嘟嘟嘟` 白底气泡铺屏 + 金光扫描线清屏 + `@思宇同学` 同款 iOS 白色通知条抛物线物理喷泉（内联矢量 SVG 图标、0 错字、0 积分、无 `backdropFilter` 闪跳）。

设计准则（详见 [visual-craft-and-choreography.md](./references/visual-craft-and-choreography.md)）：
1. **【Z嗯】黄金开场「人 ↔ 动效」高频交替 + 严禁抽象玄幻隐喻 B-roll（EP.06 复盘固化）**：
   - **严禁开场纯真人连续站桩过久**：单次纯真人镜头严格控在 **`≤ 2.5–3.5s`**！开场前 10 秒必须按子句编排 **「真人出镜 (1.5–2.5s) ↔ 炫酷动效/高能成品视觉冲击 (1.5–2.5s)」乒乓交替快切**（融合推镜、平面坍缩、动效卡片、3D 消息/成品爆切），确保前 3 秒视觉炫酷度与切换密度拉满，每帧仍守**唯一视觉焦点**、入场用 `3–5` 帧干脆「闪现」；
   - **字面秒懂铁律**：办公/软件实操视频**严禁塞入脱离语境的抽象 3D 玻璃/激光/科幻隐喻 B-roll**（观众只会云里雾里）；消息炸屏、弹窗催表、数据卡片等视觉爆点一律用纯代码动效组件（`MessageExplosionOverlay.tsx` / 交互动效舞台）或 `ego-browser` 真实动效成品，0.2 秒看懂；
   - **多张样板/成果图禁止逐张轮播 → 强制「一屏多图动效切入」**：展示 4–10 张效果图/成品图/界面样本时，**严禁一张接一张全屏慢切拖沓轮播**；改用**单屏多图动效聚合展示**（Bento 不对称拼贴网格按节拍飞入、卡片扇形展开、或 3D 瀑布流/矩阵一屏铺开，仅在口播点名某 1–2 个细节时从网格中原位弹出聚焦）；需要看清文字/表格的核心真机步骤仍保持 **`1.0×–1.45×` 舒缓可读**。
2. **立体弹出放大聚光框（Pop-Out Spotlight）+ 瑞士网格四零遮挡**：
   - 录屏采用 **瑞士网格非对称左轨布局**（右侧 `left: 344, top: 44, width: 1528, height: 860` 0 拉伸 16:9 录屏窗 + 左侧 `left: 44` 深色眉标轨与左下 `pip_circle` 上下对齐），彻底杜绝录屏、圆框、角标与底部字幕互相遮挡；
   - 突出具体对话气泡/错误标红/按钮时，**底层压暗至 `32%`，框内高清画面原位弹性立体跃出放大（`1.32×–1.65×`）** + 动态滚动虚线描边 + 贴边大字提示胶囊（**务必先出 10% 网格坐标图实测 `(x%, y%, w%, h%)`**，再抽静帧核验零裁切）；
   - **无头 Chromium 渲染铁律**：大字严禁 `WebkitBackgroundClip: "text"`（会变实心色块）；动态视频上方悬浮胶囊**严禁 `backdropFilter: "blur(...)"` 与弱阻尼 `spring`**（会随底片闪跳抖动），统一用高不透明纯色深底（`rgba(10,12,18,0.94)`）+ 严格截断整数 `interpolate`。
3. **真实暗调工作室零抠像 + 静音圆框收尾**：选用 50mm 真实深色景深工作室定妆照后，直接用 `Songti SC` 衬线巨字排在人物左右安全留白区（顶部细标 `top: 14` 避开头顶，步骤胶囊 `bottom: 208` 压在深色衣领上避开双手），最后 `4.5s` 静音圆框点赞关注收尾。
4. **无黑底描边字幕**：白色粗体 PingFang SC + `2.6px #181614` 外描边（`paintOrder: "stroke fill"`）+ 柔和投影，拒绝厚重黑条遮挡画面。

---

### 阶段 6：5 秒静帧预检 → 1080p 渲染 → 强制视觉质检
1. **全片渲染前先做类型检查与 5 秒关键静帧抽查**：
   ```bash
   cd remotion-course && ./node_modules/.bin/tsc --noEmit
   ./node_modules/.bin/remotion still src/index.ts WorkBuddyCoursePresenter ../build/still_open.png --frame=65
   ./node_modules/.bin/remotion still src/index.ts WorkBuddyCoursePresenter ../build/still_popback.png --frame=765
   ```
   用 `read_file` 肉眼检查静帧，5 秒即可排雷弧线挡头、字幕截断、卡片或圆框遮挡问题。
2. **正式渲染 1080p 30fps 成片**：
   ```bash
   cd remotion-course && ./node_modules/.bin/remotion render src/index.ts WorkBuddyCoursePresenter ../output/final_video.mp4 --concurrency=6 --crf=18
   ```
3. **终版联系表与响度体检**：
   ```bash
   python3 scripts/qa_contact_sheet.py \
     --video ./output/final_video.mp4 \
     --out ./output/qa_final_sheet.jpg \
     --cols 4 --rows 3
   ```
   用 `read_file` 检查 `qa_final_sheet.jpg`，确认：
   - 时长与 `timeline.json` 一致（误差 `±0.1s`），规格 `1920×1080`、`30fps CFR`、`48kHz` 立体声。
   - 平均响度 `mean_volume` 位于 `-19 dB` 至 `-12 dB`（手机端最佳 `-16.5 dB`），峰值 `max_volume <= 0.0 dB` 无削波；若测出偏轻（如 `< -19 dB`），**无需重渲视频**，直接 0.5 秒无损提亮音轨：`ffmpeg -y -i in.mp4 -c:v copy -af "volume=+3.0dB,alimiter=limit=0.92" -c:a aac -b:a 192k out.mp4`。
   - 12 宫格全程无字幕/卡片/圆框重叠。
   - **合规终检**：全片语音、字幕、AR 卡片、横幅、封面均无 `微信 / 留言领资料 / 免费发 / 不收费带走` 等引流敏感词，且发布时提醒用户勾选 **「内容由AI生成」**。

---

### 阶段 7：爆款波普拼贴封面生成与发布套件（锁定 Meta Muse 直出！）
**不要**用 HTML/CSS + macOS 系统字体 `PingFang SC` 拼中文爆款封面，也**严禁在 Muse 临时超时（`NOT_ACCEPTED`）时未经用户同意私自降级成其他生图模型**（会破坏合集主页的深炭黑金光波普视觉统一性！遇到 Muse 报错先重试或汇报用户刷新桥接）。

1. 绑定审核通过的数字人角色图或上指姿态图作为 `reference_asset_id`，锁死五官、眼镜、穿搭与标志性配饰。
2. 套用已实战验证的 [muse_cover_prompt.md](./templates/muse_cover_prompt.md) 爆款封面提示词模板：
   - **比例**：竖屏信息流用 `3:4`（`1344×1792`，适配抖音 / 小红书 / 视频号），横屏同步出 `4:3`（`1792×1344`）或 `16:9`（`2048×1152`）。
   - **视觉层级**：深炭黑放射星芒背景 → 顶部两行超大漫画海报字（第一行纯白黑边白外框，第二行金黄渐变黑边白外框）→ 居中真人讲师上指手势 + **粗白边模切贴纸轮廓** → 左侧 3 条绿勾卖点胶囊 → 右侧悬浮文件夹/AI 图标贴纸 → 左下感叹号爆炸贴（`建议收藏慢学!`，提示词里两行文字间勿写 `/` 斜杠）→ 底部双胶囊标签。
   - **真 PNG 转码 + 逐字核验**：Meta Muse 下载的 `.png` 底层常为 WebP 编码，交付归档前务必用 `ffmpeg -y -i raw.png true.png` 转为真 PNG（并用 `file` 确认 `PNG image data`），再逐字核对每一个汉字笔画与人脸/手部细节，确保 100% 零错字、零乱码、零遮挡。
3. **发布话题标签与 3 分钟漏斗闭环规范**：
   - 输出抖音/小红书/视频号发布文案与话题时，`#` 号与文字之间**必须留空格**（例：`# WorkBuddy # AI办公 # 职场效率`），方便用户一键粘贴自动分割，并提醒发布页勾选 **「自主声明 → 内容由AI生成」**；
   - **配套资料与防吞评闭环**：需要给粉丝发工具/配置时，优先打包成 **单个轻量 `.zip` + 1 张系统 Chrome 无头渲染的高清 3:4 Retina 使用教程图** 放入**抖音原生粉丝群公告**；公开置顶评论**严禁带网址或敏感引流词**，上线后 **3 分钟内务必用小号核验置顶是否可见**，杜绝静默吞评断层。
