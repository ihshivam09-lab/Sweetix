export function RoastingMeltingScene() {
  return (
    <svg viewBox="0 0 180 120" fill="none" className="w-full h-28" aria-hidden="true">
      <rect width="180" height="120" rx="16" fill="#140803" />
      <path d="M56 38 Q50 28 57 18" stroke="#EAC58D" strokeWidth="2" strokeLinecap="round" className="animate-sweetix-steam" />
      <path d="M90 34 Q96 24 89 14" stroke="#F6EBDC" strokeWidth="2" strokeLinecap="round" className="animate-sweetix-steam" style={{ animationDelay: '0.8s' }} />
      <path d="M122 38 Q116 28 123 18" stroke="#D9AD70" strokeWidth="2" strokeLinecap="round" className="animate-sweetix-steam" style={{ animationDelay: '1.5s' }} />
      <ellipse cx="90" cy="54" rx="44" ry="10" fill="#5A2A15" stroke="#EAC58D" strokeWidth="1.6" />
      <circle cx="76" cy="53" r="3" fill="#8B4524" className="animate-sweetix-float" />
      <circle cx="102" cy="54" r="3.5" fill="#7D3B1D" className="animate-sweetix-float-slow" />
      <path d="M46 54 C46 92 64 102 90 102 C116 102 134 92 134 54 Z" fill="#B5753C" stroke="#EAC58D" strokeWidth="1.6" />
      <ellipse cx="32" cy="74" rx="8" ry="5" transform="rotate(-20 32 74)" fill="#582B16" stroke="#D9AD70" strokeWidth="1.2" className="animate-sweetix-float" />
      <ellipse cx="148" cy="76" rx="8" ry="5" transform="rotate(24 148 76)" fill="#582B16" stroke="#D9AD70" strokeWidth="1.2" className="animate-sweetix-float-slow" />
    </svg>
  );
}

export function SilkTemperingScene() {
  return (
    <svg viewBox="0 0 180 120" fill="none" className="w-full h-28" aria-hidden="true">
      <rect width="180" height="120" rx="16" fill="#140803" />
      <ellipse cx="90" cy="84" rx="54" ry="16" fill="#47200F" stroke="#EAC58D" strokeWidth="1.5" />
      <path d="M54 84 Q90 72 126 84" stroke="#EAC58D" strokeOpacity="0.6" strokeWidth="2" fill="none" />
      <g className="animate-sweetix-float">
        <line x1="90" y1="22" x2="90" y2="66" stroke="#EAC58D" strokeWidth="5" strokeLinecap="round" />
        <rect x="78" y="62" width="24" height="18" rx="5" fill="#D9AD70" />
        <path d="M84 80 C84 90 96 90 96 80" fill="#5A2A15" />
      </g>
      <path d="M38 36 L40 42 L46 44 L40 46 L38 52 L36 46 L30 44 L36 42 Z" fill="#EAC58D" className="animate-sweetix-sparkle" />
      <path d="M142 38 L144 43 L149 45 L144 47 L142 52 L140 47 L135 45 L140 43 Z" fill="#FFF8EF" className="animate-sweetix-sparkle" style={{ animationDelay: '1s' }} />
    </svg>
  );
}

export function GoldEngravingScene() {
  return (
    <svg viewBox="0 0 180 120" fill="none" className="w-full h-28" aria-hidden="true">
      <rect width="180" height="120" rx="16" fill="#140803" />
      <rect x="34" y="42" width="112" height="54" rx="10" fill="#4A2211" stroke="#EAC58D" strokeWidth="1.8" />
      <rect x="42" y="50" width="96" height="38" rx="6" fill="#35160A" stroke="#D9AD70" strokeOpacity="0.5" />
      <text x="90" y="73" textAnchor="middle" fill="#EAC58D" fontSize="12" fontWeight="700" fontFamily="serif">
        SWEETIX
      </text>
      <g className="animate-sweetix-float">
        <line x1="126" y1="18" x2="104" y2="54" stroke="#EAC58D" strokeWidth="4.5" strokeLinecap="round" />
        <polygon points="101,58 107,55 103,51" fill="#FFF8EF" />
      </g>
      <path d="M104 42 L106 47 L111 49 L106 51 L104 56 L102 51 L97 49 L102 47 Z" fill="#EAC58D" className="animate-sweetix-sparkle" />
    </svg>
  );
}

export function ThermalGelPackScene() {
  return (
    <svg viewBox="0 0 180 120" fill="none" className="w-full h-28" aria-hidden="true">
      <rect width="180" height="120" rx="16" fill="#140803" />
      <g className="animate-sweetix-float">
        <rect x="48" y="38" width="84" height="56" rx="12" fill="#241007" stroke="#EAC58D" strokeWidth="1.8" />
        <line x1="90" y1="38" x2="90" y2="94" stroke="#EAC58D" strokeWidth="3" />
        <line x1="48" y1="66" x2="132" y2="66" stroke="#EAC58D" strokeWidth="3" />
        <rect x="74" y="28" width="32" height="12" rx="6" fill="#7DD3FC" fillOpacity="0.25" stroke="#7DD3FC" strokeWidth="1.4" />
      </g>
      <g className="animate-sweetix-sparkle">
        <circle cx="32" cy="40" r="3" fill="#7DD3FC" />
        <line x1="32" y1="33" x2="32" y2="47" stroke="#7DD3FC" strokeWidth="1.4" />
        <line x1="25" y1="40" x2="39" y2="40" stroke="#7DD3FC" strokeWidth="1.4" />
      </g>
      <g className="animate-sweetix-sparkle" style={{ animationDelay: '1.1s' }}>
        <circle cx="148" cy="46" r="3" fill="#7DD3FC" />
        <line x1="148" y1="39" x2="148" y2="53" stroke="#7DD3FC" strokeWidth="1.4" />
        <line x1="141" y1="46" x2="155" y2="46" stroke="#7DD3FC" strokeWidth="1.4" />
      </g>
    </svg>
  );
}
