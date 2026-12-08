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
2. **Short-Clip Direct In-Place Zoom vs. Dense-UI `CircularLoupe` (EP.04 Refinement!)**:
   - **Anti-pattern A**: Huge rectangular darkened popups (`SpotlightMagnifier`) feel heavy and dim the screen.
   - **Anti-pattern B (EP.04 Post-Mortem!)**: Placing a floating `CircularLoupe` in empty whitespace *below/beside* a chat bubble duplicates the exact same sentence twice on screen and clips half the text inside the circle.
   - **Split Rule**:
     - **3–5s chat/prompt highlights (DEFAULT for fast cuts)**: Do a **direct in-place smooth camera zoom** on the actual screencast container (`scale 1.0 → 1.52`, `transformOrigin: "50% 24%"` centered across both the user prompt bubble and AI reply) + a tiny non-overlapping top-left pill — zero duplicate text, zero clipped words, 100% clean!
     - **Dense multi-column spreadsheets / tiny toolbar buttons**: Use **`CircularLoupe`** (`320–420px`, exact `16:9` aspect zoom `1.65×–2.2×`, bright unobstructed background), locked steadily on target keywords (never gliding across empty white space!) and verified via 1 pre-render still.
3. **One Shot = One Coordinate Space & 0-Stretch Aspect Lock**:
   - Split distinct visual crops into separate `<Sequence>` clips, NEVER share fixed overlay coordinates across layout cuts, keep all screencast containers at exact `16:9` (`1712×963` + `objectFit: "contain"`), and verify zero black bars / zero aspect stretch on pre-render stills!

---

## 8. EP.04 Post-Mortem — Luxury Dark-Studio Zero-Matting Typography, Fast-Cut B-Roll & Headless Chromium Invariants

1. **Zero-Matting Real Dark Studio + Luxury `Songti SC` Serif Framing (Preferred over Beige Wall + Dark Vignette + Alpha Cutout)**:
   - **Why avoid darkening a pale beige wall**: Layering a translucent black gradient over beige turns the wall muddy grey-brown; adding a transparent WebM foreground cutout also risks 0.4s double-person ghosting during `pip_circle → fullscreen` transitions and softens hair rim light.
   - **Verified Upgrade**: Generate a real `50mm f/1.8` dark depth-of-field studio hero portrait via Muse (`reference_asset_id`), **skip dark wall vignettes and skip matting completely**, and place oversized high-fashion Chinese Serif typography (**`"Songti SC", "STSong", Georgia, serif`** in luminous ivory `#FFFDF7` or champagne gold `#FFE07D` with soft dark shadow) cleanly in the left/right negative space flanking the presenter. Drop chunky black-bordered corner boxes in favor of ultra-minimal dark hairline capsules — 100% native sharpness, zero ghosting, and 2× faster renders!
   - *(If true Text-Behind-Person hair occlusion is specifically requested on a pale wall, delay the foreground alpha layer fade-in by `14` frames on `pip_circle → fullscreen` transitions so `PresenterLayer` finishes morphing first with zero double-person ghosting.)*
2. **High-Density Visual Pacing (Never Hold a Static White App Screen > 3.5s!)**:
   - Keep plain white chat/software screens to **`2.5–3.5s` brisk flashes** (sped up `2.5×–3.2×` as needed to show typing → send → reply), then **immediately cut back to fullscreen presenter** (with 3 compact step pills) or **real live motion-library B-roll** captured via `ego-browser` (e.g., `Unicorn Studio`, `React Bits`, `Design Spells` cut every `2.0–2.5s`) and full-bleed `16:9` showcase montages (`2.5–3.2s` per site).
3. **Headless Chromium Remotion Rendering Invariants (MANDATORY — Prevents Solid Color Boxes & Shimmering/Jumping Pills!)**:
   - **NEVER use `WebkitBackgroundClip: "text"` on dynamically switching headlines**: Headless Chromium occasionally fails to repaint the clip mask and renders a solid orange/gold rectangle! Always use crisp solid `color` + `textShadow` (or vector SVG `<text>`).
   - **NEVER use `backdropFilter: "blur(...)"` or under-damped `spring()` on floating pills/badges over moving `<OffthreadVideo>`**: Chromium resamples backdrop blur frame-by-frame against the moving video underneath, causing pills to visibly shimmer/jump! Replace with high-opacity solid dark glass (`rgba(12, 14, 20, 0.90–0.92)`) and strictly clamped integer `interpolate` (`Math.round(...)`, settling to `transform: "none"` within 10 frames so badges stay 100% rock-solid).
