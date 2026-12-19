/**
 * Inline SVG procedural generators for PlayToHeal brand mark, TV/Floor setup diagrams,
 * and all 13 pastel hall thumbnails (with graceful fallback support for ./assets/... paths).
 */

export function getBrandMarkSvg() {
  return `
    <svg class="brand-mark-svg" viewBox="0 0 40 40" width="32" height="32" aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="36" height="36" rx="10" fill="#E5F5EE" stroke="#C9E7D9" stroke-width="1.5" />
      <path
        d="M12.5 28V16.5C12.5 13 15.2 10.5 19.2 10.5C22.8 10.5 25.2 12.6 25.2 15.8C25.2 19.1 22.7 21.1 19 21.1H15.2"
        fill="none"
        stroke="#2E5E4F"
        stroke-width="2.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle cx="27" cy="25.5" r="3.2" fill="#7FB8A0" />
    </svg>
  `;
}

export function getTvHdmiDiagramSvg(lensMode = '1x') {
  const isUltra = lensMode === '0.5x';
  return `
    <svg class="setup-diagram-svg" viewBox="0 0 640 250" role="img" aria-label="TV HDMI connection and tripod camera distance diagram">
      <defs>
        <linearGradient id="screenGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#DCEEF9" />
          <stop offset="100%" stop-color="#E5F5EE" />
        </linearGradient>
      </defs>

      <!-- Soft room floor -->
      <rect x="8" y="8" width="624" height="234" rx="18" fill="#FFFDF7" stroke="#DCE8E2" stroke-width="1.5" />
      <line x1="28" y1="196" x2="612" y2="196" stroke="#C9E7D9" stroke-width="2" stroke-dasharray="6 5" />

      <!-- TV / Wall Projector Display -->
      <g>
        <rect x="36" y="42" width="154" height="96" rx="10" fill="#1B312B" />
        <rect x="44" y="50" width="138" height="80" rx="6" fill="url(#screenGrad)" />
        <rect x="97" y="138" width="32" height="16" rx="3" fill="#4C6860" />
        <rect x="76" y="154" width="74" height="8" rx="4" fill="#2E5E4F" />
        <text x="113" y="88" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#1B312B">TV / Projector</text>
        <text x="113" y="106" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="10.5" fill="#4C6860">Browser HDMI Mirror</text>
      </g>

      <!-- Laptop / Host Phone + HDMI Cable -->
      <g>
        <rect x="46" y="168" width="84" height="24" rx="6" fill="#E5F5EE" stroke="#7FB8A0" stroke-width="1.5" />
        <text x="88" y="184" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="10.5" font-weight="600" fill="#1B312B">Laptop / Phone</text>
        <path d="M 130 179 C 166 179, 178 135, 190 112" fill="none" stroke="#2D5A78" stroke-width="2.5" stroke-linecap="round" />
        <rect x="148" y="142" width="44" height="18" rx="5" fill="#DCEEF9" stroke="#2D5A78" stroke-width="1" />
        <text x="170" y="154" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="#2D5A78">HDMI</text>
      </g>

      <!-- Camera FOV Cones (from right tripod side toward player) -->
      <!-- 1x Standard cone: ~7-9 ft -->
      <polygon
        points="548,118 292,52 292,190"
        fill="#7FB8A0"
        fill-opacity="${isUltra ? '0.07' : '0.20'}"
        stroke="#2E5E4F"
        stroke-width="${isUltra ? '1' : '2'}"
        stroke-dasharray="${isUltra ? '4 4' : 'none'}"
      />

      <!-- 0.5x Ultrawide cone: ~4-6 ft -->
      <polygon
        points="426,118 292,58 292,186"
        fill="#2D5A78"
        fill-opacity="${isUltra ? '0.18' : '0.06'}"
        stroke="#2D5A78"
        stroke-width="${isUltra ? '2' : '1'}"
        stroke-dasharray="${isUltra ? 'none' : '4 4'}"
      />

      <!-- Player Silhouette in Center Play Zone -->
      <g>
        <circle cx="292" cy="82" r="14" fill="#C9E7D9" stroke="#2E5E4F" stroke-width="2" />
        <path d="M292 98 L292 146 M262 114 L322 114 M292 146 L274 190 M292 146 L310 190" stroke="#1B312B" stroke-width="4" stroke-linecap="round" />
        <text x="292" y="214" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="11" font-weight="600" fill="#1B312B">Full-Body Play Zone</text>
      </g>

      <!-- Ultrawide 0.5x Tripod Marker -->
      <g opacity="${isUltra ? '1' : '0.45'}">
        <rect x="419" y="102" width="14" height="24" rx="3" fill="#2D5A78" />
        <path d="M426 126 L414 194 M426 126 L438 194 M426 126 L426 194" stroke="#2D5A78" stroke-width="2" stroke-linecap="round" />
        <text x="426" y="42" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600" fill="#2D5A78">0.5× Ultrawide</text>
        <text x="426" y="56" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="10" fill="#2D5A78">~4–6 ft (~1.2–1.8 m)</text>
      </g>

      <!-- Standard 1x Tripod Marker -->
      <g opacity="${isUltra ? '0.45' : '1'}">
        <rect x="541" y="102" width="14" height="24" rx="3" fill="#2E5E4F" />
        <path d="M548 126 L535 194 M548 126 L561 194 M548 126 L548 194" stroke="#2E5E4F" stroke-width="2" stroke-linecap="round" />
        <text x="548" y="42" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600" fill="#2E5E4F">1× Standard</text>
        <text x="548" y="56" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="10" fill="#2E5E4F">~7–9 ft (~2.1–2.7 m)</text>
      </g>

      <!-- Distance Ruler -->
      <line x1="292" y1="226" x2="${isUltra ? '426' : '548'}" y2="226" stroke="${isUltra ? '#2D5A78' : '#2E5E4F'}" stroke-width="2" />
      <circle cx="292" cy="226" r="3.5" fill="${isUltra ? '#2D5A78' : '#2E5E4F'}" />
      <circle cx="${isUltra ? '426' : '548'}" cy="226" r="3.5" fill="${isUltra ? '#2D5A78' : '#2E5E4F'}" />
    </svg>
  `;
}

