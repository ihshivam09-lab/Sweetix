import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS} from '../theme';

type AnimatedCursorProps = {
  x: number;
  y: number;
  clickFrame?: number;
  opacity?: number;
};

export const AnimatedCursor: React.FC<AnimatedCursorProps> = ({
  x,
  y,
  clickFrame = -100,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const sinceClick = frame - clickFrame;

  const isPressing = sinceClick >= 0 && sinceClick <= 10;
  const cursorScale = isPressing
    ? interpolate(sinceClick, [0, 4, 10], [1, 0.82, 1])
    : 1;

  const rippleActive = sinceClick >= 0 && sinceClick <= 26;
  const rippleScale = interpolate(sinceClick, [0, 26], [0.25, 2.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rippleOpacity = interpolate(sinceClick, [0, 6, 26], [0, 0.75, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (opacity <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        pointerEvents: 'none',
        opacity,
        zIndex: 40,
      }}
    >
      {rippleActive && (
        <div
          style={{
            position: 'absolute',
            left: -26,
            top: -26,
            width: 52,
            height: 52,
            borderRadius: '50%',
            border: `3px solid ${COLORS.gold}`,
            backgroundColor: 'rgba(200, 155, 75, 0.16)',
            transform: `scale(${rippleScale})`,
            opacity: rippleOpacity,
          }}
        />
      )}
      <svg
        width="38"
        height="42"
        viewBox="0 0 28 32"
        style={{
          transform: `scale(${cursorScale})`,
          transformOrigin: '4px 4px',
          filter: 'drop-shadow(0 8px 14px rgba(18, 8, 4, 0.34))',
        }}
      >
        <path
          d="M3 2L24 14.5L13.5 16.5L9.5 27L3 2Z"
          fill="#1E110C"
          stroke="#FFFDF9"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
