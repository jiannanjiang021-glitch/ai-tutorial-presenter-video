import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS } from "./CraftPrimitives";

export type AppBrand = "feishu" | "dingtalk" | "sheet" | "mail" | "workbuddy";

export interface ExplosionCardItem {
  id: string;
  brand: AppBrand;
  sender: string;
  body: string;
  time?: string;
  urgent?: boolean;
}

/** Crisp inline SVG app icons — razor-sharp at any scale & 3D rotation, zero external raster deps */
const AppBrandIcon: React.FC<{ brand: AppBrand; size?: number }> = ({ brand, size = 44 }) => {
  const r = Math.round(size * 0.25);
  if (brand === "feishu") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
        <rect width="48" height="48" rx={r} fill="#FFFFFF" />
        <path d="M12 14.5L32 9L24.5 23.5L12 14.5Z" fill="#00D6B9" />
        <path d="M12 14.5L24.5 23.5L16 37L12 14.5Z" fill="#3370FF" />
        <path d="M24.5 23.5L37 21L16 37L24.5 23.5Z" fill="#133C9A" />
      </svg>
    );
  }
  if (brand === "dingtalk") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
        <rect width="48" height="48" rx={r} fill="#0089FF" />
        <path
          d="M14 14C20 17 28 19 35 19C34 23 31 26 27 27L31 27L22 38L24 29L18 28C15 26 13 21 14 14Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  if (brand === "sheet") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
        <rect width="48" height="48" rx={r} fill="#10B981" />
        <rect x="11" y="13" width="26" height="22" rx="3" fill="none" stroke="#FFFFFF" strokeWidth="2.6" />
        <line x1="11" y1="20" x2="37" y2="20" stroke="#FFFFFF" strokeWidth="2.2" />
        <line x1="11" y1="27.5" x2="37" y2="27.5" stroke="#FFFFFF" strokeWidth="2.2" />
        <line x1="20" y1="13" x2="20" y2="35" stroke="#FFFFFF" strokeWidth="2.2" />
        <line x1="29" y1="13" x2="29" y2="35" stroke="#FFFFFF" strokeWidth="2.2" />
      </svg>
    );
  }
  if (brand === "mail") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
        <rect width="48" height="48" rx={r} fill="#2563EB" />
        <rect x="10" y="14" width="28" height="20" rx="3.5" fill="none" stroke="#FFFFFF" strokeWidth="2.6" />
        <path d="M11 16L24 26L37 16" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
      <rect width="48" height="48" rx={r} fill="#111827" />
      <circle cx="24" cy="24" r="12" fill="none" stroke="#FFD43B" strokeWidth="3.2" />
      <path d="M19 24.5L22.5 28L29.5 20.5" fill="none" stroke="#FFD43B" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
};

