# Digital Human Pipeline: Muse Hero Portrait + Vidu `vidu-s2` Offline Avatar

## 1. Locked Photorealistic IP & Hero Portrait Generation (Muse `muse4ai` MCP)
1. **Original Character IP Bible (3-View Sheet First)**:
   - When creating a new copyright-safe presenter persona, generate a `2048×1152` **3-view turnaround sheet** (front / 3/4 / side) FIRST and explicitly lock **"documentary real-human portrait photography, true 1:7 adult human head-to-body ratio, natural skin texture, NOT chibi, NOT Q-version, NOT 3D cartoon"** so Muse doesn't drift toward big-headed stylized figures.
   - Once approved, keep its `asset_id` as the permanent `reference_asset_id` for all studio desk heroes and viral covers.
2. **Locked `16:9` (`2048×1152`) Waist-Up Studio Desk Hero Frame**:
   - **Why waist-up with visible hands**: Close-up headshots look robotic and expressionless; waist-up desk framing allows natural posture, subtle hand motion, and expressive sign-off waves.
   - **Framing checklist**:
     - **Studio background choice**: For modern tech/coding/AI showcase episodes, prefer a **real `50mm f/1.8` dark depth-of-field creator studio** (e.g. cobalt-blue left ambient wash + warm amber bokeh shelves + golden hair rim light) so bright editorial serif typography pops natively with zero matting and zero muddy dark overlays; keep neutral warm walls only for cozy/folksy personas (like Grandma IP).
     - Leave `≥ 10–12%` headroom above hair crown (or hair bow/accessories) so top labels sit comfortably.
     - **CRITICAL Hand-Separation Rule (EP.04 Post-Mortem!)**: Prompt explicitly for **`BOTH hands resting naturally and SEPARATELY flat on the wooden desk (NOT clasped or overlapping)`** — clasped/overlapping wrists in the hero frame cause Vidu to swallow one hand into the sleeve during gestures!
     - Record both `asset_id` and `conversation_id` for future episodes & B-roll consistency.

---

## 2. Vidu `vidu-s2` Offline Avatar (`scripts/vidu_avatar_generate.py`)
- **Host & Auth**: Mainland China accounts use `https://api.vidu.cn` (`Authorization: Token <VIDU_API_KEY>`). Check `GET /ent/v2/credits` first — confirm `exclusive_remains` includes `offline_avatar`.
- **Upload workflow (`ssupload`)**:
  1. `POST /tools/v2/files/uploads` with `{"scene": "vidu"}` → returns `{id, put_url}`
  2. `PUT {put_url}` with raw bytes → capture `ETag` response header
  3. `PUT /tools/v2/files/uploads/{id}/finish` with `{"id": id, "etag": etag}` → returns `{"uri": "ssupload:?id=..."}`
- **Task creation**: `POST /ent/s_avatar/offline`
  - `model`: `"vidu-s2"`
  - `image`: `ssupload:?id=...` (hero portrait)
  - `audio`: `ssupload:?id=...` (128k MP3 of full `master_audio.wav` or `voiceover.wav`)
  - `resolution`: `"720p"` (falls back to `"540p"` automatically if needed)
  - `timeline`: **STRICTLY** JSON-stringified `{"actions": [{"text": "...", "time_range": [start, end]}]}` (integer second bounds! Never use `"timeline"` key or `"0.5-3.5"` string ranges, which triggers Vidu `InternalServiceFailure`).
- **Polling**: `GET /ent/v2/tasks/{task_id}/creations` every 5s until `state == "success"`.
- **Proven benchmarks**:
  - Full **90.03s continuous 720p one-shot video**: finished in **148.5s (2.5 min)** for **91 credits (~1 credit/sec)**.
  - Full **145.5s continuous 720p one-shot video** (4 sparse 3-second beats, 91% natural unscripted cadence): finished in **~3.5 min** for **~146 credits** — zero loop seams, zero repetitive mechanical gestures, zero lip-sync box edges!
- **Resolution note**: Vidu offline avatar natively renders `720p` (`1278×720` / `1280×720`); Remotion composites it cleanly onto `1920×1080` alongside native-1080p Retina app capture, AR cards, and captions.
- **Post-normalize**: Always re-mux Vidu's MP4 with original 48kHz studio `master_audio.wav` at exact `30fps CFR` (`-r 30 -crf 16 -pix_fmt yuv420p -shortest`) so Remotion frame timing stays locked to the millisecond.

## 3. Writing Anti-Repetition `timeline` Gesture Scripts (CRITICAL!)
- **NEVER fill 100% of the video with long `time_range` spans (e.g., `[47, 78]`)!** When a single Vidu `action` lasts >5 seconds, `vidu-s2` loops that gesture repetitively and looks robotic.
- **Golden 80/20 Sparse Rule**:
  - Leave **~80–90% of the video unscripted (blank)** — Vidu automatically drives natural, restrained head nods and relaxed breathing/hand micro-motion directly from the audio cadence.
  - Place **only 3–4 short 3-second accent actions** on peak emotional beats:
    - Opening hook (`[0, 3]`): `"raise eyebrows playfully and open both hands briefly while leaning slightly forward"`
    - Mid-video emphasis (`[57, 60]`): `"warm confident smile, gently opening both palms slightly above the wooden desk toward viewer then resting cleanly apart"`
    - Giveaway pop-back (`[115, 118]`): `"warm generous smile, gently opening both palms once toward camera"`
    - Final sign-off (`[end-4, end]`): `"radiant joyful smile, giving one warm friendly wave goodbye"`
- **No Single-Hand High-Lift Trap (EP.04 Post-Mortem!)**:
  - **NEVER** issue a mid-video `"one open hand"` / single-hand high-lift cue on a seated desk portrait (especially if hands are near/overlapping or sleeves are dark) — `vidu-s2` frequently swallows the stationary wrist into the sleeve!
  - Prefer gentle natural head nods / welcoming posture at `[0, 3]`, symmetrical low open-palm gestures above the desk, or leave mid-video beats unscripted so both hands stay 100% anatomically intact. Always spot-check 1 frame per scripted `time_range` before final Remotion render!
