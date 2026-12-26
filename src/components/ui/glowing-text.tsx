import React from 'react';

export interface GlowingTextProps {
  eyebrow?: string;
  text: string;
  textColor?: string;
  glowColor?: string;
  backgroundColor?: string;
  fontSize?: number;
  glowIntensity?: number;
  className?: string;
  children?: React.ReactNode;
}

export function GlowingText({
  eyebrow,
  text,
  textColor = '#F0D2A2',
  glowColor = '#D9AD70',
  backgroundColor = '#140803',
  fontSize = 2.1,
  glowIntensity = 0.85,
  className = '',
  children,
}: GlowingTextProps) {
  const lines = String(text || '').split('\n');
  const clampedGlow = Math.max(0, Math.min(1, glowIntensity));
  const softAlpha = Math.round(clampedGlow * 55)
    .toString(16)
    .padStart(2, '0');
  const strongAlpha = Math.round(clampedGlow * 95)
    .toString(16)
    .padStart(2, '0');

  return (
    <div
      style={{ backgroundColor }}
      className={`relative overflow-hidden rounded-[2rem] border border-[#D9AD70]/40 px-5 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16 shadow-2xl ${className}`}
    >
      {/* Ambient Radial Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 75% 60% at 50% 45%, ${glowColor}22 0%, transparent 72%)`,
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto text-center space-y-5">
        {eyebrow && (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EAC58D]/10 border border-[#D9AD70]/45 text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#EAC58D]">
            <span>{eyebrow}</span>
          </div>
        )}

        <h1
          className="font-luxury font-bold leading-[1.24] tracking-tight space-y-1.5"
          style={{
            color: textColor,
            fontSize: `clamp(1.35rem, 3.2vw, ${fontSize}rem)`,
            textShadow: `0 0 18px ${glowColor}${strongAlpha}, 0 0 42px ${glowColor}${softAlpha}`,
          }}
        >
          {lines.map((line, idx) => (
            <span key={idx} className="block">
              {line}
            </span>
          ))}
        </h1>

        {children}
      </div>
    </div>
  );
}

export default GlowingText;