export function getFloorProjectionDiagramSvg() {
  return `
    <svg class="setup-diagram-svg" viewBox="0 0 640 250" role="img" aria-label="Elevated angled camera covering a 6 by 8 foot floor projection mat">
      <rect x="8" y="8" width="624" height="234" rx="18" fill="#FFFDF7" stroke="#DCE8E2" stroke-width="1.5" />

      <!-- Elevated Projector Unit -->
      <g>
        <rect x="52" y="34" width="66" height="26" rx="7" fill="#1B312B" />
        <circle cx="106" cy="47" r="6" fill="#DCEEF9" />
        <text x="85" y="26" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="10.5" font-weight="600" fill="#1B312B">Projector Beam</text>
        <polygon points="106,52 146,192 418,192" fill="#DCEEF9" fill-opacity="0.45" stroke="#2D5A78" stroke-width="1.2" stroke-dasharray="5 4" />
      </g>

      <!-- 6 x 8 ft Floor Mat -->
      <g>
        <polygon points="146,192 418,192 454,216 112,216" fill="#E5F5EE" stroke="#2E5E4F" stroke-width="2" />
        <line x1="234" y1="192" x2="220" y2="216" stroke="#7FB8A0" stroke-width="1.5" />
        <line x1="330" y1="192" x2="344" y2="216" stroke="#7FB8A0" stroke-width="1.5" />
        <text x="282" y="208" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600" fill="#1B312B">Floor Mat: ~6 × 8 ft (~1.8 × 2.4 m)</text>
      </g>

      <!-- Runner Silhouette -->
      <g>
        <circle cx="282" cy="108" r="13" fill="#C9E7D9" stroke="#2E5E4F" stroke-width="2" />
        <path d="M282 122 L282 158 M260 135 L304 130 M282 158 L266 196 M282 158 L302 192" stroke="#1B312B" stroke-width="4" stroke-linecap="round" />
      </g>

      <!-- Elevated Angled Tripod Camera (NOT waist-high) -->
      <g>
        <polygon points="528,62 146,192 418,192" fill="#7FB8A0" fill-opacity="0.18" stroke="#2E5E4F" stroke-width="1.5" />
        <rect x="520" y="48" width="18" height="26" rx="4" transform="rotate(-24 529 61)" fill="#2E5E4F" />
        <path d="M528 72 L506 212 M528 72 L550 212 M528 72 L528 212" stroke="#2E5E4F" stroke-width="2.2" stroke-linecap="round" />
        <text x="528" y="34" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="11" font-weight="700" fill="#2E5E4F">Elevated Angled Camera</text>
        <text x="528" y="230" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="10" fill="#4C6860">~5.5–6.5 ft (~1.7–2.0 m) tilted down</text>
      </g>

      <!-- Contrast Callout: Not Waist-High -->
      <g>
        <line x1="472" y1="142" x2="496" y2="142" stroke="#B45309" stroke-width="2" stroke-dasharray="3 3" />
        <text x="466" y="138" text-anchor="end" font-family="DM Sans, sans-serif" font-size="10" font-weight="600" fill="#92400E">Avoid waist-high frontal mount</text>
        <text x="466" y="151" text-anchor="end" font-family="DM Sans, sans-serif" font-size="9.5" fill="#4C6860">(occludes ankles on floor mat)</text>
      </g>
    </svg>
  `;
}

