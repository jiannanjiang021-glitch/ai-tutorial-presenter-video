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

### 阶段 0：参考视频拆解（当需要复刻参考片节奏时）
写代码前，先按 **1fps 抽取参考视频前 24 秒** —— 稀疏的整片 16 宫格会漏掉开场高频全屏切换镜头！
```bash
ffmpeg -y -v error -t 24 -i <ref.mp4> -vf "fps=1,scale=480:-1,tile=6x4" -frames:v 1 -q:v 2 ref_opening_24s.jpg
```
开工前先和用户锁定两项核心视觉决策：
1. **配色体系**（默认：暖纸编辑部风 `#F6F1E7` / 墨黑 `#181614` / 朱红 `#D94A2A` / 苔绿 `#1F6B4E`，或按需切换深色科技风）。
2. **出镜编排**（默认：3 次全屏 AR 节点 + 固定左下圆框画中画 + 结尾圆框关注动效）。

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
   - **参考干声原速体检（防双重猛降速）**：零样本克隆会 1:1 复刻参考干声语速！若参考干声原速高达 `~6.0 字/秒`，**切勿既把参考音降到 `0.84×` 又叠 `calm_tempo: 0.91`**（累计 `0.76×` 会拖沓）；实测爆款甜点为参考音轻降 **`0.94×`** + `hook_tempo: 1.04 / calm_tempo: 0.99` + 紧停顿 `hook_line_gap: 0.14 / calm_line_gap: 0.18`。
   - **完整句防断句歧义铁律**：每条 `lines` 必须是**语义完整的独立句**（以句号/问号/感叹号自然收尾，**绝不在逗号、顿号、冒号后跨行硬劈成两次独立 TTS**，否则会产生反常识降调假句号）；每句控制在 `18–32` 字口语顺装大白话，序号一律写 **`第一，…… / 第二，……`**（禁 `一设/二绑/三配完`），避免 10 字连体名词堆砌。
3. 运行增量声音克隆与广播级混音脚本：
   ```bash
   uv run --with mlx-audio --with scipy --with numpy \
     python3 scripts/build_audio_tts.py \
       --storyboard ./storyboard.json \
       --out-dir ./build \
       --remotion-dir ./remotion-course
   ```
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

1. 对齐 `timeline.json` 关键情绪节点编写 **稀疏 3–4 节点反重复 `vidu_timeline.json`**（模板：[vidu_timeline.example.json](./templates/vidu_timeline.example.json)）：
   - **防重复与防吞手核心铁律**：**绝对禁止**拉长单个 `time_range`（>5 秒）或把整条视频填满动作；**严禁对桌面双手定妆照下发 `"one open hand"` 单手高举指令**（易导致另一只手被吞进袖口）。保持 **80–90% 时间留白**，仅在 3–4 个高潮点放 **3 秒对称轻摊手 / 温和点头 / 结尾挥手** 短动作，并对每个动作时间点抽帧验手。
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
- [MagnifierCallout.tsx](./templates/remotion-kit/MagnifierCallout.tsx)：**剪映同款圆形玻璃放大镜 + 逐条闪现大字速查卡** —— **`CircularLoupe`**（默认首选！原画面保持 100% 明亮不压暗，支持实线圆环/虚线圆环、直径 `320–420px`、16:9 零变形等比 `1.65×–2.4×` 放大局部关键字/按钮/标红行）、`BeatPopChecklist`（口播讲到 3 条口诀时按节奏逐条弹出独立大字卡片 `≥32px`，严禁挤进 15px 副标题），以及可选大卡片 `SpotlightMagnifier`。

