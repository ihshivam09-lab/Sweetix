const RISING_BROKEN_CHOCOLATES = [
  { id: 1, type: 'shard', x: 8, y: 76, delay: '0s', rot: '-18deg', scale: 0.96 },
  { id: 2, type: 'halvedTruffle', x: 14, y: 46, delay: '0.35s', rot: '-12deg', scale: 0.95 },
  { id: 3, type: 'chunk', x: 21, y: 22, delay: '0.7s', rot: '14deg', scale: 1.0 },
  { id: 4, type: 'almondBark', x: 30, y: 12, delay: '1.0s', rot: '-16deg', scale: 0.92 },
  { id: 5, type: 'crumbs', x: 40, y: 8, delay: '0.5s', rot: '10deg', scale: 1.0 },
  { id: 6, type: 'shard', x: 50, y: 6, delay: '0.9s', rot: '6deg', scale: 1.04 },
  { id: 7, type: 'halvedTruffle', x: 60, y: 9, delay: '1.2s', rot: '15deg', scale: 0.95 },
  { id: 8, type: 'almondBark', x: 70, y: 13, delay: '0.25s', rot: '18deg', scale: 1.0 },
  { id: 9, type: 'chunk', x: 80, y: 23, delay: '0.8s', rot: '-20deg', scale: 0.94 },
  { id: 10, type: 'shard', x: 87, y: 43, delay: '1.3s', rot: '22deg', scale: 0.92 },
  { id: 11, type: 'crumbs', x: 92, y: 69, delay: '0.55s', rot: '-14deg', scale: 1.0 },
  { id: 12, type: 'chunk', x: 10, y: 60, delay: '1.45s', rot: '-8deg', scale: 0.88 },
  { id: 13, type: 'almondBark', x: 25, y: 32, delay: '1.1s', rot: '24deg', scale: 0.88 },
  { id: 14, type: 'halvedTruffle', x: 75, y: 33, delay: '1.55s', rot: '-17deg', scale: 0.88 },
  { id: 15, type: 'shard', x: 89, y: 56, delay: '0.95s', rot: '11deg', scale: 0.9 },
  { id: 16, type: 'crumbs', x: 17, y: 85, delay: '1.35s', rot: '-12deg', scale: 0.92 },
  { id: 17, type: 'almondBark', x: 83, y: 84, delay: '1.65s', rot: '16deg', scale: 0.9 },
  { id: 18, type: 'chunk', x: 48, y: 18, delay: '1.85s', rot: '-9deg', scale: 0.86 },
  { id: 19, type: 'halvedTruffle', x: 35, y: 24, delay: '1.75s', rot: '13deg', scale: 0.86 },
];

