import React from "react";
import { OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, PALETTE } from "./CraftPrimitives";

/**
 * Reusable Key-Beat Visual Amplifiers (added from EP.02 mobile-review lessons):
 * 1. SpotlightMagnifier: dims background softly and pops a crisp 2.0x–2.4x zoomed cutout
 *    of a specific screencast region (e.g. red-highlighted Excel rows or report highlights),
 *    so mobile viewers immediately see the exact detail without squinting!
 * 2. BeatPopChecklist: pops 3 large numbered takeaway cards (>=32px bold) one-by-one synced
 *    to spoken timestamps instead of cramming 3 lines into a tiny 15px subtitle.
 */

export interface SpotlightMagnifierProps {
  /** Screencast file inside public/ */
  videoSrc: string;
  /** Optional playbackRate matching the background video */
  playbackRate?: number;
  /** Frame inside the current Sequence when the magnifier pops in */
  startFrame: number;
  /** Zoom factor inside the magnifier window (default: 2.15) */
  zoom?: number;
  /** Normalized focal point (0..100%) inside the source video to magnify */
  focusXPercent: number;
  focusYPercent: number;
  /** Position and dimensions of the floating magnifier card in stage px */
  cardLeft: number;
  cardTop: number;
  cardWidth: number;
  cardHeight: number;
  /** Editorial label stamped on top of the magnifier frame */
  badgeText: string;
  subText?: string;
  accentColor?: string;
  /** Whether to softly dim the background behind the magnifier */
  dimBackground?: boolean;
}

