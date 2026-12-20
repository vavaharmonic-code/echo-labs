/* Custom crisp SVG card artwork for ECHO LABS */
export const CARD_ART = {
  echo: `
    <svg viewBox="0 0 200 90" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="90" fill="#0B1020"/>
      <circle cx="48" cy="45" r="10" fill="none" stroke="#38BDF8" stroke-width="2" opacity="0.9"/>
      <circle cx="48" cy="45" r="22" fill="none" stroke="#38BDF8" stroke-width="1.6" opacity="0.55"/>
      <circle cx="48" cy="45" r="34" fill="none" stroke="#60A5FA" stroke-width="1.2" opacity="0.32"/>
      <line x1="48" y1="45" x2="112" y2="20" stroke="#7DD3FC" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="112" y1="20" x2="156" y2="54" stroke="#FDE047" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="92" y="13" width="44" height="6" rx="3" transform="rotate(8 114 16)" fill="#E0F2FE"/>
      <circle cx="48" cy="45" r="6" fill="#38BDF8"/>
      <circle cx="158" cy="56" r="12" fill="rgba(253,224,71,0.22)"/>
      <path d="M158 45a8 8 0 0 0-8 8v5l-2 2h20l-2-2v-5a8 8 0 0 0-8-8z" fill="#FACC15"/>
      <circle cx="158" cy="63" r="2.2" fill="#FEF08A"/>
    </svg>
  `,
  magnet: `
    <svg viewBox="0 0 200 90" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="90" fill="#EFF6FF"/>
      <path d="M40 72 Q100 -8 160 72" fill="none" stroke="#93C5FD" stroke-width="2" stroke-dasharray="4 5"/>
      <path d="M62 72 Q100 18 138 72" fill="none" stroke="#60A5FA" stroke-width="1.6" stroke-dasharray="3 4"/>
      <circle cx="52" cy="48" r="16" fill="#EF4444" stroke="#FEE2E2" stroke-width="2.5"/>
      <text x="52" y="53" text-anchor="middle" fill="#FFFFFF" font-size="14" font-weight="800" font-family="Inter, sans-serif">N</text>
      <circle cx="148" cy="48" r="16" fill="#1976D2" stroke="#DBEAFE" stroke-width="2.5"/>
      <text x="148" y="53" text-anchor="middle" fill="#FFFFFF" font-size="14" font-weight="800" font-family="Inter, sans-serif">S</text>
      <circle cx="100" cy="30" r="11" fill="#94A3B8" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="96" cy="26" r="3" fill="#FFFFFF" opacity="0.7"/>
      <circle cx="100" cy="72" r="10" fill="#DCFCE7" stroke="#10B981" stroke-width="2.5"/>
    </svg>
  `,
  glider: `
    <svg viewBox="0 0 200 90" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#BAE6FD"/>
          <stop offset="100%" stop-color="#F0F9FF"/>
        </linearGradient>
      </defs>
      <rect width="200" height="90" fill="url(#sky)"/>
      <path d="M18 68 C58 58 100 42 178 30" fill="none" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="5 5"/>
      <path d="M22 76 C65 70 112 58 165 44" fill="none" stroke="#38BDF8" stroke-width="1.5" opacity="0.65"/>
      <!-- Paper Glider -->
      <g transform="translate(106,36) rotate(-14)">
        <polygon points="-22,-6 24,0 -22,12 -10,2" fill="#FFFFFF" stroke="#0284C7" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="-10,2 24,0 -18,10" fill="#CBD5E1"/>
      </g>
      <!-- Fan -->
      <circle cx="50" cy="68" r="14" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>
      <path d="M50 56 L55 68 L45 68 Z" fill="#38BDF8"/>
      <path d="M62 68 L50 73 L50 63 Z" fill="#7DD3FC"/>
      <!-- Exit Window -->
      <rect x="174" y="14" width="14" height="34" rx="3" fill="#DCFCE7" stroke="#10B981" stroke-width="2.5"/>
    </svg>
  `,
  chain: `
    <svg viewBox="0 0 200 90" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="90" fill="#FFFBEB"/>
      <!-- Angled ramp -->
      <line x1="16" y1="22" x2="78" y2="54" stroke="#B45309" stroke-width="6" stroke-linecap="round"/>
      <circle cx="34" cy="23" r="8" fill="#1976D2"/>
      <!-- Spring -->
      <path d="M84 68 L90 56 L96 68 L102 56 L108 68" fill="none" stroke="#10B981" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Dominoes -->
      <rect x="122" y="42" width="7" height="32" rx="1.5" transform="rotate(14 125 74)" fill="#F59E0B" stroke="#92400E" stroke-width="1"/>
      <rect x="140" y="42" width="7" height="32" rx="1.5" transform="rotate(6 143 74)" fill="#F59E0B" stroke="#92400E" stroke-width="1"/>
      <rect x="156" y="42" width="7" height="32" rx="1.5" fill="#F59E0B" stroke="#92400E" stroke-width="1"/>
      <!-- Goal Switch -->
      <rect x="172" y="54" width="18" height="20" rx="3" fill="#10B981"/>
      <circle cx="181" cy="48" r="5" fill="#EF4444"/>
      <line x1="14" y1="76" x2="190" y2="76" stroke="#78350F" stroke-width="3"/>
    </svg>
  `,
};
