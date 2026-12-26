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

const COLLAGE_ITEMS = [
  {src: 'assets/brand/prod-1-bar.jpg', angle: -145, dist: 560, rot: -12, size: 150},
  {src: 'assets/brand/prod-2-burgundy-box.jpg', angle: -38, dist: 540, rot: 10, size: 156},
  {src: 'assets/brand/prod-3-emerald-box.jpg', angle: 28, dist: 590, rot: -8, size: 148},
  {src: 'assets/brand/prod-4-noir-box.jpg', angle: 152, dist: 570, rot: 9, size: 154},
  {src: 'assets/brand/prod-5-hamper.jpg', angle: -92, dist: 420, rot: -4, size: 136},
  {src: 'assets/brand/prod-6-hearts.jpg', angle: 88, dist: 410, rot: 6, size: 138},
];

export const Scene2Brand: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const sceneEnter = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sceneExit = interpolate(frame, [192, 210], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Collage fans out cleanly (like HowDo 00:10-00:12) then fades into clean brand reveal
  const burstProgress = spring({
    frame,
    fps,
    config: {damping: 16, stiffness: 110, mass: 0.9},
  });
  const collageFade = interpolate(frame, [38, 72], [0.9, 0.08], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Logo badge & headline pop
  const badgePop = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: {damping: 14, stiffness: 140},
  });
  const titlePop = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: {damping: 16, stiffness: 130},
  });
  const lineExpand = spring({
    frame: Math.max(0, frame - 52),
    fps,
    config: {damping: 22, stiffness: 120},
  });

  // Soft shimmer sweep over the brand logo pill
  const shimmerX = interpolate(frame, [70, 130], [-140, 240], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{opacity: sceneEnter * sceneExit}}>
      {/* Converging/orbiting collage cards echoing reference video transition */}
      {COLLAGE_ITEMS.map((item, idx) => {
        const rad = (item.angle * Math.PI) / 180;
        const radius = interpolate(burstProgress, [0, 1], [item.dist * 1.15, item.dist * 0.96]) +
          Math.sin(frame * 0.03 + idx) * 14;
        const px = 960 + Math.cos(rad) * radius;
        const py = 520 + Math.sin(rad) * (radius * 0.62);
        const scale = interpolate(frame, [0, 48, 82], [0.65, 1, 0.85], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

        return (
          <div
            key={item.src}
            style={{
              position: 'absolute',
              left: px,
              top: py,
              width: item.size,
              height: item.size,
              padding: 6,
              borderRadius: 28,
              backgroundColor: 'rgba(255, 253, 249, 0.96)',
              border: `1px solid ${COLORS.borderGold}`,
              boxShadow: '0 20px 44px rgba(42, 22, 12, 0.14)',
              opacity: collageFade,
              transform: `translate(-50%, -50%) rotate(${item.rot}deg) scale(${scale})`,
            }}
          >
            <Img
              src={staticFile(item.src)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: 22,
                display: 'block',
              }}
            />
          </div>
        );
      })}

      {/* Central brand reveal */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          paddingBottom: 32,
        }}
      >
        {/* Embossed brand logo card */}
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            padding: '14px 24px',
            borderRadius: 28,
            backgroundColor: '#FAF2E2',
            border: `1.5px solid ${COLORS.borderGold}`,
            boxShadow:
              '0 22px 54px rgba(68, 38, 18, 0.14), inset 0 1px 0 rgba(255,255,255,0.65)',
            transform: `scale(${interpolate(badgePop, [0, 1], [0.7, 1])}) translateY(${interpolate(badgePop, [0, 1], [22, 0])}px)`,
            opacity: Math.min(1, badgePop * 1.15),
          }}
        >
          <Img
            src={staticFile('assets/brand/sweetix-logo.png')}
            style={{height: 66, width: 'auto', display: 'block'}}
          />
          <div
            style={{
              position: 'absolute',
              top: -20,
              bottom: -20,
              left: shimmerX,
              width: 60,
              background:
                'linear-gradient(90deg, transparent, rgba(232, 201, 132, 0.35), transparent)',
              transform: 'skewX(-22deg)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Display Headline: SWEETIX */}
        <div
          style={{
            marginTop: 28,
            fontFamily: FONTS.display,
            fontWeight: 700,
            fontSize: 138,
            lineHeight: 0.98,
            letterSpacing: '0.11em',
            color: COLORS.espresso,
            paddingLeft: '0.11em',
            opacity: Math.min(1, titlePop * 1.15),
            transform: `translateY(${interpolate(titlePop, [0, 1], [28, 0])}px) scale(${interpolate(titlePop, [0, 1], [0.92, 1])})`,
          }}
        >
          {COPY.scene2.headline}
        </div>

        {/* Expanding gold hairline */}
        <div
          style={{
            marginTop: 18,
            marginBottom: 38,
            width: interpolate(lineExpand, [0, 1], [0, 620]),
            height: 2,
            borderRadius: 99,
            background: `linear-gradient(90deg, transparent, ${COLORS.gold}, transparent)`,
          }}
        />

        {/* Floating chips: sweetix.vercel.app · Instant WhatsApp OTP · Curated Drops */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 24,
          }}
        >
          {COPY.scene2.chips.map((chip, idx) => {
            const p = spring({
              frame: Math.max(0, frame - (64 + idx * 14)),
              fps,
              config: {damping: 15, stiffness: 155, mass: 0.8},
            });
            const bob = Math.sin(frame * 0.05 + idx * 1.5) * 4;
            return (
              <div
                key={chip.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 13,
                  padding: '17px 32px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(255, 253, 249, 0.96)',
                  border: `1px solid ${COLORS.borderWarm}`,
                  boxShadow:
                    '0 18px 40px rgba(42, 22, 12, 0.10), 0 4px 12px rgba(42, 22, 12, 0.05)',
                  opacity: Math.min(1, p * 1.15),
                  transform: `translateY(${interpolate(p, [0, 1], [26, 0]) + bob}px) scale(${interpolate(p, [0, 1], [0.88, 1])})`,
                  fontFamily: FONTS.sans,
                  fontWeight: 700,
                  fontSize: 25,
                  color: COLORS.espresso,
                  letterSpacing: '-0.01em',
                }}
              >
                <span
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: '50%',
                    backgroundColor: chip.dot,
                    boxShadow: `0 0 12px ${chip.dot}66`,
                  }}
                />
                <span>{chip.label}</span>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
