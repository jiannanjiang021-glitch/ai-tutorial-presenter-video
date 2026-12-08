# Muse Viral Pop-Collage Cover Prompt Blueprint (3:4 & 16:9)

Use this battle-tested prompt structure with `muse4ai` (`muse_generate`), **always passing `reference_asset_id`** pointing to the approved photorealistic character sheet or cover pose so identity, glasses, outfit, and accessories stay 100% locked.

> **Why Muse Direct > CSS/Remotion**: Muse renders ultra-heavy Chinese comic-poster display typography with 3D strokes, crisp white die-cut sticker outlines around the real-human subject, and cohesive pop-collage lighting — zero amateur system-font look.

---

## Prompt Template (`aspect_ratio: "3:4"`, `1344×1792`)

Replace the `{{PLACEHOLDERS}}` with short, high-CTR Chinese phrases (`5–10` characters per line/pill for 100% zero-typo rendering):

```text
Chinese viral Douyin / Xiaohongshu AI tutorial vertical poster cover (3:4 aspect ratio), high-CTR pop-collage comic sticker graphic design style.

SUBJECT (exact identity match to reference image):
Keep the exact same real-human {{PRESENTER_DESCRIPTION}} from the reference image, waist-up centered in the lower two-thirds of the frame, warmly smiling at the camera while raising one index finger pointing upward toward the big title. Wrap the entire person silhouette in a clean, crisp thick white die-cut sticker outline. Photorealistic natural skin texture, warm studio rim lighting, NOT cartoon, NOT chibi.

BACKGROUND:
Rich deep charcoal-black textured background with subtle radial golden starburst rays, tiny sparkling stars, subtle halftone comic dots in the bottom corners, and playful white hand-drawn dashed curved arrows pointing toward the stickers.

TOP HEADLINE (huge, ultra-bold Chinese comic-poster display typography, slightly dynamic tilt, 100% crisp accurate Chinese characters):
- Line 1 (pure white fill, thick black stroke + outer white sticker border): "{{TITLE_LINE_1}}"
- Line 2 (vibrant golden-yellow vertical gradient fill, thick black stroke + outer white sticker border): "{{TITLE_LINE_2}}"

LEFT SIDE (3 stacked dark rounded pill badges with thin gold borders and bright green circular checkmarks on the left, clean crisp white text):
1. "{{BENEFIT_1}}"
2. "{{BENEFIT_2}}"
3. "{{BENEFIT_3}}"

RIGHT SIDE (floating 3D glossy sticker icons with thick white sticker outlines and tiny pink hearts):
- Bright yellow folder icon labeled "{{RIGHT_BADGE_1}}"
- Vibrant blue rounded square app icon labeled "{{RIGHT_BADGE_2}}"
- Clean miniature software UI window card sticker

BOTTOM LEFT:
Comic yellow-and-white starburst explosion sticker with two red exclamation marks "!!" on top, bold red-orange outlined text inside stacked on two clean lines: line 1 "{{BURST_LINE_1}}", line 2 "{{BURST_LINE_2}}" (no slash character between lines).

BOTTOM CENTER (2 side-by-side rounded pill tags spanning the bottom):
- Left pill (warm golden-yellow fill, bold black text): "{{BOTTOM_TAG_1}}"
- Right pill (dark black fill, golden border, bold warm-gold text): "{{BOTTOM_TAG_2}}"

Clean composition, zero garbled characters, zero watermark, sharp print-ready graphic poster quality.
```

---

## Proven Example Values (`laonai_muse_cover_01.png` / `02.png` — Verified 10/10 Zero-Typo)

- `{{PRESENTER_DESCRIPTION}}`: `70-year-old Chinese grandmother wearing a giant vermilion-red satin ribbon hair bow, tortoiseshell round glasses, cream collared shirt under a forest-green chunky knit cardigan`
- `{{TITLE_LINE_1}}`: `AI老奶手把手`
- `{{TITLE_LINE_2}}`: `WorkBuddy通关课`
- `{{BENEFIT_1}}`: `每天免费领100积分`
- `{{BENEFIT_2}}`: `零代码不用背公式`
- `{{BENEFIT_3}}`: `一句话自动跑表格`
- `{{RIGHT_BADGE_1}}`: `免费AI`
- `{{RIGHT_BADGE_2}}`: `AI`
- `{{BURST_LINE_1}}` / `{{BURST_LINE_2}}`: `建议收藏` 与 `慢学!`（两行叠放，提示词中不写斜杠 `/`；严禁使用 `留言领手册` / `免费发你` 等引流词）

> **4:3 横版封面适配**：保持完全一致的深炭黑金光波普贴纸视觉 DNA，将真人讲师置于画面右三分之一处向左侧大字示意，左侧三分之二依次放顶部双行大字 + 3 条绿勾胶囊 + 左下 `建议收藏慢学!` 爆炸贴 + 底部双胶囊标签。**严禁在 Muse 临时超时时擅自改用其他生图模型。**
- `{{BOTTOM_TAG_1}}`: `保姆级0基础`
- `{{BOTTOM_TAG_2}}`: `避坑全攻略`

## Proven Suspense Headline Formula (EP.06 & EP.07 Verified — NEVER Spoil the Punchline!)
Never put the final payoff/dollar number in the big top headline (e.g. avoid "一张户型图赚三千" — zero curiosity!). Use **Reverse-Psychology Warning + Trailing Ellipsis Suspense** on top, and place concrete proof hooks in the 3 left green-check pills:
- **EP.06 (3:4 3-line)**: `强烈不建议你用` / `WorkBuddy!` / `我怕你受不了...`
- **EP.07 (3:4 3-line)**: `装了WorkBuddy` / `第一件事先装它!` / `不然积分全白烧...`
- **EP.07 (4:3 2-line)**: `装了WorkBuddy先装它!` / `不然积分全白烧...`

## Mandatory Post-Generation QA Checklist
1. Generate 2 candidates and download both PNGs.
2. Inspect every PNG via `read_file` and check **every single Chinese stroke** (title, 3 pills, folder badge, starburst, bottom tags).
3. Verify the face, glasses, clothing, and signature accessory match the video presenter with zero drift.
