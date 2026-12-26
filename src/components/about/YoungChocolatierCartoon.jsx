export default function YoungChocolatierCartoon({ className = 'w-full max-w-[400px]' }) {
  return (
    <div className={`relative select-none ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 420 380"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto drop-shadow-[0_22px_40px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <radialGradient id="cocoaGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EAC58D" stopOpacity="0.34" />
            <stop offset="70%" stopColor="#D9AD70" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#140803" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="copperBowl" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F2C88B" />
            <stop offset="55%" stopColor="#C98A4B" />
            <stop offset="100%" stopColor="#7C471E" />
          </linearGradient>
          <linearGradient id="apronGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B1E12" />
            <stop offset="100%" stopColor="#1E0D06" />
          </linearGradient>
          <linearGradient id="meltedCocoa" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4A2312" />
            <stop offset="50%" stopColor="#6E351B" />
            <stop offset="100%" stopColor="#3B1A0C" />
          </linearGradient>
        </defs>

        {/* Warm Ambient Aura */}
        <circle cx="210" cy="195" r="165" fill="url(#cocoaGlow)" />

        {/* Wooden Studio Counter */}
        <rect x="38" y="305" width="344" height="22" rx="11" fill="#2C150B" stroke="#D9AD70" strokeOpacity="0.35" strokeWidth="1.5" />
        <rect x="54" y="327" width="312" height="10" rx="5" fill="#140803" opacity="0.65" />

        {/* School Backpack (Class 10th Student Touch) */}
        <g className="animate-sweetix-float-slow" style={{ animationDelay: '0.4s' }}>
          <rect x="56" y="230" width="54" height="72" rx="14" fill="#7C4327" stroke="#EAC58D" strokeWidth="1.8" />
          <path d="M56 254 C56 238 110 238 110 254" fill="#5D301A" />
          <rect x="66" y="266" width="34" height="24" rx="7" fill="#3E1E10" stroke="#D9AD70" strokeWidth="1.2" />
          <path d="M74 230 C74 216 92 216 92 230" stroke="#EAC58D" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {/* Notebook peeking out */}
          <rect x="67" y="216" width="24" height="20" rx="3" transform="rotate(-10 67 216)" fill="#FFF8EF" stroke="#D9AD70" strokeWidth="1.2" />
          <line x1="72" y1="222" x2="86" y2="219" stroke="#704638" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="73" y1="227" x2="85" y2="224" stroke="#C6A16B" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* Young 14-Year-Old Chocolatier Character */}
        <g className="animate-sweetix-float">
          {/* Torso / Shirt */}
          <path d="M148 220 C148 192 232 192 232 220 L238 305 L142 305 Z" fill="#FFF8EF" />
          {/* Chocolatier Apron */}
          <path d="M160 212 L220 212 L226 305 L154 305 Z" fill="url(#apronGrad)" stroke="#EAC58D" strokeWidth="2" />
          {/* Apron Straps */}
          <line x1="168" y1="196" x2="164" y2="214" stroke="#EAC58D" strokeWidth="3" strokeLinecap="round" />
          <line x1="212" y1="196" x2="216" y2="214" stroke="#EAC58D" strokeWidth="3" strokeLinecap="round" />
          {/* Gold SWEETIX Badge on Apron */}
          <rect x="174" y="240" width="32" height="14" rx="7" fill="#EAC58D" />
          <text x="190" y="250" textAnchor="middle" fill="#140803" fontSize="7" fontWeight="800" fontFamily="serif">
            SWEETIX
          </text>

          {/* Neck & Head */}
          <rect x="181" y="178" width="18" height="22" rx="8" fill="#D99B72" />
          <ellipse cx="190" cy="144" rx="34" ry="38" fill="#E3A77F" />
          {/* Ears */}
          <circle cx="155" cy="146" r="6.5" fill="#D99B72" />
          <circle cx="225" cy="146" r="6.5" fill="#D99B72" />
          {/* Voluminous Wavy Hair */}
          <path
            d="M154 140 C152 104 180 92 204 98 C224 102 232 122 226 142 C218 126 206 122 192 123 C176 124 162 129 154 140 Z"
            fill="#1B0E09"
          />
          <path d="M164 108 C176 96 202 96 216 110" stroke="#3B2118" strokeWidth="3" strokeLinecap="round" fill="none" />

          {/* Blinking Eyes & Warm Smile */}
          <g className="animate-sweetix-blink">
            <ellipse cx="177" cy="144" rx="3.4" ry="4" fill="#1E0E08" />
            <circle cx="178.2" cy="142.6" r="1.1" fill="#FFF8EF" />
            <ellipse cx="203" cy="144" rx="3.4" ry="4" fill="#1E0E08" />
            <circle cx="204.2" cy="142.6" r="1.1" fill="#FFF8EF" />
          </g>
          <path d="M170 135 Q177 132 183 135" stroke="#1E0E08" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M197 135 Q203 132 210 135" stroke="#1E0E08" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M181 159 Q190 167 199 159" stroke="#6E2E1D" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* Rosy Cheeks */}
          <ellipse cx="169" cy="154" rx="5" ry="2.6" fill="#D4745E" opacity="0.35" />
          <ellipse cx="211" cy="154" rx="5" ry="2.6" fill="#D4745E" opacity="0.35" />

          {/* Right Arm holding Golden Whisk / Spatula */}
          <path d="M225 222 Q256 236 264 252" stroke="#E3A77F" strokeWidth="13" strokeLinecap="round" fill="none" />
          <line x1="262" y1="248" x2="294" y2="212" stroke="#EAC58D" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="297" cy="208" rx="7" ry="11" transform="rotate(38 297 208)" fill="none" stroke="#EAC58D" strokeWidth="2.4" />
        </g>

        {/* Steaming Copper Cocoa Bowl */}
        <g>
          {/* Rising Aroma Steam Curls */}
          <path
            d="M286 242 Q278 228 288 214 Q296 202 288 190"
            stroke="#EAC58D"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
            className="animate-sweetix-steam"
          />
          <path
            d="M312 240 Q320 226 310 212 Q302 200 310 186"
            stroke="#F6EBDC"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            className="animate-sweetix-steam"
            style={{ animationDelay: '0.9s' }}
          />
          <path
            d="M334 244 Q326 232 334 218"
            stroke="#D9AD70"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            className="animate-sweetix-steam"
            style={{ animationDelay: '1.6s' }}
          />

          {/* Melted Chocolate Surface */}
          <ellipse cx="310" cy="256" rx="46" ry="11" fill="url(#meltedCocoa)" />
          <path d="M284 256 Q310 250 336 256" stroke="#EAC58D" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
          {/* Copper Bowl Body */}
          <path
            d="M262 256 C262 294 282 305 310 305 C338 305 358 294 358 256 Z"
            fill="url(#copperBowl)"
            stroke="#EAC58D"
            strokeWidth="1.6"
          />
          <ellipse cx="310" cy="256" rx="48" ry="10" fill="none" stroke="#F6D7A7" strokeWidth="2.2" />
        </g>

        {/* Floating Heart-Shaped Chocolates */}
        <g className="animate-sweetix-float-slow" style={{ animationDelay: '0.2s' }}>
          <path
            d="M342 132 C342 124 353 122 356 130 C359 122 370 124 370 132 C370 142 356 150 356 150 C356 150 342 142 342 132 Z"
            fill="#4E2514"
            stroke="#EAC58D"
            strokeWidth="1.6"
          />
        </g>
        <g className="animate-sweetix-float" style={{ animationDelay: '1.1s' }}>
          <path
            d="M84 128 C84 121 93 119 96 126 C99 119 108 121 108 128 C108 136 96 143 96 143 C96 143 84 136 84 128 Z"
            fill="#68331B"
            stroke="#EAC58D"
            strokeWidth="1.5"
          />
        </g>

        {/* Floating Cocoa Beans */}
        <g className="animate-sweetix-float" style={{ animationDelay: '0.7s' }}>
          <ellipse cx="118" cy="176" rx="10" ry="6.5" transform="rotate(-24 118 176)" fill="#582B16" stroke="#D9AD70" strokeWidth="1.4" />
          <path d="M111 178 Q118 173 125 174" stroke="#D9AD70" strokeWidth="1" fill="none" />
        </g>
        <g className="animate-sweetix-float-slow" style={{ animationDelay: '1.5s' }}>
          <ellipse cx="356" cy="196" rx="11" ry="7" transform="rotate(28 356 196)" fill="#4B2311" stroke="#EAC58D" strokeWidth="1.4" />
          <path d="M348 193 Q356 196 363 200" stroke="#EAC58D" strokeWidth="1" fill="none" />
        </g>

        {/* Spinning Golden Sparkles */}
        <g className="animate-sweetix-sparkle" style={{ animationDelay: '0.3s' }}>
          <path d="M134 94 L137 102 L145 105 L137 108 L134 116 L131 108 L123 105 L131 102 Z" fill="#EAC58D" />
        </g>
        <g className="animate-sweetix-sparkle" style={{ animationDelay: '1.2s' }}>
          <path d="M274 102 L276 108 L282 110 L276 112 L274 118 L272 112 L266 110 L272 108 Z" fill="#EAC58D" />
        </g>
        <g className="animate-sweetix-sparkle" style={{ animationDelay: '2s' }}>
          <path d="M332 162 L334 167 L339 169 L334 171 L332 176 L330 171 L325 169 L330 167 Z" fill="#FFF8EF" />
        </g>
      </svg>
    </div>
  );
}
