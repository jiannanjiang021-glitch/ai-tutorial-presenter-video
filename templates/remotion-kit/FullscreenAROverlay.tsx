import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, LineIcon, PALETTE } from "./CraftPrimitives";

export type FullscreenARMode = "opening" | "popback" | "signoff";

interface Props {
  mode: FullscreenARMode;
  durationInFrames: number;
}

/**
 * Floating AR / HUD editorial glass cards + curved overhead dotted arc with travelling beacon dot,
 * inspired by reference video's fullscreen presenter intro & pop-back, styled in our warm editorial palette.
 */
export const FullscreenAROverlay: React.FC<Props> = ({ mode, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Gentle exit fade in last 7 frames so transition into circular PiP feels seamless
  const exitOpacity =
    mode === "signoff"
      ? 1
      : interpolate(frame, [Math.max(10, durationInFrames - 8), durationInFrames - 1], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  if (mode === "signoff") {
    const pop = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 165 } });
    const bob = Math.sin(frame * 0.14) * 4;
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 86,
          fontFamily: FONT_SANS,
        }}
      >
        {/* Subtle bottom vignette so borderless white subtitles always pop */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 200,
            background: "linear-gradient(180deg, rgba(24,22,20,0) 0%, rgba(24,22,20,0.58) 100%)",
          }}
        />
        {/* Top-right floating editorial follow CTA card (leaves smiling face + thumbs-up/wave 100% open!) */}
        <div
          style={{
            position: "absolute",
            right: 76,
            top: 84,
            opacity: pop,
            transform: `translateY(${(1 - pop) * 28 + bob}px) scale(${0.92 + 0.08 * pop})`,
            background: "rgba(246, 241, 231, 0.90)",
            backdropFilter: "blur(16px)",
            borderRadius: 18,
            border: `2.5px solid ${PALETTE.ink}`,
            boxShadow: `8px 10px 0 rgba(24, 22, 20, 0.24), 0 18px 40px rgba(0, 0, 0, 0.22)`,
            padding: "20px 26px",
            width: 360,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <span
              style={{
                background: PALETTE.vermilion,
                color: PALETTE.paper,
                fontFamily: FONT_MONO,
                fontSize: 12,
                fontWeight: 900,
                letterSpacing: 1.4,
                padding: "4px 10px",
                borderRadius: 6,
              }}
            >
              EP.01 完结
            </span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 12, fontWeight: 700, color: PALETTE.inkSecondary }}>
              AI 效率实战课
            </span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: PALETTE.ink, lineHeight: 1.2 }}>
            点个关注 · 下节课见
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, color: PALETTE.moss, marginTop: 8 }}>
            下节：专家团 + 定时任务自动出汇报 →
          </div>
        </div>
      </div>
    );
  }

  const isOpening = mode === "opening";
  const kicker = isOpening ? "朋友们！" : "配套资料免费领";
  const kickerSub = isOpening ? "WORKBUDDY ANIMATED COURSE" : "FIELD HANDBOOK + PROMPTS";

  const leftPop = spring({ frame: frame - 5, fps, config: { damping: 14, stiffness: 170 } });
  const rightDelay = isOpening ? 36 : 44;
  const rightPop = spring({ frame: frame - rightDelay, fps, config: { damping: 14, stiffness: 165 } });
  const arcProg = interpolate(frame, [rightDelay - 6, rightDelay + 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Travelling dot along high quadratic Bezier M 482 190 Q 960 -30 1438 190 (passes cleanly near crown & fades behind hair)
  const dotT = interpolate(frame, [rightDelay, durationInFrames - 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p0 = { x: 482, y: 190 };
  const p1 = { x: 960, y: -30 };
  const p2 = { x: 1438, y: 190 };
  const dotX = (1 - dotT) * (1 - dotT) * p0.x + 2 * (1 - dotT) * dotT * p1.x + dotT * dotT * p2.x;
  const dotY = (1 - dotT) * (1 - dotT) * p0.y + 2 * (1 - dotT) * dotT * p1.y + dotT * dotT * p2.y;
  // Fade travelling dot smoothly when passing behind presenter's head center (x in 780..1140)
  const distFromCenter = Math.abs(dotX - 960);
  const dotDepthOpacity = interpolate(distFromCenter, [150, 230], [0.15, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const bobL = Math.sin(frame * 0.11) * 4.5;
  const bobR = Math.sin(frame * 0.11 + 1.4) * 4.5;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 86,
        opacity: exitOpacity,
        fontFamily: FONT_SANS,
      }}
    >
      {/* Subtle top & bottom gradient scrims for crisp readability without muddying presenter */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 150,
          background: "linear-gradient(180deg, rgba(24,22,20,0.42) 0%, rgba(24,22,20,0) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 210,
          background: "linear-gradient(180deg, rgba(24,22,20,0) 0%, rgba(24,22,20,0.62) 100%)",
        }}
      />

      {/* Top-Left Kicker ("朋友们！ ——") matching reference composition */}
      <div
        style={{
          position: "absolute",
          left: 72,
          top: 44,
          display: "flex",
          alignItems: "center",
          gap: 16,
          opacity: leftPop,
          transform: `translateX(${(1 - leftPop) * -20}px)`,
        }}
      >
        <span
          style={{
            fontSize: 38,
            fontWeight: 900,
            color: PALETTE.paper,
            letterSpacing: 1.5,
            textShadow: "0 3px 14px rgba(24,22,20,0.75)",
          }}
        >
          {kicker}
        </span>
        <div style={{ width: 64, height: 3, background: PALETTE.vermilion, borderRadius: 2 }} />
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 14,
            fontWeight: 800,
            color: "rgba(246,241,231,0.88)",
            letterSpacing: 1.6,
            textShadow: "0 2px 8px rgba(0,0,0,0.7)",
          }}
        >
          {kickerSub}
        </span>
      </div>

      {/* Overhead Dotted Arc connecting Left Card -> Right Card (depth-fades behind presenter's head!) */}
      <svg
        width="1920"
        height="420"
        viewBox="0 0 1920 420"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      >
        <defs>
          <linearGradient id={`arc-depth-${mode}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={PALETTE.paper} stopOpacity="0.95" />
            <stop offset="28%" stopColor={PALETTE.paper} stopOpacity="0.85" />
            <stop offset="40%" stopColor={PALETTE.paper} stopOpacity="0.06" />
            <stop offset="60%" stopColor={PALETTE.paper} stopOpacity="0.06" />
            <stop offset="72%" stopColor={PALETTE.paper} stopOpacity="0.85" />
            <stop offset="100%" stopColor={PALETTE.paper} stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path
          d="M 482 190 Q 960 -30 1438 190"
          fill="none"
          stroke={`url(#arc-depth-${mode})`}
          strokeWidth="3.5"
          strokeDasharray="7 11"
          strokeLinecap="round"
          opacity={arcProg}
        />
        {arcProg > 0.15 && (
          <g opacity={arcProg * dotDepthOpacity}>
            <circle cx={dotX} cy={dotY} r={14} fill={PALETTE.vermilion} opacity={0.30} />
            <circle cx={dotX} cy={dotY} r={7.5} fill={PALETTE.paper} stroke={PALETTE.vermilion} strokeWidth={3.5} />
          </g>
        )}
      </svg>

      {/* LEFT FLOATING FROSTED EDITORIAL CARD (clear of presenter center face & hands) */}
      <div
        style={{
          position: "absolute",
          left: 68,
          top: 126,
          width: 416,
          opacity: leftPop,
          transform: `translateY(${(1 - leftPop) * 32 + bobL}px) scale(${0.92 + 0.08 * leftPop})`,
          background: "rgba(246, 241, 231, 0.88)",
          backdropFilter: "blur(18px)",
          borderRadius: 22,
          border: `2.5px solid ${PALETTE.ink}`,
          boxShadow: `9px 11px 0 rgba(24, 22, 20, 0.28), 0 22px 48px rgba(0, 0, 0, 0.25)`,
          padding: "24px 26px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 16,
              background: PALETTE.ink,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              boxShadow: `4px 5px 0 rgba(217, 74, 42, 0.45)`,
            }}
          >
            <LineIcon name={isOpening ? "layers" : "book"} size={38} color={PALETTE.paper} />
          </div>
          <div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 800,
                color: PALETTE.vermilion,
                letterSpacing: 1.4,
              }}
            >
              {isOpening ? "OLD TUTORIALS" : "FIELD HANDBOOK"}
            </div>
            <div style={{ fontSize: 34, fontWeight: 900, color: PALETTE.ink, lineHeight: 1.12, marginTop: 2 }}>
              {isOpening ? "零散文字课" : "新手实战指南"}
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: PALETTE.inkSecondary, marginTop: 4 }}>
              {isOpening ? "东拼西凑 · 难找全流程" : "6 大核心模块 · 图文手把手"}
            </div>
          </div>
        </div>

        <div style={{ height: 1.5, background: "rgba(24,22,20,0.14)", margin: "18px 0 14px" }} />

        {isOpening ? (
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: PALETTE.inkSecondary }}>不是学不会，而是</div>
            <div style={{ fontSize: 36, fontWeight: 900, color: PALETTE.vermilion, marginTop: 2 }}>
              真的很难找全
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 16, fontWeight: 800, color: PALETTE.ink }}>
            <div>01 · 每日免费领 100 积分配置</div>
            <div>02 · 权限红线与目录安全授权</div>
            <div>03 · 专家团 + 定时任务自动跑表</div>
          </div>
        )}
      </div>

      {/* RIGHT FLOATING FROSTED EDITORIAL CARD (WorkBuddy payoff) */}
      <div
        style={{
          position: "absolute",
          right: 68,
          top: 126,
          width: 424,
          opacity: rightPop,
          transform: `translateY(${(1 - rightPop) * 32 + bobR}px) scale(${0.92 + 0.08 * rightPop})`,
          background: "rgba(246, 241, 231, 0.90)",
          backdropFilter: "blur(18px)",
          borderRadius: 22,
          border: `2.5px solid ${PALETTE.moss}`,
          boxShadow: `9px 11px 0 rgba(31, 107, 78, 0.30), 0 22px 48px rgba(0, 0, 0, 0.25)`,
          padding: "24px 26px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <span
            style={{
              background: PALETTE.moss,
              color: PALETTE.paper,
              fontFamily: FONT_MONO,
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: 1.3,
              padding: "4px 12px",
              borderRadius: 999,
            }}
          >
            {isOpening ? "动画级教程" : "100% 免费带走"}
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 12, fontWeight: 800, color: PALETTE.moss }}>
            {isOpening ? "YOUR AI WORK PARTNER" : "PROMPT PACK"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 16,
              background: PALETTE.moss,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              boxShadow: `4px 5px 0 rgba(24, 22, 20, 0.25)`,
            }}
          >
            <LineIcon name={isOpening ? "spark" : "check"} size={38} color={PALETTE.paper} />
          </div>
          <div>
            <div style={{ fontSize: 36, fontWeight: 900, color: PALETTE.ink, lineHeight: 1.08 }}>
              {isOpening ? "WorkBuddy" : "提示词指令库"}
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: PALETTE.inkSecondary, marginTop: 4 }}>
              {isOpening ? "日常办公 · 零代码真机实操" : "30 条办公实操模板 · 直接复制"}
            </div>
          </div>
        </div>

        <div style={{ height: 1.5, background: "rgba(31,107,78,0.18)", margin: "18px 0 14px" }} />

        <div style={{ fontSize: 34, fontWeight: 900, color: PALETTE.moss, lineHeight: 1.15 }}>
          {isOpening ? "整理成了动画片" : "评论区留言「学习」"}
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
          {(isOpening ? ["存下就够", "真机实录", "零基础可学"] : ["不收费", "配套文档", "直接带走"]).map((tag) => (
            <span
              key={tag}
              style={{
                background: "rgba(31, 107, 78, 0.12)",
                color: PALETTE.moss,
                border: `1.5px solid rgba(31, 107, 78, 0.35)`,
                fontSize: 13,
                fontWeight: 800,
                padding: "3px 10px",
                borderRadius: 999,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
