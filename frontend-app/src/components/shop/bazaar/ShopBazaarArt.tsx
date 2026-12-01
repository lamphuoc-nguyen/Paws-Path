/**
 * Handcrafted SVG craftsmanship for the Paw Coins Explorer Bazaar (`ShopPanel.tsx`):
 *   - Bevelled Mahogany & Riveted Brass Bazaar Cabinet (`ShopCabinetFrame`)
 *   - Interactive Spinning Golden Paw Coin Medallion (`SpinningPawCoinSvg`)
 *   - Crimson Enamel & Brass Close Stud (`ShopCloseStud`)
 *   - 6 Bespoke Brass Category Tab Emblems (`ShopTabIconSvg`)
 *   - 3 Custom Helper Emblems (`HelperArtSvg`: Sparkle Hint, Wonder Whisper, Streak Shield)
 *   - Emerald Equipped Wax Seal (`EquippedSealSvg`)
 */
import { useId } from 'react';

function useSvgId(): string {
  return 'sb' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

/** Bevelled mahogany & riveted brass Explorer Bazaar backdrop. */
export function ShopCabinetFrame() {
  const id = useSvgId();
  return (
    <svg
      className="sb-frame-bg"
      viewBox="0 0 740 620"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`${id}inner`}>
          <rect x="9" y="9" width="722" height="602" rx="15" />
        </clipPath>
        <filter id={`${id}wood`}>
          <feTurbulence type="fractalNoise" baseFrequency=".012 .28" numOctaves="3" seed="41" />
          <feColorMatrix values="0 0 0 0 .22 0 0 0 0 .09 0 0 0 0 .02 0 0 0 1.2 -.35" />
        </filter>
        <filter id={`${id}grain`}>
          <feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 .44 0 0 0 0 .28 0 0 0 0 .09 0 0 0 1 0" />
        </filter>
        <linearGradient id={`${id}woodGrad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--sb-wood-hi)' }} />
          <stop offset="52%" style={{ stopColor: 'var(--sb-wood-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--sb-wood-lo)' }} />
        </linearGradient>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff7c2" />
          <stop offset="50%" stopColor="#e2a838" />
          <stop offset="100%" stopColor="#834e0f" />
        </linearGradient>
        <radialGradient id={`${id}vig`} cx=".5" cy=".5" r=".74">
          <stop offset=".54" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#4c2606" stopOpacity=".24" />
        </radialGradient>
      </defs>

      <rect x="1.5" y="1.5" width="737" height="617" rx="22" fill={`url(#${id}woodGrad)`} stroke="#331404" strokeWidth="2.6" />
      <rect x="2" y="2" width="736" height="616" rx="21" filter={`url(#${id}wood)`} opacity=".54" />

      <g clipPath={`url(#${id}inner)`}>
        <rect x="9" y="9" width="722" height="602" style={{ fill: 'var(--sb-mat)' }} />
        <g style={{ stroke: 'var(--sb-rule)' }} strokeWidth=".85" fill="none" opacity=".24">
          <circle cx="660" cy="545" r="115" strokeDasharray="3 4" />
          <circle cx="660" cy="545" r="70" />
          <circle cx="88" cy="86" r="82" strokeDasharray="4 5" />
        </g>
        <rect x="9" y="9" width="722" height="602" filter={`url(#${id}grain)`} opacity=".15" />
        <rect x="9" y="9" width="722" height="602" fill={`url(#${id}vig)`} />
        <rect className="sb-mat-shine" x="-120" y="0" width="52" height="640" fill="#fff7d6" opacity=".12" />
      </g>

      <rect x="9" y="9" width="722" height="602" rx="15" fill="none" stroke="#4a220b" strokeWidth="2" opacity=".76" />
      <rect x="11" y="11" width="718" height="598" rx="14" fill="none" stroke="#d9a036" strokeWidth="1" opacity=".45" />

      {/* 4 Ornate Bolted Brass Corner Plates */}
      <g fill={`url(#${id}brass)`} stroke="#4e2c06" strokeWidth="1.2">
        <path d="M4 28 Q4 4 28 4 L48 4 L48 12 L28 12 Q12 12 12 28 L12 48 L4 48 Z" />
        <path d="M736 28 Q736 4 712 4 L692 4 L692 12 L712 12 Q728 12 728 28 L728 48 L736 48 Z" />
        <path d="M4 592 Q4 616 28 616 L48 616 L48 608 L28 608 Q12 608 12 592 L12 572 L4 572 Z" />
        <path d="M736 592 Q736 616 712 616 L692 616 L692 608 L712 608 Q728 608 728 592 L728 572 L736 572 Z" />
      </g>
      <g fill="#fff8d6" stroke="#633c09" strokeWidth="1">
        <circle cx="14" cy="14" r="3.1" />
        <circle cx="726" cy="14" r="3.1" />
        <circle cx="14" cy="606" r="3.1" />
        <circle cx="726" cy="606" r="3.1" />
      </g>
    </svg>
  );
}

/** Interactive Gleaming Golden Paw Coin Medallion for the Treasury Banner. */
export function SpinningPawCoinSvg({ size = 54, pulseKey = 0 }: { size?: number; pulseKey?: number }) {
  const id = useSvgId();
  return (
    <svg
      key={pulseKey}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`block shrink-0 drop-shadow-[0_4px_10px_rgba(245,158,11,0.45)] ${pulseKey > 0 ? 'sb-coin-flip' : ''}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${id}gold`} cx=".35" cy=".3" r=".72">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="48%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#b45309" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill="none" stroke="#fef08a" strokeWidth="1.4" strokeDasharray="5 5" opacity=".7" className="sb-orbit-cw" />
      <circle cx="32" cy="32" r="24" fill={`url(#${id}gold)`} stroke="#78350f" strokeWidth="2.4" />
      <circle cx="32" cy="32" r="19.5" fill="none" stroke="#fffbeb" strokeWidth="1.2" strokeDasharray="3 3" opacity=".8" />
      {/* Embossed Golden Paw */}
      <g fill="#92400e" stroke="#fef9c3" strokeWidth="0.9">
        <ellipse cx="32" cy="37" rx="7.5" ry="6" />
        <circle cx="23.5" cy="28" r="3.2" />
        <circle cx="29" cy="24" r="3.2" />
        <circle cx="35.2" cy="24" r="3.2" />
        <circle cx="40.5" cy="28" r="3.2" />
      </g>
    </svg>
  );
}

/** Crimson enamel & brass close stud matching EarthLab & MemoryTrip. */
export function ShopCloseStud({ size = 38 }: { size?: number }) {
  const id = useSvgId();
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="50%" stopColor="#d99b2e" />
          <stop offset="100%" stopColor="#7a480b" />
        </linearGradient>
        <radialGradient id={`${id}ruby`} cx=".35" cy=".3" r=".72">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="55%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="18.5" fill={`url(#${id}rim)`} stroke="#422006" strokeWidth="1.6" />
      <circle cx="20" cy="20" r="14.2" fill={`url(#${id}ruby)`} stroke="#5c1111" strokeWidth="1.2" />
      <path d="M14.5 14.5 L25.5 25.5 M25.5 14.5 L14.5 25.5" stroke="#fff7ed" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

/** 6 Bespoke Brass Category Tab Icons. */
export function ShopTabIconSvg({
  tab,
  size = 17,
}: {
  tab: 'helpers' | 'badges' | 'frames' | 'hats' | 'pets' | 'backgrounds';
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" className="shrink-0" aria-hidden="true">
      {tab === 'helpers' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
          <circle cx="11" cy="11" r="7.5" />
          <polygon points="11,5.5 13,11 11,16.5 9,11" fill="currentColor" stroke="none" />
        </g>
      )}
      {tab === 'badges' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <polygon points="11,3 13.4,8 19,8.7 14.8,12.5 15.9,18 11,15.3 6.1,18 7.2,12.5 3,8.7 8.6,8" />
        </g>
      )}
      {tab === 'frames' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round">
          <rect x="3.5" y="3.5" width="15" height="15" rx="3" />
          <rect x="6.5" y="6.5" width="9" height="9" rx="1.5" />
        </g>
      )}
      {tab === 'hats' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5.5 14.5 C5.5 9 8 6 11 6 C14 6 16.5 9 16.5 14.5" />
          <path d="M2.5 15 Q11 17.5 19.5 15" />
        </g>
      )}
      {tab === 'pets' && (
        <g fill="currentColor">
          <ellipse cx="11" cy="14.2" rx="4.4" ry="3.4" />
          <circle cx="6.2" cy="9.5" r="1.9" />
          <circle cx="9.4" cy="7.2" r="1.9" />
          <circle cx="12.8" cy="7.2" r="1.9" />
          <circle cx="15.8" cy="9.5" r="1.9" />
        </g>
      )}
      {tab === 'backgrounds' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M14.5 4.5 A6.8 6.8 0 1 0 17.5 14.5 A5.4 5.4 0 1 1 14.5 4.5 Z" />
          <circle cx="16.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
        </g>
      )}
    </svg>
  );
}

