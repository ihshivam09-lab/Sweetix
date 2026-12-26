export function Chapter1StudySketch() {
  return (
    <svg viewBox="0 0 240 160" fill="none" className="w-full h-36" aria-hidden="true">
      <rect width="240" height="160" rx="16" fill="#FAF3E8" stroke="#140803" strokeWidth="2.2" />
      {/* Cross-hatching background shadow */}
      <path d="M16 132 H224" stroke="#140803" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M22 140 L34 134 M42 140 L54 134 M62 140 L74 134" stroke="#4A220D" strokeWidth="1.4" />
      {/* Open Class 10th Notebook */}
      <path d="M40 132 L54 92 H112 L100 132 Z" fill="#FFFFFF" stroke="#140803" strokeWidth="2" />
      <path d="M112 92 H166 L154 132 H100 Z" fill="#FFF8EF" stroke="#140803" strokeWidth="2" />
      <text x="64" y="108" fill="#4A220D" fontSize="8" fontWeight="700" fontFamily="serif">
        Class 10
      </text>
      <path d="M62 116 H94 M60 123 H90" stroke="#140803" strokeWidth="1.4" strokeDasharray="3 2" />
      {/* Sketched Chocolate Bar Recipe on Right Page */}
      <rect x="122" y="100" width="28" height="20" rx="3" fill="#7B3F1D" stroke="#140803" strokeWidth="1.6" />
      <line x1="131" y1="100" x2="131" y2="120" stroke="#140803" strokeWidth="1.2" />
      <line x1="140" y1="100" x2="140" y2="120" stroke="#140803" strokeWidth="1.2" />
      {/* Young Shivam Sketching */}
      <g className="animate-sweetix-float">
        <circle cx="118" cy="48" r="18" fill="#FAF3E8" stroke="#140803" strokeWidth="2.2" />
        <path d="M100 44 C102 27 124 24 134 36 C130 33 114 34 100 44 Z" fill="#140803" />
        <circle cx="112" cy="48" r="2" fill="#140803" className="animate-sweetix-blink" />
        <circle cx="124" cy="48" r="2" fill="#140803" className="animate-sweetix-blink" />
        <path d="M114 56 Q118 60 122 56" stroke="#140803" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M96 92 C96 72 140 72 140 92" fill="#4A220D" stroke="#140803" strokeWidth="2.2" />
      </g>
      {/* Ink Sparkles */}
      <path d="M188 40 L191 48 L199 51 L191 54 L188 62 L185 54 L177 51 L185 48 Z" fill="#C89654" stroke="#140803" strokeWidth="1.2" className="animate-sweetix-sparkle" />
    </svg>
  );
}

export function Chapter2MeltingSketch() {
  return (
    <svg viewBox="0 0 240 160" fill="none" className="w-full h-36" aria-hidden="true">
      <rect width="240" height="160" rx="16" fill="#FAF3E8" stroke="#140803" strokeWidth="2.2" />
      {/* Rising Steam */}
      <path d="M96 60 Q90 46 98 34" stroke="#7B3F1D" strokeWidth="2" strokeLinecap="round" className="animate-sweetix-steam" />
      <path d="M122 56 Q128 42 120 30" stroke="#140803" strokeWidth="1.8" strokeLinecap="round" className="animate-sweetix-steam" style={{ animationDelay: '0.8s' }} />
      {/* Copper Bowl in Ink & Chocolate Wash */}
      <ellipse cx="120" cy="78" rx="52" ry="12" fill="#4A220D" stroke="#140803" strokeWidth="2.2" />
      <path d="M68 78 C68 122 88 134 120 134 C152 134 172 122 172 78 Z" fill="#C89654" stroke="#140803" strokeWidth="2.2" />
      <path d="M84 114 Q120 124 156 114" stroke="#140803" strokeWidth="1.4" strokeDasharray="3 3" />
      {/* Whisk */}
      <g className="animate-sweetix-float">
        <line x1="158" y1="26" x2="128" y2="74" stroke="#140803" strokeWidth="3.2" strokeLinecap="round" />
        <ellipse cx="124" cy="78" rx="8" ry="12" transform="rotate(32 124 78)" fill="none" stroke="#140803" strokeWidth="2" />
      </g>
      {/* Sketched Cocoa Beans */}
      <ellipse cx="42" cy="116" rx="11" ry="7" transform="rotate(-20 42 116)" fill="#7B3F1D" stroke="#140803" strokeWidth="1.8" />
      <ellipse cx="198" cy="114" rx="11" ry="7" transform="rotate(24 198 114)" fill="#4A220D" stroke="#140803" strokeWidth="1.8" />
    </svg>
  );
}

export function Chapter3EngravingSketch() {
  return (
    <svg viewBox="0 0 240 160" fill="none" className="w-full h-36" aria-hidden="true">
      <rect width="240" height="160" rx="16" fill="#FAF3E8" stroke="#140803" strokeWidth="2.2" />
      {/* Engraved Chocolate Bar */}
      <rect x="44" y="54" width="152" height="66" rx="10" fill="#4A220D" stroke="#140803" strokeWidth="2.4" />
      <rect x="54" y="64" width="132" height="46" rx="6" fill="#7B3F1D" stroke="#C89654" strokeWidth="1.6" />
      <text x="120" y="93" textAnchor="middle" fill="#FAF3E8" fontSize="16" fontWeight="700" fontFamily="serif">
        SWEETIX
      </text>
      {/* Gold Shimmer Lines & Chisel */}
      <g className="animate-sweetix-float">
        <line x1="176" y1="22" x2="146" y2="66" stroke="#140803" strokeWidth="4" strokeLinecap="round" />
        <line x1="176" y1="22" x2="146" y2="66" stroke="#C89654" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <path d="M144 48 L146 54 L152 56 L146 58 L144 64 L142 58 L136 56 L142 54 Z" fill="#C89654" stroke="#140803" strokeWidth="1.2" className="animate-sweetix-sparkle" />
    </svg>
  );
}

export function Chapter4IndiaMapSketch() {
  return (
    <svg viewBox="0 0 240 160" fill="none" className="w-full h-36" aria-hidden="true">
      <rect width="240" height="160" rx="16" fill="#FAF3E8" stroke="#140803" strokeWidth="2.2" />
      {/* Sketched Map Silhouette of India */}
      <path
        d="M112 22 L128 28 L138 46 L158 56 L166 74 L148 90 L132 118 L116 140 L102 114 L84 88 L78 66 L94 46 Z"
        fill="#FFFFFF"
        stroke="#140803"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      {/* Supaul Bihar Pin */}
      <circle cx="138" cy="64" r="4.5" fill="#C89654" stroke="#140803" strokeWidth="1.6" />
      {/* Flying Thermal Gel-Pack Box */}
      <g className="animate-sweetix-float">
        <rect x="92" y="64" width="52" height="36" rx="7" fill="#4A220D" stroke="#140803" strokeWidth="2" />
        <line x1="118" y1="64" x2="118" y2="100" stroke="#C89654" strokeWidth="2.5" />
        <line x1="92" y1="82" x2="144" y2="82" stroke="#C89654" strokeWidth="2.5" />
      </g>
      {/* Cool Frost Sparkles */}
      <circle cx="52" cy="52" r="3" fill="#7B3F1D" className="animate-sweetix-sparkle" />
      <circle cx="188" cy="48" r="3" fill="#C89654" className="animate-sweetix-sparkle" style={{ animationDelay: '0.9s' }} />
    </svg>
  );
}
