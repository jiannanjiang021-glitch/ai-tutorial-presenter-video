import React from "react";
import { Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_SANS } from "./CraftPrimitives";

/**
 * Sleek 1:1 Reference Viral Circle-Follow Outro (silent by default: playSound = false):
 * - No clunky mouse pointer arrow, cluttered spark sticks, or artificial oscillator dings!
 * - Smooth spin-scale morph of red '+' circle -> blush glow flash -> pure white circle with crisp red '✓'
 * - Dual expanding halo rings + smooth left-to-right light illumination on bold '点赞加关注'
 * - Optional: pass playSound={true} only if you place a real recorded SFX file at public/follow_ding_sfx.wav
 */

export const OUTRO_CIRCLE_BOX = {
  left: 730,
  top: 178,
  size: 460,
};

export const CircleFollowBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: fadeIn,
        zIndex: 75,
        background: "radial-gradient(circle at 50% 42%, #1C1A18 0%, #0D0C0B 60%, #050505 100%)",
        pointerEvents: "none",
      }}
    />
  );
};

export const CircleFollowForeground: React.FC<{
  headline?: string;
  subline?: string;
  playSound?: boolean;
}> = ({
  headline = "点赞加关注",
  playSound = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Synchronized exactly to follow_ding_sfx.wav (whoosh at 0.05s, pop+ding at 1.00s = frame 30!)
  const flipStart = 27;
  const flipMid = 31;

  const badgeIn = spring({ frame: frame - 5, fps, config: { damping: 14, stiffness: 190 } });
  const textIn = spring({ frame: frame - 7, fps, config: { damping: 16, stiffness: 155 } });

  const isChecked = frame >= flipMid;

  // Sleek 3D-like elastic squeeze + spin-morph right on the audio 'Pop-Ding!'
  const badgeScale =
    frame < flipStart
      ? 0.55 + 0.45 * badgeIn
      : frame < flipMid
      ? interpolate(frame, [flipStart, flipMid], [1.0, 0.72], { extrapolateRight: "clamp" })
      : interpolate(
          spring({ frame: frame - flipMid, fps, config: { damping: 11, stiffness: 260 } }),
          [0, 1],
          [0.72, 1.0]
        );

  const plusRotate = interpolate(frame, [flipStart, flipMid], [0, 90], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const checkRotate = interpolate(
    spring({ frame: Math.max(0, frame - flipMid), fps, config: { damping: 13, stiffness: 220 } }),
    [0, 1],
    [-35, 0]
  );

  // Brief soft pink glow flash during exact morph transition (matches reference frame 2!)
  const flashMix =
    frame >= flipStart && frame <= flipMid + 3
      ? interpolate(frame, [flipStart, flipMid, flipMid + 3], [0, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Clean expanding soft ring wave (no messy stick rays!)
  const ringProg = interpolate(frame, [flipMid - 1, flipMid + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ringProg2 = interpolate(frame, [flipMid + 3, flipMid + 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Left-to-right crisp light-up of '点赞加关注' synced to the crystal chime!
  const sweepPct = interpolate(frame, [flipMid - 1, flipMid + 13], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glowIntensity = interpolate(frame, [flipMid, flipMid + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textBounce = isChecked
    ? 1 + 0.045 * Math.sin(Math.min(1, (frame - flipMid) / 11) * Math.PI)
    : 1;

  const badgeSize = 104;
  const badgeCenterX = OUTRO_CIRCLE_BOX.left + OUTRO_CIRCLE_BOX.size / 2;
  const badgeCenterY = OUTRO_CIRCLE_BOX.top + OUTRO_CIRCLE_BOX.size;

  const bgColor = isChecked
    ? flashMix > 0.35
      ? "#FFE4EA"
      : "#FFFFFF"
    : flashMix > 0.35
    ? "#FF8CA5"
    : "#FE2C55";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 95,
        pointerEvents: "none",
        fontFamily: FONT_SANS,
      }}
    >
      {/* Synchronized Studio Whoosh + Crystal Bell Ding SFX */}
      {playSound && <Audio src={staticFile("follow_ding_sfx.wav")} volume={0.95} />}

      {/* Dual Smooth Expanding Halo Ripples on Check */}
      {ringProg > 0 && ringProg < 1 && (
        <div
          style={{
            position: "absolute",
            left: badgeCenterX - badgeSize / 2,
            top: badgeCenterY - badgeSize / 2,
            width: badgeSize,
            height: badgeSize,
            borderRadius: "50%",
            border: "4px solid rgba(254, 44, 85, 0.85)",
            transform: `scale(${(1 + ringProg * 1.15).toFixed(3)})`,
            opacity: (1 - ringProg) * 0.85,
          }}
        />
      )}
      {ringProg2 > 0 && ringProg2 < 1 && (
        <div
          style={{
            position: "absolute",
            left: badgeCenterX - badgeSize / 2,
            top: badgeCenterY - badgeSize / 2,
            width: badgeSize,
            height: badgeSize,
            borderRadius: "50%",
            border: "2.5px solid rgba(255, 255, 255, 0.65)",
            transform: `scale(${(1 + ringProg2 * 1.45).toFixed(3)})`,
            opacity: (1 - ringProg2) * 0.55,
          }}
        />
      )}

      {/* Sleek Bottom-Rim Circular Follow Badge (Red '+' -> Spin Morph -> Crisp White/Red '✓') */}
      <div
        style={{
          position: "absolute",
          left: badgeCenterX - badgeSize / 2,
          top: badgeCenterY - badgeSize / 2,
          width: badgeSize,
          height: badgeSize,
          borderRadius: "50%",
          background: bgColor,
          boxShadow: isChecked
            ? "0 12px 34px rgba(255, 255, 255, 0.22), 0 8px 22px rgba(0, 0, 0, 0.5)"
            : "0 12px 32px rgba(254, 44, 85, 0.52), 0 8px 22px rgba(0, 0, 0, 0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: badgeIn,
          transform: `scale(${badgeScale.toFixed(3)})`,
        }}
      >
        {!isChecked ? (
          <svg
            width="50"
            height="50"
            viewBox="0 0 50 50"
            style={{ transform: `rotate(${plusRotate.toFixed(1)}deg)` }}
          >
            <path d="M 25 10 V 40 M 10 25 H 40" stroke="#FFFFFF" strokeWidth="8.5" strokeLinecap="round" />
          </svg>
        ) : (
          <svg
            width="54"
            height="54"
            viewBox="0 0 54 54"
            style={{ transform: `rotate(${checkRotate.toFixed(1)}deg)` }}
          >
            <path
              d="M 12 28 L 22 38 L 42 16"
              fill="none"
              stroke="#FE2C55"
              strokeWidth="8.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>

      {/* Pure Clean '点赞加关注' with Smooth Left-to-Right White Illumination Sweep */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: OUTRO_CIRCLE_BOX.top + OUTRO_CIRCLE_BOX.size + 84,
          display: "flex",
          justifyContent: "center",
          opacity: textIn,
          transform: `translateY(${(1 - textIn) * 18}px) scale(${textBounce.toFixed(3)})`,
        }}
      >
        <div style={{ position: "relative", display: "inline-block" }}>
          {/* Base muted gray text */}
          <div
            style={{
              fontSize: 78,
              fontWeight: 900,
              letterSpacing: 10,
              color: "rgba(255, 255, 255, 0.28)",
              whiteSpace: "nowrap",
            }}
          >
            {headline}
          </div>
          {/* Crisp luminous white text revealing left-to-right on the ding! */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              fontSize: 78,
              fontWeight: 900,
              letterSpacing: 10,
              color: "#FFFFFF",
              whiteSpace: "nowrap",
              clipPath: `inset(-20% ${(100 - sweepPct).toFixed(1)}% -20% 0%)`,
              textShadow: `0 0 ${(26 * glowIntensity).toFixed(1)}px rgba(255, 255, 255, ${(0.55 * glowIntensity).toFixed(2)})`,
            }}
          >
            {headline}
          </div>
        </div>
      </div>
    </div>
  );
};