export const SpotlightMagnifier: React.FC<SpotlightMagnifierProps> = ({
  videoSrc,
  playbackRate = 1,
  startFrame,
  zoom = 2.15,
  focusXPercent,
  focusYPercent,
  cardLeft,
  cardTop,
  cardWidth,
  cardHeight,
  badgeText,
  subText,
  accentColor = PALETTE.vermilion,
  dimBackground = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame) return null;

  const localF = frame - startFrame;
  const pop = spring({ frame: localF, fps, config: { damping: 14, stiffness: 185 } });
  const dimOpacity = interpolate(localF, [0, 10], [0, 0.36], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Preserve exact 16:9 source aspect ratio so (focusXPercent, focusYPercent) maps 1:1 with zero cover-crop drift!
  const innerW = Math.max(cardWidth * zoom, cardHeight * zoom * (16 / 9));
  const innerH = innerW * (9 / 16);
  const offsetX = cardWidth / 2 - (focusXPercent / 100) * innerW;
  const offsetY = cardHeight / 2 - (focusYPercent / 100) * innerH;

  return (
    <>
      {dimBackground && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `rgba(24, 22, 20, ${dimOpacity.toFixed(3)})`,
            zIndex: 30,
            pointerEvents: "none",
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          left: cardLeft,
          top: cardTop,
          width: cardWidth,
          zIndex: 42,
          opacity: pop,
          transform: `scale(${(0.84 + 0.16 * pop).toFixed(3)}) translateY(${((1 - pop) * 26).toFixed(1)}px)`,
          transformOrigin: "center center",
          fontFamily: FONT_SANS,
          pointerEvents: "none",
        }}
      >
        {/* Top Loupe Header Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: accentColor,
            color: PALETTE.paperCard,
            padding: "8px 18px",
            borderTopLeftRadius: 14,
            borderTopRightRadius: 14,
            border: `3.5px solid ${PALETTE.ink}`,
            borderBottom: "none",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: PALETTE.paperCard,
                display: "inline-block",
              }}
            />
            <span style={{ fontSize: 22, fontWeight: 900, letterSpacing: 0.6 }}>{badgeText}</span>
          </div>
          <span style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 900, opacity: 0.92 }}>
            {zoom.toFixed(1)}× ZOOM
          </span>
        </div>

        {/* Magnified Live Video Cutout */}
        <div
          style={{
            position: "relative",
            width: cardWidth,
            height: cardHeight,
            overflow: "hidden",
            background: "#FFFFFF",
            border: `3.5px solid ${PALETTE.ink}`,
            borderBottomLeftRadius: subText ? 0 : 14,
            borderBottomRightRadius: subText ? 0 : 14,
            boxShadow: `12px 14px 0 ${accentColor}, 0 26px 64px rgba(0, 0, 0, 0.42)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: offsetX,
              top: offsetY,
              width: innerW,
              height: innerH,
            }}
          >
            <OffthreadVideo
              src={staticFile(videoSrc)}
              playbackRate={playbackRate}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        </div>

        {/* Optional Bottom Explanation Strip */}
        {subText && (
          <div
            style={{
              background: PALETTE.paperCard,
              color: PALETTE.ink,
              padding: "10px 18px",
              fontSize: 19,
              fontWeight: 800,
              border: `3.5px solid ${PALETTE.ink}`,
              borderTop: "none",
              borderBottomLeftRadius: 14,
              borderBottomRightRadius: 14,
              boxShadow: `12px 14px 0 ${accentColor}`,
            }}
          >
            {subText}
          </div>
        )}
      </div>
    </>
  );
};

export interface CircularLoupeProps {
  /** Screencast file inside public/ (must be 16:9) */
  videoSrc: string;
  playbackRate?: number;
  startFrame: number;
  endFrame?: number;
  /** Magnifier zoom factor (default 2.15) */
  zoom?: number;
  /** Source focus point (0..100% inside the 16:9 source video) */
  focusXPercent: number;
  focusYPercent: number;
  /** Optional smooth glide end point (simulates gliding a magnifying glass over keywords) */
  focusXEndPercent?: number;
  focusYEndPercent?: number;
  /** Center position of the circular loupe on the 1920x1080 stage */
  centerX: number;
  centerY: number;
  /** Diameter of the circular glass lens in px (default 340) */
  diameter?: number;
  /** Ring style matching Jianying presets: 'solid' | 'dashed' */
  ringStyle?: "solid" | "dashed";
  accentColor?: string;
  /** Compact editorial callout pill floating neatly beside the lens */
  label?: string;
  labelPlacement?: "top" | "bottom" | "right" | "left";
}

/**
 * Jianying-style Circular Keyword Magnifying Loupe (剪映同款圆形局部放大镜):
 * - Keeps the original background 100% bright and unobstructed (NO dark full-screen dimming!)
 * - Renders a crisp circular glass lens with exact 16:9 aspect-preserved zoom (zero stretch!)
 * - Supports solid or dashed ring + subtle specular glass highlight + optional gentle sweep
 */
export const CircularLoupe: React.FC<CircularLoupeProps> = ({
  videoSrc,
  playbackRate = 1,
  startFrame,
  endFrame,
  zoom = 2.15,
  focusXPercent,
  focusYPercent,
  focusXEndPercent,
  focusYEndPercent,
  centerX,
  centerY,
  diameter = 340,
  ringStyle = "solid",
  accentColor = PALETTE.vermilion,
  label,
  labelPlacement = "bottom",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame || (endFrame !== undefined && frame > endFrame)) return null;

  const localF = frame - startFrame;
  const pop = spring({ frame: localF, fps, config: { damping: 14, stiffness: 195 } });
  const exitOpacity =
    endFrame !== undefined
      ? interpolate(frame, [Math.max(startFrame + 1, endFrame - 8), endFrame], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  // Optional smooth magnifying-glass glide across a keyword/row
  const glideSpan = endFrame !== undefined ? Math.max(24, endFrame - startFrame - 12) : 90;
  const glideT = interpolate(localF, [12, 12 + glideSpan], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const curFocusX = focusXEndPercent !== undefined ? focusXPercent + (focusXEndPercent - focusXPercent) * glideT : focusXPercent;
  const curFocusY = focusYEndPercent !== undefined ? focusYPercent + (focusYEndPercent - focusYPercent) * glideT : focusYPercent;

  // Exact 16:9 video scaled by zoom relative to the 1712x963 stage video size (zero stretch!)
  const baseStageW = 1712;
  const innerW = baseStageW * zoom;
  const innerH = innerW * (9 / 16);
  const offsetX = diameter / 2 - (curFocusX / 100) * innerW;
  const offsetY = diameter / 2 - (curFocusY / 100) * innerH;

  const labelPos: React.CSSProperties =
    labelPlacement === "top"
      ? { left: "50%", bottom: diameter + 14, transform: "translateX(-50%)" }
      : labelPlacement === "right"
      ? { left: diameter + 16, top: "50%", transform: "translateY(-50%)" }
      : labelPlacement === "left"
      ? { right: diameter + 16, top: "50%", transform: "translateY(-50%)" }
      : { left: "50%", top: diameter + 14, transform: "translateX(-50%)" };

  return (
    <div
      style={{
        position: "absolute",
        left: centerX - diameter / 2,
        top: centerY - diameter / 2,
        width: diameter,
        height: diameter,
        zIndex: 48,
        opacity: pop * exitOpacity,
        transform: `scale(${(0.72 + 0.28 * pop).toFixed(3)})`,
        transformOrigin: "center center",
        pointerEvents: "none",
        fontFamily: FONT_SANS,
      }}
    >
      {/* Circular Magnified Glass Lens */}
      <div
        style={{
          position: "relative",
          width: diameter,
          height: diameter,
          borderRadius: "50%",
          overflow: "hidden",
          background: "#FFFFFF",
          border: ringStyle === "dashed" ? `4.5px dashed ${accentColor}` : `5px solid ${accentColor}`,
          boxShadow:
            "0 0 0 4px rgba(255,255,255,0.95), 0 18px 46px rgba(18, 22, 30, 0.38), inset 0 0 18px rgba(0, 0, 0, 0.08)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: offsetX,
            top: offsetY,
            width: innerW,
            height: innerH,
          }}
        >
          <OffthreadVideo
            src={staticFile(videoSrc)}
            playbackRate={playbackRate}
            muted
            style={{ width: "100%", height: "100%", objectFit: "fill" }}
          />
        </div>

        {/* Subtle Curved Glass Lens Highlight */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 28% 22%, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.06) 36%, rgba(0,0,0,0) 64%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Compact Editorial Keyword Pill beside the Lens */}
      {label && (
        <div
          style={{
            position: "absolute",
            ...labelPos,
            whiteSpace: "nowrap",
            background: accentColor,
            color: PALETTE.paperCard,
            fontSize: 20,
            fontWeight: 900,
            letterSpacing: 0.6,
            padding: "7px 18px",
            borderRadius: 99,
            border: `3px solid ${PALETTE.paperCard}`,
            boxShadow: "0 8px 22px rgba(24,22,20,0.32)",
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

export interface BeatCardItem {
  num: string;
  title: string;
  detail: string;
  startFrame: number;
  accent?: string;
}

export const BeatPopChecklist: React.FC<{
  items: BeatCardItem[];
  position?: "left" | "right";
}> = ({ items, position = "right" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        position: "absolute",
        [position]: 56,
        top: 136,
        width: 470,
        display: "flex",
        flexDirection: "column",
        gap: 18,
        zIndex: 88,
        pointerEvents: "none",
        fontFamily: FONT_SANS,
      }}
    >
      {items.map((item) => {
        if (frame < item.startFrame) return null;
        const localF = frame - item.startFrame;
        const pop = spring({ frame: localF, fps, config: { damping: 13, stiffness: 190 } });
        const accent = item.accent || PALETTE.moss;
        return (
          <div
            key={item.num}
            style={{
              background: "rgba(251, 248, 242, 0.96)",
              border: `3px solid ${PALETTE.ink}`,
              borderLeft: `10px solid ${accent}`,
              borderRadius: 16,
              padding: "16px 22px",
              boxShadow: `8px 10px 0 rgba(24, 22, 20, 0.30), 0 16px 36px rgba(0,0,0,0.22)`,
              opacity: pop,
              transform: `translateX(${((1 - pop) * (position === "right" ? 44 : -44)).toFixed(1)}px) scale(${(0.9 + 0.1 * pop).toFixed(3)})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span
                style={{
                  background: accent,
                  color: PALETTE.paperCard,
                  fontFamily: FONT_MONO,
                  fontSize: 18,
                  fontWeight: 900,
                  padding: "3px 10px",
                  borderRadius: 8,
                }}
              >
                {item.num}
              </span>
              <span style={{ fontSize: 32, fontWeight: 900, color: PALETTE.ink, lineHeight: 1.15 }}>
                {item.title}
              </span>
            </div>
            <div style={{ fontSize: 19, fontWeight: 700, color: PALETTE.inkSecondary, marginTop: 8, lineHeight: 1.35 }}>
              {item.detail}
            </div>
          </div>
        );
      })}
    </div>
  );
};
