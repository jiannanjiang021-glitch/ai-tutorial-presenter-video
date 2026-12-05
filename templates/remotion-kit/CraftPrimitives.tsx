import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Shared Editorial Craft + Cel-Boil + PaperClip Motion Primitives
 * Synthesized from:
 * - heydamir/unslop (warm paper/ink ramps, hairline depth, zero neon/emoji slop)
 * - Vincentwei1021/mg-styles-15 (05-cel-boil line boil on 3s, 06-collage tape/cutout, 19-paperclip stickers)
 * - alexgreensh/anidoodle (deterministic code-drawn SVG strokes that draw themselves)
 */

export const PALETTE = {
  paper: "#F6F1E7",
  paperCard: "#FCF9F2",
  paperMuted: "#EAE1D1",
  ink: "#181614",
  inkStage: "#151412",
  inkCard: "#1F1D1A",
  inkSecondary: "#5A5248",
  inkMuted: "#867D70",
  vermilion: "#E04A2E", // Primary editorial accent
  moss: "#1D7A54",      // Positive / confirmation accent
  ochre: "#C88A1E",     // Warm highlight marker
  hairlineDark: "rgba(246, 241, 231, 0.12)",
  hairlineLight: "rgba(24, 22, 20, 0.14)",
};

export const FONT_SANS = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", -apple-system, sans-serif';
export const FONT_MONO = '"SF Mono", "JetBrains Mono", Menlo, monospace';

/** Stepped 10fps boil seed (30fps / 3 = on-3s hand-drawn line boil) */
export function useBoilStep(stepFrames = 3): number {
  const frame = useCurrentFrame();
  return Math.floor(frame / stepFrames);
}

/** Deterministic SVG filter definitions for living line-boil */
export const LineBoilDefs: React.FC<{ id: string; scale?: number; stepFrames?: number }> = ({
  id,
  scale = 2.6,
  stepFrames = 3,
}) => {
  const step = useBoilStep(stepFrames);
  const seed = (step % 12) + 1;
  return (
    <svg width={0} height={0} style={{ position: "absolute", pointerEvents: "none" }}>
      <defs>
        <filter id={id} x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.025"
            numOctaves={2}
            seed={seed}
            result="noise"
          />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={scale} />
        </filter>
      </defs>
    </svg>
  );
};

/** Subtle print/paper grain + optional editorial dot grid */
export const PaperTexture: React.FC<{ dark?: boolean; dotGrid?: boolean }> = ({
  dark = false,
  dotGrid = true,
}) => {
  const dotColor = dark ? "rgba(246, 241, 231, 0.06)" : "rgba(24, 22, 20, 0.075)";
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      {dotGrid && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `radial-gradient(${dotColor} 1.35px, transparent 1.35px)`,
            backgroundSize: "28px 28px",
          }}
        />
      )}
      <svg
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          opacity: dark ? 0.055 : 0.05,
          mixBlendMode: dark ? "screen" : "multiply",
        }}
      >
        <filter id={dark ? "paper-grain-dark" : "paper-grain-light"}>
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves={3} stitchTiles="stitch" seed={7} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${dark ? "paper-grain-dark" : "paper-grain-light"})`} />
      </svg>
    </div>
  );
};

/** Translucent masking/washi tape strip for tactile collage cards */
export const WashiTape: React.FC<{
  width?: number;
  rotate?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ width = 112, rotate = -3, color = "rgba(224, 201, 152, 0.72)", style }) => (
  <div
    style={{
      position: "absolute",
      width,
      height: 26,
      background: color,
      transform: `rotate(${rotate}deg)`,
      boxShadow: "0 2px 6px rgba(24, 22, 20, 0.12)",
      borderLeft: "2px dashed rgba(24, 22, 20, 0.12)",
      borderRight: "2px dashed rgba(24, 22, 20, 0.12)",
      pointerEvents: "none",
      ...style,
    }}
  />
);

/** Hand-drawn double-loop oval that draws itself + boils like an ink marker (replaces stiff 4px rectangles!) */
export const HandCircle: React.FC<{
  startFrame?: number;
  drawFrames?: number;
  color?: string;
  strokeWidth?: number;
  filterId?: string;
  style?: React.CSSProperties;
}> = ({
  startFrame = 0,
  drawFrames = 18,
  color = PALETTE.vermilion,
  strokeWidth = 6,
  filterId = "boil-circle",
  style,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + drawFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eased = 1 - Math.pow(1 - p, 3);
  const pathLen = 1120;
  return (
    <svg
      viewBox="0 0 400 180"
      preserveAspectRatio="none"
      style={{ position: "absolute", overflow: "visible", pointerEvents: "none", ...style }}
    >
      <path
        d="M 38 36 C 125 6, 315 8, 372 48 C 404 72, 392 142, 330 162 C 235 186, 62 174, 20 132 C -8 102, 16 40, 74 26 C 165 4, 305 16, 366 44"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={pathLen}
        strokeDashoffset={pathLen * (1 - eased)}
        filter={`url(#${filterId})`}
      />
    </svg>
  );
};

