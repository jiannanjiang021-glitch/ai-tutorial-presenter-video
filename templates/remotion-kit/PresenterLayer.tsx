import React from "react";
import { OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE } from "./CraftPrimitives";

export type PresenterPlacement =
  | "fullscreen"
  | "pip_circle"
  | "outro_circle"
  | "hidden";

interface PoseSpec {
  left: number;
  top: number;
  width: number;
  height: number;
  radius: number;
  opacity: number;
  borderW: number;
}

/**
 * Reference-style FIXED bottom-left circular presenter bubble (276×276) that morphs smoothly
 * to/from 1920×1080 fullscreen — never jumping corners! Styled in our warm editorial palette.
 */
const POSES: Record<PresenterPlacement, PoseSpec> = {
  fullscreen: {
    left: 0,
    top: 0,
    width: 1920,
    height: 1080,
    radius: 0,
    opacity: 1,
    borderW: 0,
  },
  pip_circle: {
    left: 44,
    top: 752,
    width: 276,
    height: 276,
    radius: 138,
    opacity: 1,
    borderW: 5,
  },
  outro_circle: {
    left: 730,
    top: 178,
    width: 460,
    height: 460,
    radius: 230,
    opacity: 1,
    borderW: 14,
  },
  hidden: {
    left: 44,
    top: 1120,
    width: 240,
    height: 240,
    radius: 120,
    opacity: 0,
    borderW: 0,
  },
};

export interface PresenterCue {
  startSec: number;
  mode: PresenterPlacement;
}

export const PresenterLayer: React.FC<{
  cues: PresenterCue[];
  useMattedForPip?: boolean;
  videoFile?: string;
}> = ({ cues, useMattedForPip = false, videoFile = "presenter_synced.mp4" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (!cues.length) return null;

  let currIdx = 0;
  for (let i = 0; i < cues.length; i++) {
    if (t >= cues[i].startSec) {
      currIdx = i;
    }
  }
  const prevIdx = Math.max(0, currIdx - 1);
  const currCue = cues[currIdx];
  const prevCue = cues[prevIdx];

  const transitionFrames = Math.max(0, frame - Math.round(currCue.startSec * fps));
  const sp =
    currIdx === prevIdx
      ? 1
      : spring({
          frame: transitionFrames,
          fps,
          config: { damping: 18, stiffness: 120 },
        });

  const fromPose = POSES[prevCue.mode];
  const toPose = POSES[currCue.mode];

  const left = interpolate(sp, [0, 1], [fromPose.left, toPose.left]);
  const top = interpolate(sp, [0, 1], [fromPose.top, toPose.top]);
  const width = interpolate(sp, [0, 1], [fromPose.width, toPose.width]);
  const height = interpolate(sp, [0, 1], [fromPose.height, toPose.height]);
  const radius = interpolate(sp, [0, 1], [fromPose.radius, toPose.radius]);
  const opacity = interpolate(sp, [0, 1], [fromPose.opacity, toPose.opacity]);
  const borderW = interpolate(sp, [0, 1], [fromPose.borderW, toPose.borderW]);

  const introPop = spring({ frame: frame - 3, fps, config: { damping: 14, stiffness: 170 } });
  const scaleMod = currCue.mode === "fullscreen" ? 1 : 0.88 + 0.12 * introPop;

  const isFullscreen = currCue.mode === "fullscreen";
  const isOutroCircle = currCue.mode === "outro_circle";
  const videoSrc = isFullscreen || isOutroCircle || !useMattedForPip ? videoFile : "presenter_matted_warm.mp4";
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.22);

  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        borderRadius: radius,
        opacity,
        transform: `scale(${scaleMod})`,
        transformOrigin: "center center",
        zIndex: isFullscreen ? 80 : isOutroCircle ? 88 : 90,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: radius,
          overflow: "hidden",
          background: PALETTE.paper,
          border:
            borderW > 0.2
              ? `${borderW.toFixed(1)}px solid ${isOutroCircle ? "#FFFFFF" : PALETTE.paper}`
              : "none",
          boxShadow:
            borderW > 0.2
              ? isOutroCircle
                ? `0 26px 70px rgba(0, 0, 0, 0.72), 0 0 0 2px rgba(255, 255, 255, 0.22)`
                : `0 0 0 2.5px ${PALETTE.ink}, 0 0 0 ${(6 + pulse * 3).toFixed(1)}px rgba(217, 74, 42, ${(0.22 + pulse * 0.14).toFixed(2)}), 0 16px 38px rgba(0, 0, 0, 0.42)`
              : "none",
        }}
      >
        <OffthreadVideo
          src={staticFile(videoSrc)}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: isFullscreen ? "50% 48%" : isOutroCircle ? "50% 34%" : "50% 42%",
          }}
        />
      </div>
    </div>
  );
};
