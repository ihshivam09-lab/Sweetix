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
import {Sparkles, IndianRupee, Zap, Lock} from 'lucide-react';
import {AnimatedCursor} from '../components/AnimatedCursor';
import {COLORS, COPY, FONTS} from '../theme';

export const Scene3Desktop: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const enter = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exit = interpolate(frame, [312, 330], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Header & monitor reveal
  const headerPop = spring({
    frame,
    fps,
    config: {damping: 18, stiffness: 150},
  });
  const monitorPop = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: {damping: 18, stiffness: 120, mass: 0.9},
  });

  // Screen crossfade timeline (100% real user-side storefront captures)
  // 0-80: desktop-home.png | 80-175: desktop-shop.png | 175-235: desktop-shop-scroll.png | 235-330: desktop-customize.png
  const shopOpacity = interpolate(frame, [70, 82], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scrollOpacity = interpolate(frame, [166, 178], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const customizeOpacity = interpolate(frame, [226, 238], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Gentle studio camera push during showcase (inspired by HowDo 00:16–00:22)
  const screenZoom = interpolate(frame, [10, 145, 215, 260, 330], [1.0, 1.01, 1.06, 1.03, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Callout pills timing (all 3 exact requested callouts)
  const callout1 = spring({frame: Math.max(0, frame - 42), fps, config: {damping: 16, stiffness: 150}});
  const callout2 = spring({frame: Math.max(0, frame - 92), fps, config: {damping: 16, stiffness: 150}});
  const callout3 = spring({frame: Math.max(0, frame - 196), fps, config: {damping: 16, stiffness: 150}});

  // Animated cursor gliding to Quick View / Customize card & clicking
  const cursorOpacity = interpolate(frame, [110, 125, 285, 305], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cursorX = interpolate(frame, [110, 152, 222, 272], [860, 560, 620, 742], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cursorY = interpolate(frame, [110, 152, 222, 272], [440, 305, 425, 488], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Highlight active click frame
  const clickFrame = frame < 230 ? 156 : 276;

  return (
    <AbsoluteFill style={{opacity: enter * exit}}>
      {/* Top Section Tag + Headline */}
      <div
        style={{
          position: 'absolute',
          top: 38,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `translateY(${interpolate(headerPop, [0, 1], [-18, 0])}px)`,
          opacity: Math.min(1, headerPop * 1.15),
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            padding: '8px 22px',
            borderRadius: 999,
            backgroundColor: 'rgba(232, 201, 132, 0.24)',
            border: `1px solid ${COLORS.borderGold}`,
            fontFamily: FONTS.sans,
            fontWeight: 700,
            fontSize: 16,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: COLORS.espressoSoft,
          }}
        >
          <span style={{width: 7, height: 7, borderRadius: '50%', backgroundColor: COLORS.gold}} />
          <span>{COPY.scene3.tag}</span>
        </div>

        <div
          style={{
            marginTop: 14,
            fontFamily: FONTS.display,
            fontWeight: 700,
            fontSize: 72,
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            color: COLORS.espresso,
          }}
        >
          {COPY.scene3.headline}
        </div>
      </div>

      {/* Minimal Studio Desktop Display Frame */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 204,
          width: 1020,
          transform: `translateX(-50%) translateY(${interpolate(monitorPop, [0, 1], [44, 0])}px) scale(${interpolate(monitorPop, [0, 1], [0.92, 1])})`,
        }}
      >
        {/* Screen Bezel */}
        <div
          style={{
            borderRadius: 26,
            padding: 13,
            background: 'linear-gradient(180deg, #2D2622 0%, #171210 100%)',
            boxShadow:
              '0 34px 80px rgba(34, 18, 10, 0.24), 0 12px 24px rgba(34, 18, 10, 0.14)',
          }}
        >
          {/* Browser viewport */}
          <div
            style={{
              position: 'relative',
              borderRadius: 16,
              overflow: 'hidden',
              backgroundColor: '#FFFDF9',
              height: 626,
            }}
          >
            {/* macOS Safari/Chrome Top Bar */}
            <div
              style={{
                height: 36,
                backgroundColor: '#FAF6F0',
                borderBottom: '1px solid rgba(125, 89, 44, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 10,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 16,
                  display: 'flex',
                  gap: 8,
                }}
              >
                <span style={{width: 10, height: 10, borderRadius: '50%', backgroundColor: '#EE6A5F'}} />
                <span style={{width: 10, height: 10, borderRadius: '50%', backgroundColor: '#F4BE50'}} />
                <span style={{width: 10, height: 10, borderRadius: '50%', backgroundColor: '#61C454'}} />
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                  padding: '4px 96px',
                  borderRadius: 999,
                  backgroundColor: '#FFFDF9',
                  border: '1px solid rgba(125, 89, 44, 0.14)',
                  fontFamily: FONTS.sans,
                  fontSize: 13,
                  fontWeight: 600,
                  color: COLORS.espressoSoft,
                }}
              >
                <Lock size={12} color={COLORS.emerald} />
                <span>{COPY.domain}</span>
              </div>
            </div>

            {/* Real User-Side Storefront Screens */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: 590,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  transform: `scale(${screenZoom})`,
                  transformOrigin: '52% 45%',
                }}
              >
                <Img
                  src={staticFile('assets/screens/desktop-home.png')}
                  style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center'}}
                />
                <Img
                  src={staticFile('assets/screens/desktop-shop.png')}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'top center',
                    opacity: shopOpacity,
                  }}
                />
                <Img
                  src={staticFile('assets/screens/desktop-shop-scroll.png')}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'top center',
                    opacity: scrollOpacity,
                  }}
                />
                <Img
                  src={staticFile('assets/screens/desktop-customize.png')}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center center',
                    opacity: customizeOpacity,
                  }}
                />
              </div>

              <AnimatedCursor
                x={cursorX}
                y={cursorY}
                clickFrame={clickFrame}
                opacity={cursorOpacity}
              />
            </div>
          </div>
        </div>

        {/* Studio Monitor Stand */}
        <div
          style={{
            margin: '0 auto',
            width: 168,
            height: 46,
            background: 'linear-gradient(180deg, #B8B2AA 0%, #D9D3CC 55%, #C8C1B8 100%)',
            borderBottomLeftRadius: 8,
            borderBottomRightRadius: 8,
            boxShadow: '0 14px 28px rgba(42, 22, 12, 0.14)',
          }}
        />
        <div
          style={{
            margin: '0 auto',
            width: 248,
            height: 9,
            borderRadius: 99,
            background: 'linear-gradient(90deg, transparent, rgba(59, 35, 26, 0.18), transparent)',
          }}
        />
      </div>

      {/* UI Callout 1: Live catalog (left) */}
      <div
        style={{
          position: 'absolute',
          left: 118,
          top: 318,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '20px 30px',
          borderRadius: 22,
          backgroundColor: 'rgba(255, 253, 249, 0.96)',
          border: `1px solid ${COLORS.borderWarm}`,
          boxShadow: '0 18px 42px rgba(42, 22, 12, 0.10)',
          opacity: Math.min(1, callout1 * 1.15),
          transform: `translateX(${interpolate(callout1, [0, 1], [-36, 0])}px)`,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: 'rgba(232, 201, 132, 0.28)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Sparkles size={22} color={COLORS.espresso} fill={COLORS.espresso} />
        </div>
        <span
          style={{
            fontFamily: FONTS.sans,
            fontWeight: 700,
            fontSize: 25,
            color: COLORS.espresso,
          }}
        >
          {COPY.scene3.callouts[0].label}
        </span>
      </div>

      {/* UI Callout 2: Transparent pricing (right upper) */}
      <div
        style={{
          position: 'absolute',
          right: 108,
          top: 408,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '20px 30px',
          borderRadius: 22,
          backgroundColor: 'rgba(255, 253, 249, 0.96)',
          border: `1px solid ${COLORS.borderWarm}`,
          boxShadow: '0 18px 42px rgba(42, 22, 12, 0.10)',
          opacity: Math.min(1, callout2 * 1.15),
          transform: `translateX(${interpolate(callout2, [0, 1], [36, 0])}px)`,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: 'rgba(232, 201, 132, 0.28)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IndianRupee size={22} color={COLORS.goldDeep} strokeWidth={2.6} />
        </div>
        <span
          style={{
            fontFamily: FONTS.sans,
            fontWeight: 700,
            fontSize: 25,
            color: COLORS.espresso,
          }}
        >
          {COPY.scene3.callouts[1].label}
        </span>
      </div>

      {/* UI Callout 3: One-tap checkout (left lower) */}
      <div
        style={{
          position: 'absolute',
          left: 112,
          top: 562,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '20px 30px',
          borderRadius: 22,
          backgroundColor: 'rgba(255, 253, 249, 0.96)',
          border: `1.5px solid ${COLORS.borderGold}`,
          boxShadow: '0 20px 46px rgba(42, 22, 12, 0.13)',
          opacity: Math.min(1, callout3 * 1.15),
          transform: `translateX(${interpolate(callout3, [0, 1], [-36, 0])}px) scale(${interpolate(callout3, [0, 1], [0.92, 1])})`,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: COLORS.espresso,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Zap size={21} color={COLORS.goldLight} fill={COLORS.goldLight} />
        </div>
        <span
          style={{
            fontFamily: FONTS.sans,
            fontWeight: 700,
            fontSize: 25,
            color: COLORS.espresso,
          }}
        >
          {COPY.scene3.callouts[2].label}
        </span>
      </div>
    </AbsoluteFill>
  );
};