/** Hand-drawn curved marker arrow with animated stroke draw + boiling ink */
export const HandArrow: React.FC<{
  startFrame?: number;
  drawFrames?: number;
  color?: string;
  d: string;
  headPoints: string;
  viewBox?: string;
  filterId?: string;
  style?: React.CSSProperties;
}> = ({
  startFrame = 0,
  drawFrames = 14,
  color = PALETTE.vermilion,
  d,
  headPoints,
  viewBox = "0 0 260 160",
  filterId = "boil-circle",
  style,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + drawFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eased = 1 - Math.pow(1 - p, 3);
  const headOp = interpolate(p, [0.72, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pathLen = 460;
  return (
    <svg
      viewBox={viewBox}
      style={{ position: "absolute", overflow: "visible", pointerEvents: "none", ...style }}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={5.5}
        strokeLinecap="round"
        strokeDasharray={pathLen}
        strokeDashoffset={pathLen * (1 - eased)}
        filter={`url(#${filterId})`}
      />
      <polyline
        points={headPoints}
        fill="none"
        stroke={color}
        strokeWidth={5.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={headOp}
        filter={`url(#${filterId})`}
      />
    </svg>
  );
};

/** Hand-drawn expressive underline that sweeps in with subtle line boil */
export const HandUnderline: React.FC<{
  width: number;
  startFrame?: number;
  color?: string;
  filterId?: string;
  style?: React.CSSProperties;
}> = ({ width, startFrame = 6, color = PALETTE.vermilion, filterId = "boil-main", style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eased = 1 - Math.pow(1 - p, 3);
  const len = width * 1.15;
  return (
    <svg
      width={width}
      height={24}
      viewBox={`0 0 ${width} 24`}
      style={{ overflow: "visible", display: "block", ...style }}
    >
      <path
        d={`M 4 15 Q ${width * 0.3} 6, ${width * 0.55} 14 T ${width - 4} 11`}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - eased)}
        filter={`url(#${filterId})`}
      />
    </svg>
  );
};

/** Cel FX energy burst rays on beat hits (05-cel-boil Buck/Giant-Ant signature!) */
export const CelSparkBurst: React.FC<{
  startFrame: number;
  color?: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ startFrame, color = PALETTE.vermilion, size = 140, style }) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local > 18) return null;
  // Quantize to 2s for crisp cel animation rhythm
  const q = Math.floor(local / 2) * 2;
  const t = q / 18;
  const rIn = 18 + t * 44;
  const rOut = 28 + Math.sin(Math.min(1, t * 1.3) * Math.PI * 0.5) * 58;
  const opacity = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
  const rays = [0, 38, 82, 130, 175, 222, 268, 315];
  return (
    <svg
      width={size}
      height={size}
      viewBox="-80 -80 160 160"
      style={{ position: "absolute", pointerEvents: "none", opacity, ...style }}
    >
      {rays.map((deg, idx) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = Math.cos(rad) * rIn;
        const y1 = Math.sin(rad) * rIn;
        const x2 = Math.cos(rad) * (rOut * (idx % 2 === 0 ? 1 : 0.74));
        const y2 = Math.sin(rad) * (rOut * (idx % 2 === 0 ? 1 : 0.74));
        return (
          <line
            key={idx}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={color}
            strokeWidth={idx % 2 === 0 ? 4.5 : 3}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

/** Crisp custom stroke line icons (replaces all AI-slop emojis!) */
export const LineIcon: React.FC<{
  name: "download" | "spark" | "bolt" | "book" | "check" | "clock" | "shield" | "layers" | "play" | "arrow";
  size?: number;
  color?: string;
  strokeWidth?: number;
}> = ({ name, size = 28, color = PALETTE.ink, strokeWidth = 2.1 }) => {
  const common = {
    fill: "none",
    stroke: color,
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      {name === "download" && (
        <>
          <path {...common} d="M12 3v12m0 0l-4-4m4 4l4-4" />
          <path {...common} d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
        </>
      )}
      {name === "spark" && (
        <path {...common} d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" />
      )}
      {name === "bolt" && <path {...common} d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" />}
      {name === "book" && (
        <>
          <path {...common} d="M4 5.5A2.5 2.5 0 016.5 3H20v18H6.5A2.5 2.5 0 014 18.5v-13z" />
          <path {...common} d="M8 7h8M8 11h6" />
        </>
      )}
      {name === "check" && <path {...common} d="M4 12.5l5.2 5.2L20 7" />}
      {name === "clock" && (
        <>
          <circle {...common} cx="12" cy="12" r="9" />
          <path {...common} d="M12 7v5l3.5 2" />
        </>
      )}
      {name === "shield" && (
        <>
          <path {...common} d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
          <path {...common} d="M9.5 12l1.8 1.8 3.6-3.8" />
        </>
      )}
      {name === "layers" && (
        <>
          <path {...common} d="M12 3l9 4.5-9 4.5-9-4.5L12 3z" />
          <path {...common} d="M3 12l9 4.5 9-4.5" />
          <path {...common} d="M3 16.5L12 21l9-4.5" />
        </>
      )}
      {name === "play" && <polygon {...common} points="6,4 20,12 6,20" />}
      {name === "arrow" && <path {...common} d="M5 12h14m0 0l-5-5m5 5l-5 5" />}
    </svg>
  );
};

/** Helper for clean crisp overshoot spring */
export function usePop(delay = 0, stiffness = 190, damping = 14) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { stiffness, damping } });
}
