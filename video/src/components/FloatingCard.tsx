import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

type FloatingCardProps = {
  src: string;
  x: number;
  y: number;
  size: number;
  rotate?: number;
  delay?: number;
  bobAmp?: number;
  bobSpeed?: number;
  phase?: number;
};

export const FloatingCard: React.FC<FloatingCardProps> = ({
  src,
  x,
  y,
  size,
  rotate = 0,
  delay = 0,
  bobAmp = 10,
  bobSpeed = 0.045,
  phase = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const pop = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {damping: 14, stiffness: 130, mass: 0.9},
  });

  const bobY = Math.sin(frame * bobSpeed + phase) * bobAmp;
  const microRot = Math.cos(frame * bobSpeed * 0.7 + phase) * 2.2;
  const opacity = interpolate(pop, [0, 0.35, 1], [0, 0.9, 1], {
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(pop, [0, 1], [0.55, 1]);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.2),
        overflow: 'hidden',
        padding: 6,
        background: 'rgba(255, 253, 249, 0.96)',
        border: '1px solid rgba(200, 155, 75, 0.22)',
        boxShadow:
          '0 22px 48px rgba(42, 22, 12, 0.14), 0 6px 14px rgba(42, 22, 12, 0.08)',
        opacity,
        transform: `translate(-50%, -50%) translateY(${bobY}px) rotate(${rotate + microRot}deg) scale(${scale})`,
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          borderRadius: Math.round(size * 0.16),
          display: 'block',
        }}
      />
    </div>
  );
};