export function getHallThumbnailSvg(hall) {
  const num = String(hall.number).padStart(2, '0');
  const bgMint = '#E5F5EE';
  const bgSky = '#DCEEF9';
  const cream = '#FFFDF7';
  const sage = '#7FB8A0';
  const deepSage = '#2E5E4F';
  const deepSky = '#2D5A78';
  const ink = '#1B312B';

  const motifs = {
    'neon-run': `
      <rect width="320" height="190" fill="${bgMint}" />
      <polygon points="118,22 202,22 292,190 28,190" fill="${cream}" stroke="#C9E7D9" stroke-width="2" />
      <line x1="145" y1="22" x2="108" y2="190" stroke="${sage}" stroke-width="2.5" stroke-dasharray="10 8" />
      <line x1="175" y1="22" x2="212" y2="190" stroke="${sage}" stroke-width="2.5" stroke-dasharray="10 8" />
      <rect x="132" y="110" width="56" height="18" rx="6" fill="${deepSage}" />
      <circle cx="160" cy="64" r="14" fill="${deepSky}" />
    `,
    'taekwondo-game': `
      <rect width="320" height="190" fill="${bgSky}" />
      <circle cx="160" cy="96" r="56" fill="${cream}" stroke="#B8D9EC" stroke-width="2" />
      <circle cx="160" cy="96" r="36" fill="${bgMint}" stroke="${deepSky}" stroke-width="3" />
      <path d="M126 116 L194 74 M142 74 L182 118" stroke="${deepSage}" stroke-width="5" stroke-linecap="round" />
    `,
    'taekwondo-practice': `
      <rect width="320" height="190" fill="${bgMint}" />
      <rect x="44" y="34" width="232" height="122" rx="14" fill="${cream}" stroke="#C9E7D9" stroke-width="2" />
      <circle cx="105" cy="95" r="24" fill="${bgSky}" stroke="${deepSky}" stroke-width="2.5" />
      <circle cx="160" cy="95" r="24" fill="${bgMint}" stroke="${deepSage}" stroke-width="2.5" />
      <circle cx="215" cy="95" r="24" fill="${bgSky}" stroke="${deepSky}" stroke-width="2.5" />
      <path d="M84 134 H236" stroke="${sage}" stroke-width="3" stroke-linecap="round" />
    `,
    'boxing-practice': `
      <rect width="320" height="190" fill="${bgSky}" />
      <line x1="160" y1="0" x2="160" y2="38" stroke="${ink}" stroke-width="4" />
      <rect x="130" y="38" width="60" height="106" rx="22" fill="${deepSky}" />
      <rect x="130" y="76" width="60" height="22" fill="${cream}" opacity="0.85" />
      <circle cx="96" cy="94" r="18" fill="${bgMint}" stroke="${deepSage}" stroke-width="2.5" />
      <circle cx="224" cy="94" r="18" fill="${bgMint}" stroke="${deepSage}" stroke-width="2.5" />
    `,
    'aliens-attack': `
      <rect width="320" height="190" fill="${bgSky}" />
      <path d="M24 166 Q160 120 296 166 L296 190 L24 190 Z" fill="#C9E7D9" />
      <path d="M52 44 L86 44 M234 44 L268 44 M52 146 L86 146 M234 146 L268 146" stroke="${deepSky}" stroke-width="3" stroke-linecap="round" />
      <ellipse cx="160" cy="84" rx="44" ry="18" fill="${cream}" stroke="${deepSky}" stroke-width="2.5" />
      <circle cx="160" cy="76" r="14" fill="${sage}" />
    `,
    'zombie-attack': `
      <rect width="320" height="190" fill="${bgMint}" />
      <path d="M160 32 L222 58 V104 C222 138 192 160 160 170 C128 160 98 138 98 104 V58 Z" fill="${cream}" stroke="${deepSage}" stroke-width="3" />
      <path d="M134 98 L152 116 L188 78" fill="none" stroke="${deepSky}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
    `,
    'airbender': `
      <rect width="320" height="190" fill="${bgSky}" />
      <circle cx="160" cy="95" r="36" fill="${cream}" stroke="${deepSky}" stroke-width="2.5" />
      <circle cx="160" cy="95" r="18" fill="${sage}" />
      <path d="M74 95 C96 56, 224 56, 246 95" fill="none" stroke="${deepSage}" stroke-width="3" stroke-linecap="round" />
      <path d="M88 122 C116 148, 204 148, 232 122" fill="none" stroke="${deepSky}" stroke-width="3" stroke-linecap="round" />
    `,
    'forest-jeep': `
      <rect width="320" height="190" fill="${bgMint}" />
      <polygon points="62,130 92,48 122,130" fill="#A8D8C2" />
      <polygon points="204,130 232,54 260,130" fill="#A8D8C2" />
      <rect x="92" y="108" width="136" height="48" rx="12" fill="${cream}" stroke="${deepSage}" stroke-width="2.5" />
      <path d="M114 108 V72 H206 V108" fill="none" stroke="${deepSage}" stroke-width="4" stroke-linejoin="round" />
      <circle cx="122" cy="158" r="13" fill="${ink}" />
      <circle cx="198" cy="158" r="13" fill="${ink}" />
    `,
    'pickleball-court': `
      <rect width="320" height="190" fill="${bgSky}" />
      <rect x="48" y="34" width="224" height="122" rx="10" fill="${cream}" stroke="${deepSky}" stroke-width="2.5" />
      <line x1="160" y1="34" x2="160" y2="156" stroke="${deepSage}" stroke-width="3" />
      <line x1="116" y1="34" x2="116" y2="156" stroke="#B8D9EC" stroke-width="2" />
      <line x1="204" y1="34" x2="204" y2="156" stroke="#B8D9EC" stroke-width="2" />
      <circle cx="196" cy="78" r="11" fill="${sage}" stroke="${deepSage}" stroke-width="2" />
    `,
    'badminton-court': `
      <rect width="320" height="190" fill="${bgSky}" />
      <rect x="48" y="42" width="224" height="114" rx="10" fill="${cream}" stroke="${deepSky}" stroke-width="2.5" />
      <line x1="160" y1="42" x2="160" y2="156" stroke="${deepSky}" stroke-width="3" stroke-dasharray="4 4" />
      <path d="M84 114 Q160 32 236 108" fill="none" stroke="${deepSage}" stroke-width="2.5" stroke-dasharray="6 5" />
      <polygon points="232,102 246,96 242,112" fill="${deepSage}" />
    `,
    'yoga-room': `
      <rect width="320" height="190" fill="${bgMint}" />
      <circle cx="160" cy="96" r="58" fill="${cream}" stroke="#C9E7D9" stroke-width="2" />
      <circle cx="160" cy="96" r="36" fill="${bgSky}" opacity="0.65" />
      <path d="M160 54 C178 78, 178 112, 160 132 C142 112, 142 78, 160 54 Z" fill="${deepSage}" opacity="0.85" />
      <path d="M114 128 Q160 104 206 128" fill="none" stroke="${deepSky}" stroke-width="2.5" stroke-linecap="round" />
    `,
    'stretch-hall': `
      <rect width="320" height="190" fill="${bgMint}" />
      <path d="M62 146 V78 Q160 36 258 78 V146 Z" fill="${cream}" stroke="#C9E7D9" stroke-width="2" />
      <circle cx="160" cy="100" r="30" fill="none" stroke="${sage}" stroke-width="5" />
      <path d="M160 70 A30 30 0 0 1 190 100" fill="none" stroke="${deepSage}" stroke-width="5" stroke-linecap="round" />
    `,
    'breathing-hall': `
      <rect width="320" height="190" fill="${bgSky}" />
      <circle cx="160" cy="95" r="64" fill="${cream}" opacity="0.55" />
      <circle cx="160" cy="95" r="44" fill="${bgMint}" stroke="${sage}" stroke-width="2" />
      <circle cx="160" cy="95" r="24" fill="${deepSky}" opacity="0.82" />
    `,
  };

  const inner = motifs[hall.id] || motifs['neon-run'];

  return `
    <svg class="hall-thumb-svg" viewBox="0 0 320 190" aria-hidden="true" focusable="false">
      ${inner}
      <text x="18" y="28" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600" fill="${ink}">#${num}</text>
    </svg>
  `;
}

export function renderHallThumbnailHtml(hall) {
  return `
    <div class="hall-thumb">
      ${getHallThumbnailSvg(hall)}
      <img
        class="hall-thumb-img"
        src="${hall.thumbPath}"
        alt="${hall.name} hall preview"
        loading="lazy"
        referrerpolicy="no-referrer"
        onload="this.classList.add('is-loaded')"
        onerror="this.remove()"
      />
    </div>
  `;
}
