import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {COLORS, COPY, FONTS} from '../theme';

const PARTICLES = [
  {x: 340, y: 260, r: 3.5, speed: 0.028, phase: 0.2},
  {x: 1580, y: 290, r: 4, speed: 0.022, phase: 1.4},
  {x: 420, y: 740, r: 3, speed: 0.031, phase: 2.1},
  {x: 1490, y: 720, r: 4.5, speed: 0.024, phase: 3.2},
  {x: 720, y: 190, r: 2.5, speed: 0.035, phase: 4.0},
  {x: 1210, y: 810, r: 3, speed: 0.026, phase: 5.1},
];

export const Scene5Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const sceneEnter = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const ringPop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: {damping: 22, stiffness: 90},
  });
  const badgePop = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: {damping: 15, stiffness: 135},
  });
  const titlePop = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: {damping: 16, stiffness: 130},
  });
  const ctaPop = spring({
    frame: Math.max(0, frame - 42),
    fps,
    config: {damping: 14, stiffness: 145, mass: 0.85},
  });
  const footerPop = spring({
    frame: Math.max(0, frame - 62),
    fps,
    config: {damping: 18, stiffness: 130},
  });

  // Shimmer sweeping across the gold Launch Slate pill
  const shimmerX = interpolate(frame, [70, 145], [-220, 760], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const pulseGlow = 0.28 + Math.sin(frame * 0.07) * 0.08;

  // Gentle fade-out only at the very tail end
  const endHold = interpolate(frame, [208, 225], [1, 0.96], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{opacity: sceneEnter * endHold}}>
      {/* Floating golden ambient dust bokeh */}
      {PARTICLES.map((p, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: p.x + Math.cos(frame * p.speed + p.phase) * 16,
            top: p.y + Math.sin(frame * p.speed * 1.2 + p.phase) * 18,
            width: p.r * 2,
            height: p.r * 2,
            borderRadius: '50%',
            backgroundColor: COLORS.goldLight,
            opacity: 0.28 + Math.sin(frame * 0.06 + p.phase) * 0.14,
            boxShadow: `0 0 ${p.r * 5}px rgba(232, 201, 132, 0.55)`,
          }}
        />
      ))}

      {/* Concentric halo rings */}
      {[520, 760].map((size, i) => (
        <div
          key={size}
          style={{
            position: 'absolute',
            left: '50%',
            top: '48%',
            width: size,
            height: size,
            borderRadius: '50%',
            border: `1px solid rgba(232, 201, 132, ${i === 0 ? 0.16 : 0.09})`,
            transform: `translate(-50%, -50%) scale(${interpolate(ringPop, [0, 1], [0.76, 1 + Math.sin(frame * 0.03 + i) * 0.015])})`,
            opacity: ringPop,
          }}
        />
      ))}

      {/* Centered Launch Slate Lockup */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          paddingBottom: 38,
        }}
      >
        {/* Embossed Logo Card */}
        <div
          style={{
            padding: '14px 24px',
            borderRadius: 24,
            backgroundColor: '#FAF2E2',
            border: `1px solid rgba(232, 201, 132, 0.55)`,
            boxShadow: '0 22px 54px rgba(0, 0, 0, 0.45)',
            opacity: Math.min(1, badgePop * 1.15),
            transform: `scale(${interpolate(badgePop, [0, 1], [0.75, 1])}) translateY(${interpolate(badgePop, [0, 1], [20, 0])}px)`,
          }}
        >
          <Img
            src={staticFile('assets/brand/sweetix-logo.png')}
            style={{height: 62, width: 'auto', display: 'block'}}
          />
        </div>

        {/* Headline: SWEETIX */}
        <div
          style={{
            marginTop: 28,
            fontFamily: FONTS.display,
            fontWeight: 700,
            fontSize: 136,
            lineHeight: 0.98,
            letterSpacing: '0.11em',
            paddingLeft: '0.11em',
            color: '#FFFDF9',
            textShadow: '0 10px 38px rgba(0, 0, 0, 0.5)',
            opacity: Math.min(1, titlePop * 1.15),
            transform: `translateY(${interpolate(titlePop, [0, 1], [28, 0])}px) scale(${interpolate(titlePop, [0, 1], [0.92, 1])})`,
          }}
        >
          {COPY.scene5.headline}
        </div>

        {/* Metallic Gold Launch Slate Pill: Launch on 16 February 2027 */}
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            marginTop: 32,
            padding: '22px 58px',
            borderRadius: 999,
            background:
              'linear-gradient(180deg, #EED291 0%, #D9B160 52%, #C1923C 100%)',
            border: '2px solid rgba(255, 245, 214, 0.72)',
            boxShadow: `0 22px 60px rgba(200, 155, 75, ${pulseGlow}), 0 8px 24px rgba(0, 0, 0, 0.42)`,
            opacity: Math.min(1, ctaPop * 1.15),
            transform: `translateY(${interpolate(ctaPop, [0, 1], [26, 0])}px) scale(${interpolate(ctaPop, [0, 1], [0.88, 1])})`,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.sans,
              fontWeight: 800,
              fontSize: 40,
              letterSpacing: '-0.015em',
              color: '#1A0E09',
            }}
          >
            {COPY.scene5.cta}
          </span>
          {/* Diagonal metallic light sweep */}
          <div
            style={{
              position: 'absolute',
              top: -30,
              bottom: -30,
              left: shimmerX,
              width: 110,
              background:
                'linear-gradient(90deg, transparent, rgba(255, 252, 238, 0.45), transparent)',
              transform: 'skewX(-24deg)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Footer domain line */}
        <div
          style={{
            marginTop: 34,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontFamily: FONTS.sans,
            fontWeight: 600,
            fontSize: 28,
            letterSpacing: '0.07em',
            color: 'rgba(248, 226, 178, 0.90)',
            opacity: Math.min(1, footerPop * 1.15),
            transform: `translateY(${interpolate(footerPop, [0, 1], [14, 0])}px)`,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              backgroundColor: COLORS.goldLight,
            }}
          />
          <span>{COPY.scene5.footer}</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
