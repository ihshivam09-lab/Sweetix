import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FloatingCard} from '../components/FloatingCard';
import {COLORS, COPY, FONTS} from '../theme';

const HOOK_CARDS = [
  {
    src: 'assets/brand/prod-2-burgundy-box.jpg',
    x: 235,
    y: 255,
    size: 138,
    rotate: -11,
    delay: 14,
    phase: 0.4,
  },
  {
    src: 'assets/brand/prod-3-emerald-box.jpg',
    x: 1685,
    y: 265,
    size: 132,
    rotate: 9,
    delay: 22,
    phase: 1.6,
  },
  {
    src: 'assets/brand/prod-1-bar.jpg',
    x: 295,
    y: 745,
    size: 124,
    rotate: 7,
    delay: 30,
    phase: 2.5,
  },
  {
    src: 'assets/brand/prod-4-noir-box.jpg',
    x: 1615,
    y: 740,
    size: 134,
    rotate: -8,
    delay: 38,
    phase: 3.4,
  },
];

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Gentle scene exit fade
  const sceneExit = interpolate(frame, [192, 210], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sceneExitScale = interpolate(frame, [192, 210], [1, 1.04], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Top decorative hairline
  const ruleProgress = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: {damping: 22, stiffness: 120},
  });

  // Word-by-word kinetic reveal (matching HowDo reference pacing)
  const words = [
    {text: 'Every', delay: 10, accent: false},
    {text: 'craving', delay: 24, accent: true},
    {text: 'deserves', delay: 40, accent: false},
    {text: 'better.', delay: 56, accent: false, breakBefore: true},
  ];

  // Subtext pill reveal
  const subPop = spring({
    frame: Math.max(0, frame - 78),
    fps,
    config: {damping: 18, stiffness: 150, mass: 0.8},
  });

  // Subtle corner drafting L-bracket accent (like editorial launch films)
  const bracketOpacity = interpolate(frame, [28, 48], [0, 0.55], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        opacity: sceneExit,
        transform: `scale(${sceneExitScale})`,
      }}
    >
      {/* Floating product photo cards */}
      {HOOK_CARDS.map((card, i) => (
        <FloatingCard key={i} {...card} />
      ))}

      {/* Subtle corner L-bracket accents */}
      <div
        style={{
          position: 'absolute',
          left: 300,
          top: 326,
          width: 22,
          height: 22,
          borderTop: `2px solid ${COLORS.gold}`,
          borderRight: `2px solid ${COLORS.gold}`,
          opacity: bracketOpacity,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: 295,
          bottom: 332,
          width: 22,
          height: 22,
          borderBottom: `2px solid ${COLORS.gold}`,
          borderLeft: `2px solid ${COLORS.gold}`,
          opacity: bracketOpacity,
        }}
      />

      {/* Centered kinetic headline stack */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          paddingBottom: 24,
        }}
      >
        {/* Decorative gold divider above headline */}
        <div
          style={{
            width: interpolate(ruleProgress, [0, 1], [0, 176]),
            height: 2,
            borderRadius: 99,
            background: `linear-gradient(90deg, transparent, ${COLORS.gold}, transparent)`,
            marginBottom: 26,
          }}
        />

        {/* Headline: Every craving deserves better. */}
        <div
          style={{
            maxWidth: 1180,
            textAlign: 'center',
            lineHeight: 1.07,
            letterSpacing: '-0.03em',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'baseline',
              gap: 24,
            }}
          >
            {words
              .filter((w) => !w.breakBefore)
              .map((w) => {
                const p = spring({
                  frame: Math.max(0, frame - w.delay),
                  fps,
                  config: {damping: 16, stiffness: 165, mass: 0.78},
                });
                const ty = interpolate(p, [0, 1], [34, 0]);
                return (
                  <span
                    key={w.text}
                    style={{
                      display: 'inline-block',
                      opacity: Math.min(1, p * 1.2),
                      transform: `translateY(${ty}px) scale(${interpolate(p, [0, 1], [0.92, 1])})`,
                      fontFamily: w.accent ? FONTS.display : FONTS.sans,
                      fontStyle: w.accent ? 'italic' : 'normal',
                      fontWeight: w.accent ? 700 : 800,
                      fontSize: w.accent ? 104 : 96,
                      color: w.accent ? COLORS.gold : COLORS.espresso,
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
          </div>
          <div style={{marginTop: 6}}>
            {words
              .filter((w) => w.breakBefore)
              .map((w) => {
                const p = spring({
                  frame: Math.max(0, frame - w.delay),
                  fps,
                  config: {damping: 16, stiffness: 160, mass: 0.8},
                });
                const ty = interpolate(p, [0, 1], [36, 0]);
                return (
                  <span
                    key={w.text}
                    style={{
                      display: 'inline-block',
                      opacity: Math.min(1, p * 1.2),
                      transform: `translateY(${ty}px) scale(${interpolate(p, [0, 1], [0.92, 1])})`,
                      fontFamily: FONTS.display,
                      fontWeight: 700,
                      fontSize: 108,
                      color: COLORS.burgundy,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
          </div>
        </div>

        {/* Subtext pill: Artisanal chocolate, reimagined. */}
        <div
          style={{
            marginTop: 38,
            opacity: Math.min(1, subPop),
            transform: `translateY(${interpolate(subPop, [0, 1], [18, 0])}px) scale(${interpolate(subPop, [0, 1], [0.94, 1])})`,
            padding: '15px 34px',
            borderRadius: 999,
            backgroundColor: 'rgba(255, 253, 249, 0.94)',
            border: `1px solid ${COLORS.borderWarm}`,
            boxShadow: '0 14px 36px rgba(42, 22, 12, 0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontFamily: FONTS.sans,
            fontWeight: 600,
            fontSize: 28,
            color: COLORS.espressoSoft,
            letterSpacing: '-0.01em',
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              backgroundColor: COLORS.gold,
            }}
          />
          <span>{COPY.scene1.subtext}</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
