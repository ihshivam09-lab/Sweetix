import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {COLORS, SCENES} from '../theme';

export const AmbientBackdrop: React.FC = () => {
  const frame = useCurrentFrame();

  // Smoothly transition into deep espresso dark mode for Scene 5 Outro
  const darkProgress = interpolate(
    frame,
    [SCENES.outro.from - 8, SCENES.outro.from + 20],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );

  const orbDriftX = Math.sin(frame * 0.018) * 45;
  const orbDriftY = Math.cos(frame * 0.014) * 30;
  const waveShift = Math.sin(frame * 0.025) * 36;

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: COLORS.cream}}>
      {/* Warm luxury cream base with subtle drafting grid */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(1200px 760px at ${24 + orbDriftX * 0.05}% ${16 + orbDriftY * 0.04}%, rgba(232, 201, 132, 0.22), transparent 62%),
                       radial-gradient(1100px 720px at ${82 - orbDriftX * 0.04}% ${86 - orbDriftY * 0.04}%, rgba(196, 152, 92, 0.16), transparent 64%),
                       linear-gradient(180deg, #FFFDF9 0%, #FAF3E8 58%, #F4E9D8 100%)`,
        }}
      />

      {/* Subtle architectural grid matching refined editorial SaaS framing */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(to right, ${COLORS.gridLine} 1px, transparent 1px),
                            linear-gradient(to bottom, ${COLORS.gridLine} 1px, transparent 1px)`,
          backgroundSize: '84px 84px',
          opacity: 1 - darkProgress * 0.65,
        }}
      />

      {/* Reference-style soft blurred bottom ambient wave */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: -240,
          width: 1580,
          height: 360,
          transform: `translateX(calc(-50% + ${waveShift}px))`,
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(200, 155, 75, 0.26) 0%, rgba(196, 148, 86, 0.12) 48%, transparent 74%)',
          filter: 'blur(38px)',
          opacity: 1 - darkProgress,
        }}
      />

      {/* Deep espresso-cocoa outro overlay (smooth fade-in for Scene 5) */}
      <AbsoluteFill
        style={{
          opacity: darkProgress,
          background: `radial-gradient(960px 620px at 18% 12%, rgba(186, 134, 58, 0.18), transparent 62%),
                       radial-gradient(880px 580px at 88% 88%, rgba(107, 29, 44, 0.28), transparent 62%),
                       linear-gradient(180deg, #170B08 0%, #1E0F0A 52%, #130906 100%)`,
        }}
      />

      {/* Subtle dark grid texture in Outro */}
      <AbsoluteFill
        style={{
          opacity: darkProgress * 0.28,
          backgroundImage:
            'linear-gradient(to right, rgba(232, 201, 132, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(232, 201, 132, 0.08) 1px, transparent 1px)',
          backgroundSize: '84px 84px',
        }}
      />

      {/* Subtle top-edge warm bottom wave on dark outro */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: -220,
          width: 1420,
          height: 320,
          transform: `translateX(calc(-50% - ${waveShift * 0.7}px))`,
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(200, 155, 75, 0.24) 0%, rgba(112, 42, 48, 0.16) 45%, transparent 72%)',
          filter: 'blur(42px)',
          opacity: darkProgress,
        }}
      />
    </AbsoluteFill>
  );
};
