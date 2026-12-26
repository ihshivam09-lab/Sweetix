import { useRef, useState } from 'react';

function SkillSpotlightCard({ children, className = '' }) {
  const cardRef = useRef(null);
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setGlow({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setGlow((p) => ({ ...p, active: false }))}
      className={`relative overflow-hidden rounded-2xl border border-[#D9AD70]/30 bg-gradient-to-br from-[#241007]/95 to-[#140803]/95 transition-all duration-300 hover:border-[#EAC58D]/70 hover:-translate-y-0.5 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: glow.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${glow.x}% ${glow.y}%, rgba(234, 197, 141, 0.22), transparent 62%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

function SkillSketchBadge({ kind }) {
  if (kind === 'video') {
    return (
      <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
        <rect x="4" y="8" width="36" height="28" rx="7" fill="#FAF3E8" stroke="#140803" strokeWidth="2.2" />
        <rect x="9" y="13" width="26" height="18" rx="4" fill="#4A220D" stroke="#140803" strokeWidth="1.6" />
        <polygon points="19,17 28,22 19,27" fill="#C89654" stroke="#FAF3E8" strokeWidth="1.2" />
      </svg>
    );
  }
  if (kind === 'cyber') {
    return (
      <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
        <path
          d="M22 5 L36 10 V21 C36 30 29 36 22 39 C15 36 8 30 8 21 V10 Z"
          fill="#FAF3E8"
          stroke="#140803"
          strokeWidth="2.2"
        />
        <path
          d="M22 10 L31 14 V21 C31 27 26.5 31.5 22 34 C17.5 31.5 13 27 13 21 V14 Z"
          fill="#4A220D"
          stroke="#140803"
          strokeWidth="1.5"
        />
        <rect x="18" y="20" width="8" height="7" rx="1.8" fill="#C89654" stroke="#FAF3E8" strokeWidth="1.2" />
        <path d="M19.5 20 V17.5 C19.5 16 24.5 16 24.5 17.5 V20" stroke="#FAF3E8" strokeWidth="1.4" />
      </svg>
    );
  }
  if (kind === 'web') {
    return (
      <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
        <rect x="4" y="8" width="36" height="28" rx="6" fill="#FAF3E8" stroke="#140803" strokeWidth="2.2" />
        <line x1="4" y1="15" x2="40" y2="15" stroke="#140803" strokeWidth="1.8" />
        <circle cx="9" cy="11.5" r="1.4" fill="#4A220D" />
        <circle cx="14" cy="11.5" r="1.4" fill="#C89654" />
        <path d="M16 21 L11 25.5 L16 30 M28 21 L33 25.5 L28 30 M24 20 L20 31" stroke="#4A220D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === 'mobile') {
    return (
      <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
        <rect x="12" y="4" width="20" height="36" rx="5" fill="#FAF3E8" stroke="#140803" strokeWidth="2.2" />
        <rect x="15" y="9" width="14" height="22" rx="2.5" fill="#7B3F1D" stroke="#140803" strokeWidth="1.5" />
        <circle cx="22" cy="35" r="1.8" fill="#4A220D" />
        <path d="M18 16 H26 M18 21 H24" stroke="#C89654" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'ai') {
    return (
      <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
        <circle cx="22" cy="22" r="16" fill="#FAF3E8" stroke="#140803" strokeWidth="2.2" />
        <circle cx="22" cy="22" r="7" fill="#4A220D" stroke="#140803" strokeWidth="1.6" />
        <path d="M22 8 V15 M22 29 V36 M8 22 H15 M29 22 H36" stroke="#7B3F1D" strokeWidth="2" strokeLinecap="round" />
        <circle cx="22" cy="22" r="2.8" fill="#C89654" />
      </svg>
    );
  }
  if (kind === 'vibe') {
    return (
      <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
        <rect x="5" y="7" width="34" height="30" rx="7" fill="#FAF3E8" stroke="#140803" strokeWidth="2.2" />
        <path d="M13 24 L20 14 L18 21 H26 L19 31 L21 24 Z" fill="#C89654" stroke="#140803" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M31 12 L32.5 15.5 L36 17 L32.5 18.5 L31 22 L29.5 18.5 L26 17 L29.5 15.5 Z" fill="#4A220D" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
      <rect x="8" y="10" width="28" height="24" rx="5" fill="#4A220D" stroke="#140803" strokeWidth="2.2" />
      <rect x="12" y="14" width="20" height="16" rx="3" fill="#7B3F1D" stroke="#C89654" strokeWidth="1.5" />
      <line x1="22" y1="14" x2="22" y2="30" stroke="#140803" strokeWidth="1.5" />
      <line x1="12" y1="22" x2="32" y2="22" stroke="#140803" strokeWidth="1.5" />
      <circle cx="31" cy="13" r="2.2" fill="#FAF3E8" />
    </svg>
  );
}

const FOUNDER_SKILLS = [
  {
    kind: 'video',
    title: 'Video & Visual Editing',
    desc: 'Cinematic product storytelling & motion visuals',
  },
  {
    kind: 'cyber',
    title: 'Cyber Security & Ethical Hacking',
    desc: 'Secure systems, payment integrity & digital defense',
  },
  {
    kind: 'web',
    title: 'Full-Stack Web Development',
    desc: 'Building SWEETIX end-to-end with modern web architecture',
  },
  {
    kind: 'mobile',
    title: 'Mobile Apps Development',
    desc: 'Seamless cross-platform mobile experiences',
  },
  {
    kind: 'ai',
    title: 'AI Mastery',
    desc: 'Intelligent automation, prompt engineering & AI-powered workflows',
  },
  {
    kind: 'vibe',
    title: 'Vibe Coding',
    desc: 'Rapid, creative product engineering turning ideas into live software',
  },
  {
    kind: 'chocolate',
    title: 'Artisanal Chocolate Craft',
    desc: 'Pure cocoa butter formulation & bespoke bar engraving',
  },
];

export default function FounderSkillsMatrix() {
  return (
    <div className="relative z-10 mt-10 pt-8 border-t border-[#D9AD70]/25 space-y-5">
      <div className="text-center lg:text-left space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D9AD70]">
          MY SKILLS • MULTI-DISCIPLINARY BUILDER
        </p>
        <h3 className="font-luxury text-2xl sm:text-3xl font-bold text-[#FFF8EF]">
          Beyond Chocolate: My Digital &amp; Tech Craft
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {FOUNDER_SKILLS.map((skill) => (
          <SkillSpotlightCard key={skill.title} className="p-4">
            <div className="flex items-start gap-3">
              <SkillSketchBadge kind={skill.kind} />
              <div className="space-y-1 min-w-0">
                <h4 className="font-luxury text-sm sm:text-base font-bold text-[#EAC58D] leading-snug">
                  {skill.title}
                </h4>
                <p className="text-xs text-[#F6EBDC]/80 leading-relaxed">{skill.desc}</p>
              </div>
            </div>
          </SkillSpotlightCard>
        ))}
      </div>
    </div>
  );
}
