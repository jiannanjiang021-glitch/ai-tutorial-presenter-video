# Visual Craft & Presenter Choreography Guide

## 1. Anti-AI-Slop Warm Editorial Palette (`CraftPrimitives.tsx`)
Avoid generic neon purple/cyan gradients, glowing dark-mode clichés, and static system emojis. Use flat, tactile print-editorial contrast:
- **Warm Paper**: `#F6F1E7` (canvas) / `#FBF8F2` (cards)
- **Deep Ink**: `#181614` (primary text, hard borders, offset editorial drop-shadows)
- **Vermilion Accent**: `#D94A2A` (warnings, stamps, live hand-drawn circles & arrows)
- **Forest Moss**: `#1F6B4E` (positive outcomes, WorkBuddy / product badges, free credit tags)
- **Warm Ochre**: `#C87A18` (schedules, cron, highlights)
- **Motion craft**: `LineBoilDefs` SVG turbulence quantized to 2–3 frames (`05-cel-boil`), `HandCircle` & `HandArrow` stroke-dashoffset drawing (`anidoodle`), `WashiTape` die-cut card edges (`19-paperclip`), custom stroke `LineIcon`s instead of emojis.

---

## 2. Reference-Proven 3x Fullscreen Presenter Rhythm
Never keep the presenter locked inside a tiny corner box from `0:00` until the end! Use the high-retention 3-beat human presence arc:

| Beat | Typical Window | Presenter Mode | Visual Layer |
| :--- | :--- | :--- | :--- |
| **1. Opening Hook** | `0:00 – 0:04.5` | **`fullscreen`** (`1920×1080`) | `FullscreenAROverlay(mode="opening")`: Left pain-point card + Right payoff card + 3D depth-faded dotted arc + travelling dot |
| **2. Concept & Roadmap** | `0:04.5 – 0:22.8` | **`pip_circle`** (Fixed bottom-left `276×276`) | Editorial warning, `4h → 10m` visual contrast, 3-step blueprint |
| **3. Trust / Giveaway Pop-Back** | `0:22.8 – 0:29.4` | **`fullscreen`** (`1920×1080`) | `FullscreenAROverlay(mode="popback")`: Left handbook card + Right prompt-pack CTA card + overhead arc |
| **4. Real App Live Demo + Recap** | `0:29.4 – 1:25.2` | **`pip_circle`** (Fixed bottom-left `276×276`) | Full-frame Retina screen capture (`96% × 96%`) + smooth zoom/pan + hand-drawn callout circles |
| **5. Sign-Off Circle Follow** | Last `4.5s` | **`outro_circle`** (`460×460` centered white ring) | `CircleFollowBackdrop` + `CircleFollowForeground` (`playSound = false` default): Presenter shrinks into centered live circle, red `+` spin-morphs into crisp white/red `✓` with dual halo ripples + **`点赞加关注`** illuminates left-to-right (zero clunky cursor arrow, zero stick sparks, zero synthetic ding) |

---

## 3. AR Floating Card Safe Zones & 3D Behind-Head Arc
- Keep center horizontal band **`x ∈ [520, 1400]`** completely clear of floating cards so presenter's head, shoulders, and open-hand gestures shine unobstructed.
- Left card: `left: 68, top: 126, width: 416`; Right card: `right: 68, top: 126, width: 424`.
- **Arc overlap fix**: When the presenter's hair crown sits close to top of frame, fade the middle 20% of the quadratic Bezier SVG stroke (`opacity: 0.95 → 0.06 → 0.95` via `<linearGradient>`) and fade the travelling dot when `|dotX - 960| < 180`, creating a convincing 3D pass-behind-the-head illusion.

---

## 4. Fixed Bottom-Left Circular PiP & Live-Demo Anti-Collision
- **Never jump the PiP across 4 corners** — eye tracking hates chasing a bouncing avatar. Anchor permanently at `left: 44, top: 752, width: 276, height: 276, borderRadius: 138` (`objectPosition: "50% 42%"`).
- **Bottom-left UI collision rule**: When demonstrating a control located at the app's bottom-left (e.g., a daily credits badge), keep the PiP anchored and instead **pan the zoomed demo stage toward center-right**:
  ```ts
  transformOrigin: "18% 88%",
  transform: `translate(290px, -145px) scale(1.56)`
  ```
  This puts the target UI element dead-center inside a hand-drawn circle with zero overlap on the circular presenter.

---

## 5. Clean Borderless Outlined Subtitles
Avoid heavy opaque black caption boxes (`rgba(0,0,0,0.92)`). Use crisp outlined typography readable over BOTH warm cream paper and live video:
```css
color: #FFFFFF;
font-size: 40px; /* 45px in hook */
font-weight: 900;
-webkit-text-stroke: 2.6px #181614;
paint-order: stroke fill;
text-shadow: 0 4px 14px rgba(0,0,0,0.78), 0 1px 4px rgba(0,0,0,0.92);
```

