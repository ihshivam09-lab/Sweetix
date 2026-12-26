import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONTS, SCENES} from '../theme';

export const TopProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();

  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));
  const darkProgress = interpolate(
    frame,
    [SCENES.outro.from - 6, SCENES.outro.from + 18],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );

  const labelColor =
    darkProgress > 0.5 ? 'rgba(255, 248, 236, 0.78)' : 'rgba(59, 35, 26, 0.78)';

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* Hairline progress rail */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          backgroundColor:
            darkProgress > 0.5
              ? 'rgba(232, 201, 132, 0.12)'
              : 'rgba(125, 89, 44, 0.10)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progress * 100}%`,
            background: `linear-gradient(90deg, ${COLORS.goldDeep}, ${COLORS.goldLight})`,
            boxShadow: '0 0 14px rgba(200, 155, 75, 0.45)',
          }}
        />
      </div>

      {/* Subtle brand watermark (top-left) */}
      <div
        style={{
          position: 'absolute',
          top: 40,
          left: 54,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontFamily: FONTS.sans,
          fontWeight: 700,
          fontSize: 18,
          letterSpacing: '0.24em',
          color: labelColor,
          textTransform: 'uppercase',
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: COLORS.gold,
            boxShadow: '0 0 10px rgba(200, 155, 75, 0.65)',
          }}
        />
        <span>SWEETIX</span>
      </div>
    </AbsoluteFill>
  );
};