4. **Cross-Skill Visual Synergies (`kinetic-motion-web` → Video B-Roll & Quiet-Luxury Taste)**:
   - **Muse 2K Keyframe → 10s Cinema B-Roll**: When an episode needs watermark-free luxury product/concept B-roll, follow `kinetic-motion-web`'s Track D formula: generate a clean 16:9 2K keyframe via `muse_generate(kind="image")`, animate a 10s clip via `muse_generate(kind="video", reference_asset_id=...)` **explicitly directing the final 3-second settled hero state**, then drop straight into Remotion as crisp B-roll.
   - **Quiet-Luxury Restraint for Data/Tech Cards**: Pair generous negative space with **at most 1 signature electric accent** (zero rainbow neon slop), high-contrast serif headlines (`Songti SC` / `Instrument Serif`), and `10–11px` uppercase monospace telemetry (`JetBrains Mono`).
   - **Reusable Local 60fps Showcase Reels**: Existing local showcases (`/cinema`, `/aura`, `/coca-cola`, `/` in `kinetic-motion-web`, especially `/cinema` `AUTO PLAY` and `?demo=1` clean mode) provide instant zero-cost 16:9 showcase footage for AI web/design episodes.

---

## 9. EP.05 Post-Mortem — 【Z嗯】 Spatial Editing, Pop-Out Magnified Spotlights, Pure-Code Message Explosions & Anti-Abstract-B-Roll Iron Law

Hard-won creative & engineering upgrades distilled from EP.05 (v1 → v4) real-viewer reviews + 6 viral Douyin teardowns:

1. **NEVER Insert Abstract Sci-Fi Metaphor B-Roll in Practical Office/Software Videos**:
   - **Anti-pattern (EP.05 v1)**: Generating abstract floating glass tiles or molten-gold lasers piercing frosted walls via AI video makes viewers confused ("云里雾里 — what does a glowing glass brick have to do with Feishu?").
   - **Iron Law**: Every cut and visual gag MUST be **100% literal and self-explanatory within 0.2 seconds** (real app UI, real workplace notifications/calls/spreadsheets, or literal relatable workplace scenes). Reserve abstract cinema B-roll strictly for luxury product/web-design showcases (like EP.04).
2. **Pure-Code `<MessageExplosionOverlay />` Beats AI Video for Notification/Popup Storms (`templates/remotion-kit/MessageExplosionOverlay.tsx`)**:
   - **Why**: AI video turns "message explosion" into plastic 3D `99+` coin spam or garbled English logos. Pure Remotion React + inline SVG app icons (`Feishu`, `DingTalk`, `Sheet`, `Mail`, `Incoming Call`) delivers razor-sharp Chinese workplace copy (`"方案调整好了吗?"`, `"到公司加班!!!"`), 0 credits, 60fps determinism, and audio-locked `"嘟嘟嘟"` pitch-escalating pop SFX + golden WorkBuddy scan-line clear!
   - **Two battle-tested modes**:
     - `Ep05SpatialCascadeExplosion`: Composites directly over the live studio presenter — 4 perspective-tilted (`rotateY ±16°`) dark-glass VisionOS banners & pulsing incoming-call HUD flanking her without covering her face, escalating into 16 rapid-fire `@杭州沐林` white comment pills + golden sweep wipe.
     - `Ep05FountainBurstStage`: `@思宇同学`-style dark lockscreen stacking 4 crisp light-mode iOS banners, followed by 34 deterministic ballistic white iOS notification tiles erupting upward in a 3D tumbling geyser with floor pile-up.
   - *(Compliance reminder: Use Feishu / DingTalk / Sheet / Mail icons and copy; avoid putting `微信` text on screen to stay 100% clean under Douyin OCR audits.)*
3. **【Z嗯】 Golden 3-Second Spatial Grammar + Single Focal Point Discipline**:
   - Drive attention in the first `0–7s` through crisp spatial state changes mapped clause-by-clause to speech (NOT frantic unrelated cuts):
     1. **Suspense Slow Zoom (`1.00× → 1.13×`)** + 4-frame flash-in (`闪现`) flanking `Songti SC` headline;
     2. **Plane Collapse (`scale ~0.62`, white-bordered rounded card on dark architectural grid)** + popping negative-space stickers (`99+`, `7小时?!`);
     3. **Literal Visual Climax** (pure-code 3D HUD + `"嘟嘟嘟"` cascade + golden sweep);
     4. **Full-Bleed Hero Return** (`摸鱼神技` + flash-in `先点赞 / 再收藏`).
   - Keep **ONLY ONE visual focus per frame**; use snappy `3–5` frame flash-in entrances instead of sluggish 20-frame fades.