/** 3 Custom Illustrated Helper Medallions (Sparkle Hint, Wonder Whisper, Streak Shield). */
export function HelperArtSvg({ code, size = 44 }: { code: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
      <circle
        cx="24"
        cy="24"
        r="21.5"
        fill={code === 'SPARKLE_HINT' ? '#fef3c7' : code === 'WONDER_WHISPER' ? '#e0f2fe' : '#dcfce7'}
        stroke={code === 'SPARKLE_HINT' ? '#d97706' : code === 'WONDER_WHISPER' ? '#0284c7' : '#059669'}
        strokeWidth="2.4"
      />
      {code === 'SPARKLE_HINT' && (
        <g>
          <circle cx="24" cy="24" r="13" fill="none" stroke="#d97706" strokeWidth="2" strokeDasharray="4 3" />
          <polygon points="24,10 27.5,20.5 38,24 27.5,27.5 24,38 20.5,27.5 10,24 20.5,20.5" fill="#f59e0b" stroke="#78350f" strokeWidth="1.3" />
          <circle cx="24" cy="24" r="3" fill="#fffbeb" />
        </g>
      )}
      {code === 'WONDER_WHISPER' && (
        <g>
          <path d="M13 28 Q18 14 24 14 Q30 14 35 28 Z" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="1.6" />
          <polygon points="24,12 26.2,17.2 31.8,17.8 27.5,21.5 28.8,27 24,24 19.2,27 20.5,21.5 16.2,17.8 21.8,17.2" fill="#fde047" stroke="#78350f" strokeWidth="1.1" />
          <path d="M11 33 Q24 37 37 33" fill="none" stroke="#0284c7" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}
      {code === 'STREAK_SHIELD' && (
        <g>
          <path
            d="M24 10 L35 14.5 V24 C35 31 29.8 36 24 38.5 C18.2 36 13 31 13 24 V14.5 Z"
            fill="#10b981"
            stroke="#064e3b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M19 24 L22.5 27.5 L29.5 20.5" fill="none" stroke="#fef9c3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

/** Emerald Equipped Wax Check Badge. */
export function EquippedSealSvg({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" className="shrink-0" aria-hidden="true">
      <circle cx="11" cy="11" r="9.5" fill="#10b981" stroke="#064e3b" strokeWidth="1.6" />
      <path d="M6.8 11.2 L9.8 14.2 L15.5 8.2" fill="none" stroke="#fffbeb" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