/** Authentic iOS / VisionOS Dark-Glass Incoming Call HUD (Matches Clips 2 & 3!) */
const IncomingCallHud: React.FC<{
  caller: string;
  subtitle: string;
  frame: number;
}> = ({ caller, subtitle, frame }) => {
  const pulse = 1 + 0.07 * Math.sin(frame * 0.45);
  return (
    <div
      style={{
        width: 458,
        background: "rgba(16, 18, 24, 0.94)",
        borderRadius: 34,
        border: "1.5px solid rgba(255, 255, 255, 0.22)",
        padding: "18px 24px",
        boxShadow: "0 24px 58px rgba(0, 0, 0, 0.64), inset 0 1px 0 rgba(255, 255, 255, 0.22)",
        fontFamily: FONT_SANS,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #FF453A 0%, #C81E1E 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              fontSize: 22,
              fontWeight: 900,
              border: "2px solid rgba(255,255,255,0.45)",
            }}
          >
            老
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF", letterSpacing: 0.4 }}>{caller}</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: "rgba(255,255,255,0.68)", marginTop: 2 }}>
              {subtitle}
            </div>
          </div>
        </div>
        <div
          style={{
            padding: "4px 10px",
            borderRadius: 99,
            background: "rgba(255, 69, 58, 0.22)",
            border: "1px solid rgba(255, 69, 58, 0.65)",
            color: "#FF6961",
            fontFamily: FONT_MONO,
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          URGENT
        </div>
      </div>

      {/* 5 authentic iOS Call Pill action circles */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "2px 6px" }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "#34C759",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${pulse.toFixed(3)})`,
            boxShadow: "0 0 20px rgba(52, 199, 89, 0.55)",
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" />
          </svg>
        </div>
        {["M", "V", "S"].map((k) => (
          <div
            key={k}
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ width: 14, height: 14, borderRadius: 4, background: "rgba(255,255,255,0.75)" }} />
          </div>
        ))}
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "#FF3B30",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 18px rgba(255, 59, 48, 0.50)",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </div>
      </div>
    </div>
  );
};

/** Authentic Dark-Glass or Light-iOS Notification Banner (Matches Clips 2, 3, 4!) */
const NotificationBannerCard: React.FC<{
  item: ExplosionCardItem;
  theme: "dark-glass" | "light-ios";
  width?: number;
}> = ({ item, theme, width = 468 }) => {
  const isDark = theme === "dark-glass";
  return (
    <div
      style={{
        width,
        background: isDark ? "rgba(15, 18, 25, 0.94)" : "rgba(252, 253, 255, 0.98)",
        borderRadius: isDark ? 24 : 18,
        border: isDark
          ? `1.5px solid ${item.urgent ? "rgba(255, 212, 59, 0.65)" : "rgba(255, 255, 255, 0.20)"}`
          : "1.5px solid rgba(15, 23, 42, 0.10)",
        padding: "14px 18px",
        display: "flex",
        alignItems: "center",
        gap: 14,
        boxShadow: isDark
          ? "0 22px 52px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.20)"
          : "0 12px 30px rgba(0, 0, 0, 0.28), 0 2px 6px rgba(0, 0, 0, 0.10)",
        fontFamily: FONT_SANS,
      }}
    >
      <AppBrandIcon brand={item.brand} size={46} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <span
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: isDark ? "#FFFFFF" : "#0F172A",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {item.sender}
          </span>
          <span
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: isDark ? "rgba(255,255,255,0.52)" : "rgba(15,23,42,0.48)",
              flexShrink: 0,
            }}
          >
            {item.time ?? "刚刚"}
          </span>
        </div>
        <div
          style={{
            fontSize: 21,
            fontWeight: 700,
            color: isDark ? "rgba(255, 253, 247, 0.94)" : "#1E293B",
            marginTop: 4,
            lineHeight: 1.28,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {item.body}
        </div>
      </div>
    </div>
  );
};

/** Clip 1 (@杭州沐林) Style Flat Crisp White Comment / Message Pill with Protruding Avatar Badge */
const CascadeCommentPill: React.FC<{
  avatarChar: string;
  avatarBg: string;
  text: string;
  fontSize?: number;
}> = ({ avatarChar, avatarBg, text, fontSize = 31 }) => {
  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        background: "#FFFFFF",
        borderRadius: 16,
        padding: "13px 26px 13px 44px",
        boxShadow: "0 10px 28px rgba(0, 0, 0, 0.34), 0 2px 6px rgba(0, 0, 0, 0.14)",
        border: "1.5px solid rgba(15, 23, 42, 0.08)",
        fontFamily: FONT_SANS,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: -24,
          width: 54,
          height: 54,
          borderRadius: "50%",
          background: avatarBg,
          border: "3px solid #FFFFFF",
          boxShadow: "0 4px 14px rgba(0, 0, 0, 0.28)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#FFFFFF",
          fontSize: 22,
          fontWeight: 900,
        }}
      >
        {avatarChar}
      </div>
      <span
        style={{
          fontSize,
          fontWeight: 900,
          color: "#111111",
          whiteSpace: "nowrap",
          letterSpacing: 0.4,
        }}
      >
        {text}
      </span>
    </div>
  );
};

/**
 * MODE A + B COMBINED (Clips 1, 2, 3):
 * Composites directly OVER yoyo学姐's live blue-amber studio video!
 * - First 30 frames: 3D perspective-tilted VisionOS dark-glass Feishu/DingTalk banners + Incoming Call HUD surround her left/right (zero face occlusion!)
 * - Next 42 frames: Accelerating @杭州沐林 "嘟嘟嘟" white message-pill avalanche cascades across the screen with pitch-escalating pop SFX!
 * - Final 10 frames: WorkBuddy golden scan-line sweeps cleanly left-to-right, wiping the chaos!
 */
export const Ep05SpatialCascadeExplosion: React.FC<{
  durationInFrames: number;
  enableAudio?: boolean;
}> = ({ durationInFrames, enableAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Gentle AE-style camera parallax drift
  const camX = interpolate(frame, [0, durationInFrames], [-16, 18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // WorkBuddy golden scanline sweep during final 11 frames
  const sweepStart = Math.max(20, durationInFrames - 11);
  const sweepP = interpolate(frame, [sweepStart, durationInFrames - 1], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Stage 1: 4 curated 3D spatial HUD cards flanking yoyo学姐 (Clips 2 & 3)
  const spatialCards: Array<{
    spawn: number;
    left: number;
    top: number;
    rotY: number;
    rotX: number;
    rotZ: number;
    zDepth: number;
    isCall?: boolean;
    item?: ExplosionCardItem;
  }> = [
    {
      spawn: 1,
      left: 84,
      top: 108,
      rotY: 16,
      rotX: -4,
      rotZ: -2.0,
      zDepth: 70,
      isCall: true,
    },
    {
      spawn: 7,
      left: 1326,
      top: 112,
      rotY: -18,
      rotX: -4,
      rotZ: 1.8,
      zDepth: 80,
      item: { id: "s1", brand: "feishu", sender: "陈总 · 飞书", body: "下周工作安排群整理好了吗?", urgent: true },
    },
    {
      spawn: 13,
      left: 78,
      top: 560,
      rotY: 14,
      rotX: 6,
      rotZ: 1.5,
      zDepth: 55,
      item: { id: "s2", brand: "sheet", sender: "财务部-Lisa", body: "15张多维表格赶紧导成Excel发我!" },
    },
    {
      spawn: 19,
      left: 1320,
      top: 530,
      rotY: -15,
      rotX: 5,
      rotZ: -1.6,
      zDepth: 65,
      item: { id: "s3", brand: "dingtalk", sender: "新同事-小张", body: "姐，工作交接表在哪啊救命!!" },
    },
  ];

  // Stage 2: 16 rapid-fire @杭州沐林 "嘟嘟嘟" white comment pills burying the frame!
  const cascadePills = [
    { c: "陈", bg: "#EF4444", text: "方案调整好了吗???", x: 1120, y: 270, rot: -1.8, fs: 32 },
    { c: "王", bg: "#3B82F6", text: "飞书群消息99+怎么还不回!", x: 165, y: 340, rot: 1.4, fs: 30 },
    { c: "财", bg: "#10B981", text: "经营分析表导不出来!!", x: 1210, y: 405, rot: 2.0, fs: 31 },
    { c: "张", bg: "#F59E0B", text: "今晚能交卷吗???", x: 250, y: 455, rot: -2.1, fs: 33 },
    { c: "李", bg: "#8B5CF6", text: "把上周报表全部汇总发我!", x: 640, y: 125, rot: 1.2, fs: 32 },
    { c: "总", bg: "#DC2626", text: "到公司加班!!!", x: 960, y: 690, rot: -1.5, fs: 36 },
    { c: "周", bg: "#0EA5E9", text: "项目利润算出来没有?", x: 130, y: 225, rot: 1.8, fs: 29 },
    { c: "新", bg: "#14B8A6", text: "新人交接资料急急急!", x: 1180, y: 660, rot: -2.0, fs: 30 },
    { c: "刘", bg: "#E11D48", text: "催款表赶紧拉一下!!", x: 520, y: 745, rot: 1.5, fs: 32 },
    { c: "赵", bg: "#2563EB", text: "同名的两个群都帮我查了!", x: 420, y: 245, rot: -1.2, fs: 30 },
    { c: "孙", bg: "#059669", text: "应用模式导不出怎么办?!", x: 1020, y: 190, rot: 1.9, fs: 30 },
    { c: "吴", bg: "#D97706", text: "老板在会议室等你报表!!", x: 310, y: 615, rot: -1.6, fs: 33 },
    { c: "郑", bg: "#7C3AED", text: "怎么五分钟了还没回消息?", x: 890, y: 505, rot: 1.1, fs: 31 },
    { c: "林", bg: "#EF4444", text: "99+ 未读消息已爆炸!!", x: 560, y: 410, rot: -1.9, fs: 36 },
    { c: "陈", bg: "#0284C7", text: "到底什么时候能下班啊?!", x: 640, y: 580, rot: 1.4, fs: 34 },
    { c: "飞", bg: "#00B894", text: "飞书消息又弹 99+ 条!!!", x: 700, y: 310, rot: -0.8, fs: 37 },
  ];

  const cascadeStart = 24;
  const cascadeSpan = Math.max(18, sweepStart - cascadeStart - 5);

  // Build SFX trigger frames (throttled >= 3f apart so audio stays razor-clean!)
  const sfxFrames: Array<{ f: number; rate: number }> = [];
  spatialCards.forEach((sc, idx) => sfxFrames.push({ f: sc.spawn, rate: 0.95 + idx * 0.04 }));
  let lastSfxF = 19;
  cascadePills.forEach((_, idx) => {
    const prog = idx / Math.max(1, cascadePills.length - 1);
    const sf = Math.round(cascadeStart + Math.pow(prog, 0.72) * cascadeSpan);
    if (sf - lastSfxF >= 3) {
      sfxFrames.push({ f: sf, rate: 1.0 + prog * 0.34 });
      lastSfxF = sf;
    }
  });

  // Micro screen shake on peak avalanche
  const shakeActive = frame >= cascadeStart && frame < sweepStart;
  const shakeX = shakeActive ? Math.round((random(`sx-${frame}`) - 0.5) * 6) : 0;
  const shakeY = shakeActive ? Math.round((random(`sy-${frame}`) - 0.5) * 5) : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 88, overflow: "hidden" }}>
      {/* Synced pitch-escalating "嘟嘟嘟" notification SFX + sweep clear chime */}
      {enableAudio &&
        sfxFrames.map((s, i) => (
          <Sequence key={`pop-${i}`} from={s.f} durationInFrames={10}>
            <Audio src={staticFile("ep05/sfx_msg_pop.wav")} volume={0.34} playbackRate={s.rate} />
          </Sequence>
        ))}
      {enableAudio && (
        <Sequence from={sweepStart} durationInFrames={14}>
          <Audio src={staticFile("ep05/sfx_sweep_clear.wav")} volume={0.42} />
        </Sequence>
      )}

      {/* Masked wrapper wiped cleanly left-to-right by WorkBuddy golden scanline */}
      <AbsoluteFill
        style={{
          clipPath: sweepP > 0 ? `inset(0 0 0 ${sweepP.toFixed(1)}%)` : "none",
          transform: shakeX !== 0 || shakeY !== 0 ? `translate3d(${shakeX}px, ${shakeY}px, 0)` : "none",
          perspective: 1150,
        }}
      >
        {/* Stage 1: 3D Perspective Dark-Glass Floating HUDs (Clips 2 & 3) */}
        {spatialCards.map((sc, idx) => {
          if (frame < sc.spawn) return null;
          const sp = spring({
            frame: frame - sc.spawn,
            fps,
            config: { damping: 14, stiffness: 260, mass: 0.65 },
          });
          const op = interpolate(frame - sc.spawn, [0, 3], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const hingeRotY = sc.rotY + (1 - sp) * (sc.rotY > 0 ? 22 : -22);
          const scScale = 0.72 + 0.28 * sp;
          const parallaxX = camX * (1 + sc.zDepth / 420);

          return (
            <div
              key={`hud-${idx}`}
              style={{
                position: "absolute",
                left: Math.round(sc.left + parallaxX),
                top: sc.top,
                opacity: op,
                transform: `rotateY(${hingeRotY.toFixed(1)}deg) rotateX(${sc.rotX}deg) rotateZ(${sc.rotZ}deg) scale(${scScale.toFixed(3)})`,
                transformOrigin: "center center",
                zIndex: 10 + idx,
              }}
            >
              {sc.isCall ? (
                <IncomingCallHud caller="老板 · Mr.Deadline" subtitle="飞书紧急语音通话..." frame={frame} />
              ) : (
                sc.item && <NotificationBannerCard item={sc.item} theme="dark-glass" width={492} />
              )}
            </div>
          );
        })}

        {/* Stage 2: Accelerating @杭州沐林 "嘟嘟嘟" White Message Pills Cascade (Clip 1) */}
        {cascadePills.map((pill, idx) => {
          const prog = idx / Math.max(1, cascadePills.length - 1);
          const spawnF = Math.round(cascadeStart + Math.pow(prog, 0.72) * cascadeSpan);
          if (frame < spawnF) return null;
          const sp = spring({
            frame: frame - spawnF,
            fps,
            config: { damping: 12, stiffness: 320, mass: 0.55 },
          });
          const op = interpolate(frame - spawnF, [0, 2], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const sc = 0.52 + 0.48 * sp;
          return (
            <div
              key={`pill-${idx}`}
              style={{
                position: "absolute",
                left: pill.x,
                top: pill.y,
                opacity: op,
                transform: `rotate(${pill.rot}deg) scale(${sc.toFixed(3)})`,
                transformOrigin: "center center",
                zIndex: 30 + idx,
              }}
            >
              <CascadeCommentPill
                avatarChar={pill.c}
                avatarBg={pill.bg}
                text={pill.text}
                fontSize={pill.fs}
              />
            </div>
          );
        })}
      </AbsoluteFill>

      {/* WorkBuddy Golden Sweep Scan-Line dissolving all notifications */}
      {sweepP > 0 && sweepP < 99 && (
        <div
          style={{
            position: "absolute",
            left: `${sweepP.toFixed(1)}%`,
            top: 0,
            bottom: 0,
            width: 8,
            background: "#FFD43B",
            boxShadow: "0 0 36px 14px rgba(255, 212, 59, 0.72)",
            zIndex: 95,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * MODE C (Clip 4 — @思宇同学 Style Physicalized White iOS Notification Fountain Eruption!):
 * Pure deterministic closed-form ballistic physics at 1080p:
 * - Stage 1 (0..34f): 4 crisp white iOS Feishu/Sheet/DingTalk banners stack inside a glossy dark obsidian phone/desk frame
 * - Stage 2 (34f..end): 34 authentic white iOS notification bars erupt upward like a geyser with 3D tumble, gravity arcs, and floor bounce piling up!
 * - Zero garbled AI letters — 100% razor-sharp Chinese text + official-grade SVG Feishu/Sheet/DingTalk icons!
 */
export const Ep05FountainBurstStage: React.FC<{
  durationInFrames: number;
  enableAudio?: boolean;
}> = ({ durationInFrames, enableAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerStack: ExplosionCardItem[] = [
    { id: "h1", brand: "feishu", sender: "飞书 · 多维表格", body: "《经营分析》应用模式导出失败，请手动整理!" },
    { id: "h2", brand: "sheet", sender: "财务部 · 紧急催表", body: "15列利润回款表，下午3点前发老板!" },
    { id: "h3", brand: "dingtalk", sender: "运营总监", body: "各部门进度表合并一下，今天必须交!" },
    { id: "h4", brand: "feishu", sender: "新同事-小张", body: "工作交接底表在哪里？群里翻不到啊!" },
  ];

  const fountainTemplates: ExplosionCardItem[] = [
    { id: "t1", brand: "feishu", sender: "飞书多维表格", body: "经营分析表（应用模式）导出受限" },
    { id: "t2", brand: "sheet", sender: "项目汇总.xlsx", body: "8个重点项目利润待核对" },
    { id: "t3", brand: "feishu", sender: "飞书群消息", body: "下周工作安排群 99+ 未读" },
    { id: "t4", brand: "dingtalk", sender: "钉钉待办", body: "本周财务洞察报表催交!!" },
    { id: "t5", brand: "sheet", sender: "项目回款记录", body: "催款告急：6笔应收账款待更新" },
    { id: "t6", brand: "mail", sender: "部门邮箱", body: "Re: 请把最新底表重新发一份" },
    { id: "t7", brand: "feishu", sender: "飞书 · 陈总", body: "公司经营现状汇总发我看看" },
    { id: "t8", brand: "sheet", sender: "交接清单表", body: "新人入职核心数据打包需求" },
  ];

  const burstStart = 34;
  const tileCount = 34;

  const sfxFrames: Array<{ f: number; rate: number }> = [
    { f: 3, rate: 0.96 },
    { f: 11, rate: 1.02 },
    { f: 19, rate: 1.08 },
    { f: 27, rate: 1.15 },
  ];
  for (let i = 0; i < 14; i++) {
    sfxFrames.push({ f: burstStart + i * 4, rate: 1.05 + i * 0.028 });
  }

  // Subtle camera punch-in during Stage 1 lockscreen build -> slight pull-back during geyser eruption
  const camScale =
    frame < burstStart
      ? interpolate(frame, [0, burstStart], [0.96, 1.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(frame, [burstStart, burstStart + 14], [1.06, 1.0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const badgeP = interpolate(frame, [4, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 50% 62%, #131B2E 0%, #080B13 65%, #040509 100%)",
        overflow: "hidden",
      }}
    >
      {enableAudio &&
        sfxFrames.map((s, idx) => (
          <Sequence key={`fsfx-${idx}`} from={s.f} durationInFrames={10}>
            <Audio src={staticFile("ep05/sfx_msg_pop.wav")} volume={0.30} playbackRate={s.rate} />
          </Sequence>
        ))}

      {/* Subtle architectural desk perspective grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,212,59,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,212,59,0.04) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <AbsoluteFill
        style={{
          transform: `scale(${camScale.toFixed(4)})`,
          transformOrigin: "50% 56%",
          perspective: 1200,
        }}
      >
        {/* Glossy Dark Obsidian Workspace Dock / Phone Frame in center-bottom */}
        <div
          style={{
            position: "absolute",
            left: 636,
            top: 165,
            width: 648,
            height: 760,
            borderRadius: 46,
            background: "linear-gradient(180deg, #101420 0%, #090B12 100%)",
            border: "5px solid rgba(255, 255, 255, 0.22)",
            boxShadow:
              frame >= burstStart
                ? "0 0 90px rgba(52, 211, 153, 0.28), 0 36px 90px rgba(0, 0, 0, 0.85)"
                : "0 36px 90px rgba(0, 0, 0, 0.85)",
            padding: "28px 34px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            overflow: "hidden",
          }}
        >
          {/* Authentic lockscreen clock header */}
          <div style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, color: "rgba(255,255,255,0.55)" }}>
            12月7日 · 星期一
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 68,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: 2,
              lineHeight: 1.05,
              marginBottom: 22,
            }}
          >
            19:37
          </div>

          {/* Stage 1: 4 crisp white iOS banners stacking down the lockscreen */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14, width: "100%" }}>
            {headerStack.map((item, idx) => {
              const sf = 3 + idx * 8;
              if (frame < sf) return null;
              const sp = spring({
                frame: frame - sf,
                fps,
                config: { damping: 14, stiffness: 280, mass: 0.6 },
              });
              const ty = Math.round((1 - sp) * -28);
              return (
                <div
                  key={item.id}
                  style={{
                    opacity: interpolate(frame - sf, [0, 3], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    }),
                    transform: `translate3d(0, ${ty}px, 0) scale(${(0.88 + 0.12 * sp).toFixed(3)})`,
                  }}
                >
                  <NotificationBannerCard item={item} theme="light-ios" width={570} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Stage 2: 34 Physicalized White iOS Notification Cards Erupting Outward Like a Geyser! */}
        {frame >= burstStart &&
          Array.from({ length: tileCount }).map((_, i) => {
            const spawnF = burstStart + Math.floor(i * 1.9);
            if (frame < spawnF) return null;
            const dt = (frame - spawnF) / fps;
            const tmpl = fountainTemplates[i % fountainTemplates.length];

            // Deterministic seeded ballistic trajectory from phone center (960, 560)
            const r1 = random(`vx-${i}`);
            const r2 = random(`vy-${i}`);
            const r3 = random(`rz-${i}`);
            const r4 = random(`ry-${i}`);
            const r5 = random(`fl-${i}`);

            const vx = (r1 - 0.45) * 1580; // wide fountain fan balanced away from bottom-left PiP
            const vy = -(780 + r2 * 640); // forceful upward eruption
            const gravity = 2150;
            const originX = 770 + (r3 - 0.5) * 120;
            const originY = 480;
            const floorY = 740 + r5 * 190;

            const x = originX + vx * dt;
            const rawY = originY + vy * dt + 0.5 * gravity * dt * dt;
            const y = rawY > floorY ? floorY - Math.min(48, (rawY - floorY) * 0.18) : rawY;

            const rotZ = (r3 - 0.5) * 34 + (r1 - 0.5) * 28 * Math.min(dt, 0.85);
            const rotY = (r4 - 0.5) * 38;
            const rotX = (r2 - 0.5) * 22;
            const sc = interpolate(frame - spawnF, [0, 5], [0.42, 0.86 + r5 * 0.18], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const op = interpolate(frame - spawnF, [0, 2], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            return (
              <div
                key={`tile-${i}`}
                style={{
                  position: "absolute",
                  left: Math.round(x),
                  top: Math.round(y),
                  opacity: op,
                  transform: `rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${sc.toFixed(3)})`,
                  transformOrigin: "center center",
                  zIndex: 20 + i,
                }}
              >
                <NotificationBannerCard item={tmpl} theme="light-ios" width={450} />
              </div>
            );
          })}
      </AbsoluteFill>

      {/* Top-right Z嗯 punchline stamp */}
      <div
        style={{
          position: "absolute",
          top: 34,
          right: 42,
          zIndex: 82,
          background: "rgba(10, 12, 18, 0.94)",
          border: "2px solid #34D399",
          borderRadius: 16,
          padding: "13px 24px",
          boxShadow: "0 18px 44px rgba(0, 0, 0, 0.65)",
          opacity: badgeP,
          fontFamily: FONT_SANS,
        }}
      >
        <div
          style={{
            fontFamily: '"Songti SC", "STSong", Georgia, serif',
            fontSize: 36,
            fontWeight: 900,
            color: "#34D399",
            letterSpacing: 1.2,
          }}
        >
          再多复杂报表也不怕!
        </div>
        <div style={{ fontSize: 17, fontWeight: 700, color: "#FFFDF7", marginTop: 4 }}>
          WorkBuddy 一句话穿透底表全导出
        </div>
      </div>

      {/* Bottom caption legibility fade */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 175,
          background: "linear-gradient(180deg, rgba(7,9,16,0) 0%, rgba(7,9,16,0.78) 100%)",
          pointerEvents: "none",
          zIndex: 84,
        }}
      />
    </AbsoluteFill>
  );
};
