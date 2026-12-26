import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAPTION_SEGMENTS} from '../captions';
import {COLORS, FONTS} from '../theme';

export const CaptionBar: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const nowMs = (frame / fps) * 1000;

  const segment = CAPTION_SEGMENTS.find(
    (s) => nowMs >= s.startMs && nowMs <= s.endMs
  );

  if (!segment) {
    return null;
  }

  const segStartFrame = Math.round((segment.startMs / 1000) * fps);
  const segEndFrame = Math.round((segment.endMs / 1000) * fps);
  const enter = spring({
    frame: Math.max(0, frame - segStartFrame),
    fps,
    config: {damping: 20, stiffness: 180, mass: 0.7},
  });
  const exitOpacity = interpolate(
    frame,
    [segEndFrame - 10, segEndFrame],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );

  const opacity = Math.min(1, enter) * exitOpacity;
  const translateY = interpolate(enter, [0, 1], [16, 0]);
  const isDark = Boolean(segment.dark);

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 38,
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${translateY}px)`,
          maxWidth: 1320,
          padding: '15px 34px',
          borderRadius: 999,
          backgroundColor: isDark
            ? 'rgba(26, 14, 10, 0.78)'
            : 'rgba(255, 253, 249, 0.90)',
          border: isDark
            ? '1px solid rgba(232, 201, 132, 0.30)'
            : '1px solid rgba(125, 89, 44, 0.16)',
          boxShadow: isDark
            ? '0 16px 38px rgba(0, 0, 0, 0.42)'
            : '0 14px 34px rgba(48, 28, 16, 0.10)',
          backdropFilter: 'blur(12px)',
          fontFamily: FONTS.sans,
          fontSize: 25,
          lineHeight: 1.35,
          letterSpacing: '-0.01em',
          textAlign: 'center',
          whiteSpace: 'nowrap',
        }}
      >
        {segment.words.map((word, idx) => {
          const isSpoken = nowMs >= word.startMs;
          const isCurrent = nowMs >= word.startMs && nowMs < word.endMs;
          const isLaunchHighlight =
            isDark && /Launch|16|February|2027/i.test(word.text);

          let color: string;
          if (isDark) {
            if (isLaunchHighlight && isSpoken) {
              color = COLORS.goldLight;
            } else if (isSpoken) {
              color = '#FFFDF9';
            } else {
              color = 'rgba(255, 248, 236, 0.45)';
            }
          } else {
            if (isCurrent) {
              color = COLORS.espresso;
            } else if (isSpoken) {
              color = COLORS.espressoSoft;
            } else {
              color = 'rgba(110, 90, 78, 0.56)';
            }
          }

          return (
            <span
              key={`${segment.id}-${idx}`}
              style={{
                color,
                fontWeight: isCurrent || isLaunchHighlight ? 800 : isSpoken ? 700 : 500,
                transition: 'color 80ms linear',
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