4. **Swiss-Grid Asymmetric Left-Rail Layout + Pop-Out Magnified Spotlight Loupe (`1.32×–1.65×`)**:
   - **Never over-chop real software proofs**: Reserve the `≤ 3.5s` cap for dull static screens. When viewers actually need to read a prompt, AI reply, or multi-column Excel table, hold a smooth **`1.0×–1.45×` readable pace** so viewers absorb the payoff effortlessly.
   - **Zero-overlap 16:9 Swiss-grid stage**: Mount the 0-stretch screen window at `left: 344, top: 44, width: 1528, height: 860` and stack the step/telemetry badge in the left obsidian rail (`left: 44, top: 44, width: 276`) directly above `pip_circle` (`left: 44, top: 752`) — yielding guaranteed zero collision with `pip_circle`, bottom captions (`y >= 980`), and app toolbars.
   - **Pop-Out Magnified Spotlight (Superior to Flat 1.0× Dim-Mask)**: Dim the base screen to `32%` (`rgba(6,8,14,0.68)`), and render an independent clamped magnified cutout window (`cardW = pw * z`, `cardH = ph * z`, inner `<OffthreadVideo>` sized `stageW * z × stageH * z` centered on `(cx, cy)`) that pops smoothly from **`1.0× → 1.32×..1.65×`** with deep 3D shadow and animated dashed border!
   - **Mandatory 10% Coordinate-Grid Measurement**: Before hardcoding any Spotlight `(x%, y%, w%, h%)`, render a quick 10% yellow coordinate grid over the exact `1528×860` contained frames and inspect via subagent so every dashed box hugs its target with zero clipping!
5. **Presenter Framing Clearance Invariants**:
   - Top hairline capsule on dark-studio fullscreen shots: `top: 14, padding: "6px 20px"` (clears hair crown cleanly).
   - Floating 3-step pills during presenter return: `bottom: 208` (floats over dark chest/sweater, keeping both desk hands 100% unobstructed).

---

## 10. EP.06 Post-Mortem — High-Impact Opening Alternation & Single-Screen Multi-Image Bento Motion Showcases

Distilled from real-viewer review of EP.06 (MANDATORY starting EP.07+):

1. **Opening Hook MUST Alternate `Presenter ↔ High-Impact Motion Graphics` (NEVER Hold Static Talking-Head > 3.5s!)**:
   - **Anti-pattern (EP.06)**: Keeping the fullscreen presenter talking for 7–10s straight before the first kinetic visual drop makes the opening feel sluggish and visually plain, even with dry-voice suspense.
   - **Iron Law**: Cap every uninterrupted opening presenter shot at **`≤ 2.5–3.5s`**. Choreograph the first 10 seconds as a crisp **ping-pong alternation** between live presenter and punchy kinetic visuals:
     - `0.0–2.2s`: Fullscreen presenter fires hook + bold kinetic typography punch;
     - `2.2–4.5s`: **Full-frame kinetic motion cut** (flash-reveal of the hero result / animated Bento teaser / 3D kinetic typography / interactive UI card impact — literal and unmistakable in 0.2s);
     - `4.5–6.8s`: Quick presenter cut-back to deliver the twist/payoff line;
     - `6.8s+`: Transition into crisp motion/product stage (`pip_circle` or full-bleed motion).
2. **Multi-Sample / Gallery Showcases MUST Use Single-Screen Motion Cut-Ins (NEVER Draggy Sequential Slideshows!)**:
   - **Anti-pattern (EP.06)**: Showing 6–10 interior renders or sample outputs one-by-one full-screen in a linear slideshow drags the pacing and causes mid-video drop-off.
   - **Iron Law**: Whenever showcasing `4–10` related images, renders, UI screens, or portfolio samples, assemble them **within a single screen via dynamic motion choreography**:
     - **Staggered Bento Grid Fly-In**: 4–8 tiles snap into a clean asymmetric editorial grid (`3–5` frame staggered spring/clamped slide-ins synced to voice beats) so the entire batch hits the viewer at once with massive perceived value;
     - **3D Fan / Card Deck Spread or Multi-Track Ribbon**: Cards fan out or glide in opposing horizontal/vertical tracks within one unified canvas;
     - **In-Place Spotlight Pop**: Only zoom/expand `1–2` specific hero tiles from the grid when the voiceover explicitly calls out a concrete detail (e.g., an exact room or UI feature), then snap straight into the next beat — cutting showcase drag by 50–65% while looking 2× more cinematic.