设计准则（详见 [visual-craft-and-choreography.md](./references/visual-craft-and-choreography.md)）：
1. **高密度快切 + 3 次全屏 + 圆框片尾节奏**：单调白色软件界面**停留 `≤ 3.5s`**即切回全屏真人讲解或穿插 `ego-browser` 实录的**真实动效参考站 B-roll**（`2.0–2.5s/镜`快切）、Muse 2K 首帧→10 秒电影级过场 B-roll 或多成品 `16:9` 蒙太奇；真实暗调工作室直接用 **`Songti SC` 高定衬线体** + 单一电光主色排在人物左右留白区（零抠像原生锐利、去笨重黑框）；最后 4.5 秒静音圆框关注收尾。
2. **短镜头原位推镜放大 vs 密集表格 `CircularLoupe`**：
   - `3–5s` 对话/提示词强调优先用**原画面直接平滑推镜放大**（`scale 1.0 → 1.52`，居中锁定气泡与回复，杜绝空白处飘独立圆框导致同一句话重复与裁字）；密集多列表格/小按钮再启用 **`CircularLoupe`** 圆形透镜。
   - **无头 Chromium 渲染铁律**：大字严禁 `WebkitBackgroundClip: "text"`（会变实心色块）；动态视频上方悬浮胶囊**严禁 `backdropFilter: "blur(...)"` 与弱阻尼 `spring`**（会随底片闪跳抖动），统一用高不透明纯色深底（`rgba(12,14,20,0.92)`）+ 严格截断整数 `interpolate`（落地锁死 `transform: "none"`）。
   - **一镜一坐标铁律**：不同裁剪构图的子片段拆独立 `<Sequence>` 并逐片段抽静帧验证；录屏容器锁死严格 `16:9`（`1712×963` + `objectFit: "contain"`）。
3. **画中画零遮挡**：放大展示软件左下角按钮时，不挪动圆框讲师，而是将放大后的录屏舞台向中右侧平移（`translate(+290px, -145px) scale(1.56)`）。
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
   - 平均响度 `mean_volume` 位于 `-19 dB` 至 `-12 dB`，峰值 `max_volume <= 0.0 dB` 无削波。
   - 12 宫格全程无字幕/卡片/圆框重叠。
   - **合规终检**：全片语音、字幕、AR 卡片、横幅、封面均无 `微信 / 留言领资料 / 免费发 / 不收费带走` 等引流敏感词，且发布时提醒用户勾选 **「内容由AI生成」**。

---

### 阶段 7：爆款波普拼贴封面生成与发布套件（锁定 Meta Muse 直出！）
**不要**用 HTML/CSS + macOS 系统字体 `PingFang SC` 拼中文爆款封面，也**严禁在 Muse 临时超时（`NOT_ACCEPTED`）时未经用户同意私自降级成其他生图模型**（会破坏合集主页的深炭黑金光波普视觉统一性！遇到 Muse 报错先重试或汇报用户刷新桥接）。

1. 绑定审核通过的数字人角色图或上指姿态图作为 `reference_asset_id`，锁死五官、眼镜、穿搭与标志性配饰。
2. 套用已实战验证的 [muse_cover_prompt.md](./templates/muse_cover_prompt.md) 爆款封面提示词模板：
   - **比例**：竖屏信息流用 `3:4`（`1344×1792`，适配抖音 / 小红书 / 视频号），横屏同步出 `4:3`（`1792×1344`）或 `16:9`（`2048×1152`）。
   - **视觉层级**：深炭黑放射星芒背景 → 顶部两行超大漫画海报字（第一行纯白黑边白外框，第二行金黄渐变黑边白外框）→ 居中真人讲师上指手势 + **粗白边模切贴纸轮廓** → 左侧 3 条绿勾卖点胶囊 → 右侧悬浮文件夹/AI 图标贴纸 → 左下感叹号爆炸贴（`建议收藏慢学!`，提示词里两行文字间勿写 `/` 斜杠）→ 底部双胶囊标签。
   - 下载 PNG 后**逐字核对每一个汉字笔画**，确保 100% 零错字、零乱码、人脸零漂移后再交付。
3. **发布话题标签格式规范**：输出抖音/小红书/视频号发布文案与话题时，`#` 号与文字之间**必须留空格**（例：`# WorkBuddy # AI办公 # 职场效率`），方便用户一键粘贴自动分割；并提醒发布页勾选 **「自主声明 → 内容由AI生成」**。
