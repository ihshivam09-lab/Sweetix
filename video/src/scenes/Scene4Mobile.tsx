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
import {Check, PackageCheck, ShieldCheck, Sparkles} from 'lucide-react';
import {COLORS, COPY, FONTS} from '../theme';

const MILESTONES = [
  {label: 'Order Confirmed', time: '10:24 AM', state: 'done' as const},
  {label: 'Artisanal Tempering', time: '11:05 AM', state: 'done' as const},
  {label: 'Insulated Packing', time: 'In progress', state: 'active' as const},
  {label: 'Express Dispatch', time: 'Est. Tomorrow', state: 'next' as const},
];

export const Scene4Mobile: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const enter = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exit = interpolate(frame, [370, 390], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Left column headline entrance
  const leftPop = spring({
    frame,
    fps,
    config: {damping: 18, stiffness: 145},
  });

  // Phone entrance & subtle float
  const phonePop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: {damping: 16, stiffness: 120, mass: 0.9},
  });
  const phoneBob = Math.sin(frame * 0.04) * 7;

  // Mobile screen flow:
  // 0-120: mobile-home.png + WhatsApp OTP verified banner
  // 120-235: mobile-shop.png
  // 235-390: mobile-customize.png + crisp Order Confirmed / Trackable status bottom sheet
  const shopOpacity = interpolate(frame, [106, 128], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const customizeOpacity = interpolate(frame, [218, 240], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Floating WhatsApp OTP Verified pill inside phone (Phase 1)
  const otpBannerPop = spring({
    frame: Math.max(0, frame - 28),
    fps,
    config: {damping: 16, stiffness: 155},
  });
  const otpBannerFade = interpolate(frame, [98, 118], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Live Trackable status sheet sliding cleanly over lower area of Phase 3
  const statusSheetPop = spring({
    frame: Math.max(0, frame - 256),
    fps,
    config: {damping: 18, stiffness: 145},
  });

  // Active step highlighting on left column
  const activeStep = frame < 120 ? 0 : frame < 238 ? 1 : 2;

  return (
    <AbsoluteFill style={{opacity: enter * exit}}>
      {/* Left Column: Tag, Headline, and 3 Interactive Step Callouts */}
      <div
        style={{
          position: 'absolute',
          left: 132,
          top: 248,
          width: 680,
          transform: `translateY(${interpolate(leftPop, [0, 1], [24, 0])}px)`,
          opacity: Math.min(1, leftPop * 1.15),
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 9,
            padding: '8px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(232, 201, 132, 0.24)',
            border: `1px solid ${COLORS.borderGold}`,
            fontFamily: FONTS.sans,
            fontWeight: 700,
            fontSize: 15,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: COLORS.espressoSoft,
          }}
        >
          <span style={{width: 7, height: 7, borderRadius: '50%', backgroundColor: COLORS.gold}} />
          <span>{COPY.scene4.tag}</span>
        </div>

        <div
          style={{
            marginTop: 22,
            fontFamily: FONTS.display,
            fontWeight: 700,
            fontSize: 82,
            lineHeight: 1.03,
            letterSpacing: '-0.025em',
            color: COLORS.espresso,
          }}
        >
          Built for
          <br />
          thumb-speed.
        </div>

        {/* 3 Exact UI Callout Cards */}
        <div
          style={{
            marginTop: 42,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            width: 590,
          }}
        >
          {COPY.scene4.callouts.map((item, idx) => {
            const p = spring({
              frame: Math.max(0, frame - (24 + idx * 14)),
              fps,
              config: {damping: 16, stiffness: 150},
            });
            const isActive = activeStep === idx;

            const badgeBg =
              idx === 0
                ? COLORS.emerald
                : idx === 1
                  ? COLORS.gold
                  : COLORS.burgundy;

            return (
              <div
                key={item.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  padding: '20px 26px',
                  borderRadius: 22,
                  backgroundColor: isActive
                    ? '#FFFDF9'
                    : 'rgba(255, 253, 249, 0.80)',
                  border: isActive
                    ? `2px solid ${idx === 2 ? COLORS.burgundy : COLORS.gold}`
                    : `1px solid ${COLORS.borderWarm}`,
                  boxShadow: isActive
                    ? '0 18px 40px rgba(42, 22, 12, 0.13)'
                    : '0 8px 20px rgba(42, 22, 12, 0.05)',
                  opacity: Math.min(1, p * 1.15),
                  transform: `translateX(${interpolate(p, [0, 1], [-24, 0])}px) scale(${isActive ? 1.02 : 0.99})`,
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 13,
                    backgroundColor: badgeBg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: `0 6px 16px ${badgeBg}44`,
                  }}
                >
                  {idx < 2 ? (
                    <Check size={22} color="#FFFDF9" strokeWidth={3} />
                  ) : (
                    <span
                      style={{
                        fontFamily: FONTS.sans,
                        fontWeight: 800,
                        fontSize: 18,
                        color: '#FFFDF9',
                      }}
                    >
                      3
                    </span>
                  )}
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontWeight: 800,
                      fontSize: 25,
                      color: COLORS.espresso,
                      lineHeight: 1.15,
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      fontFamily: FONTS.sans,
                      fontWeight: 500,
                      fontSize: 17,
                      color: COLORS.textMuted,
                    }}
                  >
                    {item.sub}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Realistic Floating Smartphone Frame */}
      <div
        style={{
          position: 'absolute',
          right: 205,
          top: 112,
          transform: `translateY(${interpolate(phonePop, [0, 1], [54, 0]) + phoneBob}px) rotate(${interpolate(phonePop, [0, 1], [4, 2.2])}deg) scale(${interpolate(phonePop, [0, 1], [0.9, 1])})`,
        }}
      >
        {/* Warm aura behind device */}
        <div
          style={{
            position: 'absolute',
            inset: -44,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(200, 155, 75, 0.24) 0%, transparent 66%)',
            filter: 'blur(26px)',
            pointerEvents: 'none',
          }}
        />

        {/* Titanium Smartphone Bezel */}
        <div
          style={{
            position: 'relative',
            width: 392,
            height: 794,
            borderRadius: 56,
            padding: 13,
            background:
              'linear-gradient(145deg, #3D332E 0%, #1B1512 45%, #2B211C 100%)',
            boxShadow:
              '0 42px 90px rgba(32, 16, 8, 0.28), 0 12px 26px rgba(32, 16, 8, 0.16), inset 0 1px 2px rgba(255,255,255,0.22)',
          }}
        >
          {/* Screen area */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: 44,
              overflow: 'hidden',
              backgroundColor: '#FFFDF9',
            }}
          >
            {/* Dynamic Island */}
            <div
              style={{
                position: 'absolute',
                top: 12,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 112,
                height: 30,
                borderRadius: 999,
                backgroundColor: '#120C09',
                zIndex: 30,
              }}
            />

            {/* Real User-Side Mobile Screenshots */}
            <Img
              src={staticFile('assets/screens/mobile-home.png')}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'top center',
              }}
            />
            <Img
              src={staticFile('assets/screens/mobile-shop.png')}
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
              src={staticFile('assets/screens/mobile-customize.png')}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'top center',
                opacity: customizeOpacity,
              }}
            />

            {/* Phase 1 Floating WhatsApp OTP Verified Banner */}
            {otpBannerFade > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  top: 56,
                  left: 16,
                  right: 16,
                  padding: '12px 14px',
                  borderRadius: 18,
                  backgroundColor: 'rgba(255, 253, 249, 0.96)',
                  border: '1.5px solid rgba(22, 163, 74, 0.35)',
                  boxShadow: '0 14px 30px rgba(20, 12, 8, 0.18)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 11,
                  zIndex: 25,
                  opacity: Math.min(1, otpBannerPop) * otpBannerFade,
                  transform: `translateY(${interpolate(otpBannerPop, [0, 1], [-22, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 11,
                    backgroundColor: COLORS.emerald,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <ShieldCheck size={19} color="#FFFDF9" strokeWidth={2.5} />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontWeight: 800,
                      fontSize: 13,
                      color: COLORS.espresso,
                    }}
                  >
                    WhatsApp OTP Verified
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontWeight: 500,
                      fontSize: 11,
                      color: COLORS.textMuted,
                    }}
                  >
                    Signed in securely • Zero password
                  </div>
                </div>
              </div>
            )}

            {/* Phase 3 Clean Live Order Tracking Sheet (neatly anchored flush above bottom tab bar) */}
            <div
              style={{
                position: 'absolute',
                left: 12,
                right: 12,
                bottom: 62,
                padding: '17px 17px 16px',
                borderRadius: 20,
                backgroundColor: '#FFFDF9',
                border: `1.5px solid ${COLORS.borderGold}`,
                boxShadow: '0 16px 38px rgba(32, 16, 8, 0.24)',
                zIndex: 26,
                opacity: Math.min(1, statusSheetPop * 1.15),
                transform: `translateY(${interpolate(statusSheetPop, [0, 1], [34, 0])}px)`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 12,
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontWeight: 700,
                      fontSize: 10,
                      letterSpacing: '0.12em',
                      color: COLORS.goldDeep,
                      textTransform: 'uppercase',
                    }}
                  >
                    Live Status • Trackable
                  </div>
                  <div
                    style={{
                      marginTop: 2,
                      fontFamily: FONTS.sans,
                      fontWeight: 800,
                      fontSize: 15,
                      color: COLORS.espresso,
                    }}
                  >
                    #SWX-2027-4812
                  </div>
                </div>
                <div
                  style={{
                    padding: '4px 10px',
                    borderRadius: 999,
                    backgroundColor: COLORS.emeraldSoft,
                    fontFamily: FONTS.sans,
                    fontWeight: 800,
                    fontSize: 10,
                    color: '#15803D',
                    letterSpacing: '0.06em',
                  }}
                >
                  ON TRACK
                </div>
              </div>

              <div style={{display: 'flex', flexDirection: 'column', gap: 9}}>
                {MILESTONES.map((m) => (
                  <div
                    key={m.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontFamily: FONTS.sans,
                      fontSize: 12,
                    }}
                  >
                    <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                      <span
                        style={{
                          width: 17,
                          height: 17,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor:
                            m.state === 'done'
                              ? COLORS.emerald
                              : m.state === 'active'
                                ? COLORS.gold
                                : '#E7DEC9',
                        }}
                      >
                        {m.state === 'done' && (
                          <Check size={10} color="#FFFDF9" strokeWidth={3.5} />
                        )}
                        {m.state === 'active' && (
                          <span
                            style={{
                              width: 5,
                              height: 5,
                              borderRadius: '50%',
                              backgroundColor: '#FFFDF9',
                            }}
                          />
                        )}
                      </span>
                      <span
                        style={{
                          fontWeight: m.state === 'next' ? 500 : 700,
                          color:
                            m.state === 'next'
                              ? COLORS.textSoft
                              : COLORS.espresso,
                        }}
                      >
                        {m.label}
                      </span>
                    </div>
                    <span
                      style={{
                        fontWeight: 600,
                        fontSize: 11,
                        color:
                          m.state === 'active'
                            ? COLORS.goldDeep
                            : COLORS.textSoft,
                      }}
                    >
                      {m.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Subtle floating mini decorative pill outside bezel */}
        <div
          style={{
            position: 'absolute',
            left: -132,
            top: 245,
            padding: '11px 16px',
            borderRadius: 16,
            backgroundColor: 'rgba(255, 253, 249, 0.97)',
            border: `1px solid ${COLORS.borderGold}`,
            boxShadow: '0 14px 32px rgba(42, 22, 12, 0.14)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            opacity: interpolate(frame, [45, 65, 210, 230], [0, 1, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            transform: `translateY(${Math.sin(frame * 0.06) * 5}px)`,
          }}
        >
          <Sparkles size={15} color={COLORS.goldDeep} />
          <span
            style={{
              fontFamily: FONTS.sans,
              fontWeight: 700,
              fontSize: 13,
              color: COLORS.espresso,
            }}
          >
            Instant tap
          </span>
        </div>
        <div
          style={{
            position: 'absolute',
            right: -136,
            bottom: 290,
            padding: '11px 16px',
            borderRadius: 16,
            backgroundColor: 'rgba(255, 253, 249, 0.97)',
            border: `1px solid ${COLORS.borderGold}`,
            boxShadow: '0 14px 32px rgba(42, 22, 12, 0.14)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            opacity: interpolate(frame, [265, 285], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            transform: `translateY(${Math.cos(frame * 0.05) * 5}px)`,
          }}
        >
          <PackageCheck size={15} color={COLORS.emerald} />
          <span
            style={{
              fontFamily: FONTS.sans,
              fontWeight: 700,
              fontSize: 13,
              color: COLORS.espresso,
            }}
          >
            Chilled pack
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