---

## 6. High-CTR Viral Pop-Collage Covers (Locked to Meta Muse — NEVER Silent-Fallback!)
Never assemble viral Chinese tutorial covers using HTML/CSS + macOS `PingFang SC`, and **NEVER silently switch to a different image model (e.g. Gemini) when Meta Muse temporarily returns `NOT_ACCEPTED`** — swapping engines breaks series visual consistency across the creator's collection grid! Always retry or ask the user to refresh Muse4AI first. Generate covers **directly with Meta Muse (`muse4ai`)** anchored to the presenter's locked `reference_asset_id`:
- **Format**: `3:4` (`1344×1792`) for Douyin / Xiaohongshu / WeChat Channels; `4:3` (`1792×1344`) or `16:9` (`2048×1152`) for horizontal / Bilibili.
- **Proven Viral Formula** (template in [templates/muse_cover_prompt.md](../templates/muse_cover_prompt.md)):
  1. **Subject**: Same exact real-human presenter centered in lower two-thirds, pointing upward with warm smile, wrapped in a **crisp white die-cut sticker outline** (`8–10px`).
  2. **Top 2-Line Giant Poster Title**: Line 1 bold white comic-display lettering + thick black stroke & white outer contour; Line 2 golden-yellow vertical gradient + thick black stroke & white outer contour. Keep each line short (`5–10` chars) so Chinese characters stay 100% crisp.
  3. **Left 3 Green-Check Benefit Pills**: Dark translucent capsules with thin gold borders and bright green checkmarks (`6–8` chars each).
  4. **Right Floating Stickers**: Yellow folder badge + blue rounded app icon + tiny UI preview card + dotted hand-drawn arrows & tiny pink hearts.
  5. **Bottom Anchors**: Bottom-left comic starburst sticker (`!!` + giveaway hook) + Bottom 2 rounded pills (gold primary badge + dark gold-bordered secondary badge).
- **Mandatory Character & Compliance QA**: Always inspect every generated cover PNG via `read_file` to verify every single Chinese character stroke AND confirm zero Douyin lead-gen risk words (`微信`, `评论区领`, `私信发`, `免费发你`). Prefer high-save value bursts (`建议收藏!`, `零基础必看!`).

---

## 7. EP.02 & EP.03 Post-Mortem — Key-Beat Visual Amplification Rules (`MagnifierCallout.tsx`)
Lessons captured directly from real phone-screen reviews (MANDATORY for all episodes):

1. **Checklist / Cheat-Sheet Lines MUST Pop as Separate Large Cards (`BeatPopChecklist`)**:
   - **Anti-pattern**: Cramming 3 spoken key takeaways into a single `15px` subtitle line inside a side AR card — unreadable on phones!
   - **Rule**: Whenever the presenter recites 2–4 key points in a cheat-sheet beat, pop **dedicated large numbered cards (`≥ 32–36px` bold)** one-by-one synced to the exact spoken timestamps (`timed_lines`) so viewers can read and pause-screenshot effortlessly on mobile.
2. **Jianying-Style Circular Keyword Magnifying Loupe (`CircularLoupe` — DEFAULT PREFERRED!)**:
   - **Anti-pattern**: Huge rectangular popups covering half the screen with a heavy dimmed/darkened backdrop (`SpotlightMagnifier`) look clunky and obscure screen context.
   - **Rule**: At key payoff beats (Play/Run button, red anomaly rows, key report findings), keep the background **100% bright & unobstructed** and pop a sleek **circular glass lens (`CircularLoupe`)** directly over the keyword/button:
     - Diameter: `320–420px`, `borderRadius: "50%"`, subtle curved glass specular highlight, `solid` or `dashed` accent ring (`PALETTE.vermilion` for warnings/buttons, `PALETTE.moss` for results/logs) + compact pill label beside the lens.
     - Zoom: `1.65×–2.4×` computed strictly at **exact `16:9` source aspect ratio** (`innerH = innerW * 9/16`, zero stretch!).
     - Always inspect 1 rendered still per loupe BEFORE full MP4 render to guarantee target keywords sit dead-center inside the circle with zero rim clipping.
3. **One Shot = One Coordinate Space & 0-Stretch Aspect Lock**:
   - Split distinct visual crops into separate `<Sequence>` clips, NEVER share fixed overlay coordinates across layout cuts, keep all screencast containers at exact `16:9` (`1712×963` + `objectFit: "contain"`), and verify zero black bars / zero aspect stretch on pre-render stills!