function BrokenChocolateSketchGlyph({ type }) {
  if (type === 'shard') {
    // Snapped couverture bar shard with jagged broken edges
    return (
      <svg viewBox="0 0 56 56" className="w-10 h-10 sm:w-12 sm:h-12" fill="none">
        <path
          d="M10 16 L36 10 L44 22 L38 28 L46 37 L18 44 L12 31 L16 24 Z"
          fill="#4A220D"
          stroke="#140803"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path d="M16 18 L34 14 L38 22 L20 26 Z" fill="#7B3F1D" stroke="#140803" strokeWidth="1.4" />
        <path d="M18 30 L34 26 L38 35 L21 39 Z" fill="#7B3F1D" stroke="#140803" strokeWidth="1.4" />
        <path d="M36 10 L44 22 L38 28 L46 37" stroke="#FAF3E8" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="48" cy="16" r="2" fill="#C89654" />
        <circle cx="49" cy="29" r="1.5" fill="#FAF3E8" />
      </svg>
    );
  }
  if (type === 'halvedTruffle') {
    // Halved truffle with gooey cocoa center
    return (
      <svg viewBox="0 0 56 56" className="w-10 h-10 sm:w-12 sm:h-12" fill="none">
        <path
          d="M10 32 C10 18 20 12 28 12 C36 12 46 18 46 32 L38 38 L28 34 L18 38 Z"
          fill="#4A220D"
          stroke="#140803"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Gooey molten cocoa center */}
        <path
          d="M16 31 C16 23 22 20 28 20 C34 20 40 23 40 31 C36 37 33 42 30 35 C27 41 22 36 16 31 Z"
          fill="#C89654"
          stroke="#140803"
          strokeWidth="1.8"
        />
        <path d="M21 25 Q27 21 33 25" stroke="#FAF3E8" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'almondBark') {
    // Cracked almond-bark piece with roasted almonds
    return (
      <svg viewBox="0 0 56 56" className="w-10 h-10 sm:w-12 sm:h-12" fill="none">
        <path
          d="M8 24 L24 12 L46 18 L42 36 L26 44 L12 36 Z"
          fill="#7B3F1D"
          stroke="#140803"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <ellipse cx="22" cy="25" rx="5.5" ry="3.5" transform="rotate(-24 22 25)" fill="#FAF3E8" stroke="#140803" strokeWidth="1.5" />
        <ellipse cx="34" cy="30" rx="5.5" ry="3.5" transform="rotate(20 34 30)" fill="#C89654" stroke="#140803" strokeWidth="1.5" />
        <path d="M24 12 L28 22 L20 32" stroke="#140803" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'crumbs') {
    // Floating cocoa crumbs & sparkle dust
    return (
      <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-10 sm:h-10" fill="none">
        <polygon points="14,16 20,13 22,20 15,22" fill="#4A220D" stroke="#140803" strokeWidth="1.8" />
        <polygon points="28,24 35,22 36,29 29,31" fill="#7B3F1D" stroke="#140803" strokeWidth="1.8" />
        <polygon points="18,32 23,30 24,36 17,37" fill="#C89654" stroke="#140803" strokeWidth="1.5" />
        <path d="M32 10 L34 14 L38 16 L34 18 L32 22 L30 18 L26 16 L30 14 Z" fill="#FAF3E8" />
      </svg>
    );
  }
  // Broken chocolate chunk with cross-hatched ink edge
  return (
    <svg viewBox="0 0 56 56" className="w-10 h-10 sm:w-12 sm:h-12" fill="none">
      <path
        d="M12 18 L30 11 L44 19 L40 38 L22 44 L10 34 Z"
        fill="#4A220D"
        stroke="#140803"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path d="M12 18 L28 24 L44 19" stroke="#C89654" strokeWidth="1.6" />
      <path d="M28 24 L22 44" stroke="#140803" strokeWidth="1.8" />
      <path d="M16 23 L23 26 M15 28 L22 31" stroke="#FAF3E8" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export default function ChocolateSunriseBurst({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Rising Sun Halo & Sunburst Golden Rays */}
      <svg
        viewBox="0 0 1200 600"
        fill="none"
        className="w-full h-full object-cover opacity-85"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <radialGradient id="sunriseHalo" cx="50%" cy="90%" r="60%">
            <stop offset="0%" stopColor="#EAC58D" stopOpacity="0.48" />
            <stop offset="38%" stopColor="#C89654" stopOpacity="0.24" />
            <stop offset="76%" stopColor="#4A220D" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#140803" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1200" height="600" fill="url(#sunriseHalo)" />

        {/* Radiant Sunburst Lines */}
        <g stroke="#EAC58D" strokeOpacity="0.24" strokeWidth="1.5" strokeDasharray="6 8">
          <line x1="600" y1="560" x2="110" y2="110" />
          <line x1="600" y1="560" x2="290" y2="35" />
          <line x1="600" y1="560" x2="460" y2="10" />
          <line x1="600" y1="560" x2="600" y2="0" />
          <line x1="600" y1="560" x2="740" y2="10" />
          <line x1="600" y1="560" x2="910" y2="35" />
          <line x1="600" y1="560" x2="1090" y2="110" />
        </g>

        {/* Sun Disc Rising Over Horizon */}
        <circle
          cx="600"
          cy="540"
          r="165"
          fill="#EAC58D"
          fillOpacity="0.16"
          stroke="#D9AD70"
          strokeOpacity="0.5"
          strokeWidth="1.8"
          className="animate-sweetix-float-slow"
        />
      </svg>

      {/* 19 Rising Broken Chocolate Shards, Halved Truffles, Almond Bark & Crumbs */}
      {RISING_BROKEN_CHOCOLATES.map((item) => (
        <div
          key={item.id}
          className="absolute animate-sweetix-sunrise-rise"
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            animationDelay: item.delay,
            '--sw-rot': item.rot,
            transform: `translate(-50%, 0px) rotate(${item.rot}) scale(${item.scale})`,
          }}
        >
          <BrokenChocolateSketchGlyph type={item.type} />
        </div>
      ))}
    </div>
  );
}
