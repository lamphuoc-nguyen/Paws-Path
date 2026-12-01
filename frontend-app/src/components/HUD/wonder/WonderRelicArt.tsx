/**
 * Handcrafted SVG craftsmanship for the Enchanted Brass & Crystal Wonder Reliquary (WonderCard).
 * Adapts visually to both `NATURAL` (bioluminescent emerald crystals & cave/nature filigree)
 * and `ANCIENT` (celestial sapphire crystals & antique gold astrolabe rings).
 */
import { useId } from 'react';
import type { WonderKind } from '../../../services/wondersApi';

function useSvgId(): string {
  return 'wd' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

/**
 * Chamfered Octagonal Mahogany & Riveted Brass Treasure Reliquary backdrop:
 * Sculpted bevelled corners, 4 glowing crystal-rivet clasps (emerald for NATURAL, sapphire for ANCIENT),
 * wood grain, recessed parchment/midnight-atlas mat with celestial rings, vignette, and foil glint.
 */
export function ReliquaryCabinetFrame() {
  const id = useSvgId();
  // Chamfered octagonal treasure-reliquary silhouette
  const outer = 'M 22 2 L 338 2 L 358 22 L 358 518 L 338 538 L 22 538 L 2 518 L 2 22 Z';
  const inner = 'M 26 10 L 334 10 L 350 26 L 350 514 L 334 530 L 26 530 L 10 514 L 10 26 Z';

  return (
    <svg
      className="wd-frame-bg"
      viewBox="0 0 360 540"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`${id}inner`}>
          <path d={inner} />
        </clipPath>
        <filter id={`${id}wood`}>
          <feTurbulence type="fractalNoise" baseFrequency=".014 .3" numOctaves="3" seed="41" />
          <feColorMatrix values="0 0 0 0 .22 0 0 0 0 .09 0 0 0 0 .02 0 0 0 1.25 -.36" />
        </filter>
        <filter id={`${id}grain`}>
          <feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 .42 0 0 0 0 .27 0 0 0 0 .08 0 0 0 1 0" />
        </filter>
        <linearGradient id={`${id}woodGrad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--wd-wood-hi)' }} />
          <stop offset="52%" style={{ stopColor: 'var(--wd-wood-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--wd-wood-lo)' }} />
        </linearGradient>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff5c0" />
          <stop offset="48%" stopColor="#e2a838" />
          <stop offset="100%" stopColor="#855110" />
        </linearGradient>
        <radialGradient id={`${id}gem`} cx=".35" cy=".3" r=".7">
          <stop offset="0%" style={{ stopColor: 'var(--wd-gem-hi)' }} />
          <stop offset="55%" style={{ stopColor: 'var(--wd-gem-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--wd-gem-lo)' }} />
        </radialGradient>
        <radialGradient id={`${id}vig`} cx=".5" cy=".5" r=".74">
          <stop offset=".5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#4c2606" stopOpacity="1" />
        </radialGradient>
      </defs>

      {/* Bevelled mahogany chamfered cabinet */}
      <path d={outer} fill={`url(#${id}woodGrad)`} stroke="#361706" strokeWidth="2.4" />
      <path d={outer} filter={`url(#${id}wood)`} opacity=".56" />

      {/* Recessed parchment / starry-atlas field mat */}
      <g clipPath={`url(#${id}inner)`}>
        <rect x="0" y="0" width="360" height="540" style={{ fill: 'var(--wd-mat)' }} />
        {/* Faint mystic astrolabe & contour rings */}
        <g style={{ stroke: 'var(--wd-rule)' }} strokeWidth=".85" fill="none" opacity=".32">
          <circle cx="180" cy="270" r="145" strokeDasharray="3 4" />
          <circle cx="180" cy="270" r="98" />
          <polygon points="180,145 275,270 180,395 85,270" strokeDasharray="2 5" opacity=".5" />
        </g>
        <rect x="0" y="0" width="360" height="540" filter={`url(#${id}grain)`} style={{ opacity: 'var(--wd-grain)' }} />
        <rect x="0" y="0" width="360" height="540" fill={`url(#${id}vig)`} style={{ opacity: 'var(--wd-age)' }} />
        <rect className="wd-mat-shine" x="-90" y="0" width="46" height="560" fill="#fff7d6" opacity=".13" />
      </g>

      {/* Carved inner brass piping */}
      <path d={inner} fill="none" stroke="#4a220b" strokeWidth="2" opacity=".78" />
      <path d={inner} fill="none" style={{ stroke: 'var(--wd-mat-trim)' }} strokeWidth="1" opacity=".62" />

      {/* 4 Sculpted Brass Chamfered Corner Clasps with Embedded Glowing Crystal Gems */}
      <g fill={`url(#${id}brass)`} stroke="#4b2906" strokeWidth="1.1">
        <polygon points="4,22 22,4 42,4 42,11 26,11 11,26 11,42 4,42" />
        <polygon points="356,22 338,4 318,4 318,11 334,11 349,26 349,42 356,42" />
        <polygon points="4,518 22,536 42,536 42,529 26,529 11,514 11,498 4,498" />
        <polygon points="356,518 338,536 318,536 318,529 334,529 349,514 349,498 356,498" />
      </g>
      <g fill={`url(#${id}gem)`} stroke="#361706" strokeWidth="1">
        <polygon points="15,9 21,15 15,21 9,15" />
        <polygon points="345,9 351,15 345,21 339,15" />
        <polygon points="15,519 21,525 15,531 9,525" />
        <polygon points="345,519 351,525 345,531 339,525" />
      </g>
    </svg>
  );
}

/**
 * Clickable Wonder Crystal Medallion mounted in the nameplate:
 * - NATURAL: Glowing faceted emerald crystal cluster
 * - ANCIENT: Glowing celestial sapphire & gold astrolabe star
 */
export function WonderCrystalEmblem({ kind, chargeKey = 0 }: { kind: WonderKind; chargeKey?: number }) {
  const id = useSvgId();
  return (
    <svg
      key={chargeKey}
      width="28"
      height="28"
      viewBox="0 0 32 32"
      className={chargeKey > 0 ? 'wd-gem-charge' : 'wd-gem-idle'}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${id}rim`} cx=".35" cy=".3" r=".72">
          <stop offset="0%" stopColor="#fff7c4" />
          <stop offset="55%" stopColor="#e2a836" />
          <stop offset="100%" stopColor="#7a4c0c" />
        </radialGradient>
        <linearGradient id={`${id}gem`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--wd-gem-hi)' }} />
          <stop offset="55%" style={{ stopColor: 'var(--wd-gem-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--wd-gem-lo)' }} />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="15" fill={`url(#${id}rim)`} stroke="#4a2606" strokeWidth="1.3" />
      <circle cx="16" cy="16" r="11.4" fill="#101a30" stroke="#925e14" strokeWidth="1" />

      {kind === 'NATURAL' ? (
        <g>
          {/* Faceted glowing emerald cavern crystal cluster */}
          <polygon points="16,6.5 20.5,14.5 18.5,23.5 13.5,23.5 11.5,14.5" fill={`url(#${id}gem)`} stroke="#064e3b" strokeWidth="1" />
          <polygon points="10,12 13,17 11.5,23.5 8.5,22 7.5,16" fill="#34d399" stroke="#064e3b" strokeWidth=".9" />
          <polygon points="22,12 24.5,16 23.5,22 20.5,23.5 19,17" fill="#6ee7b7" stroke="#064e3b" strokeWidth=".9" />
          <polygon points="16,8 18.2,14 16,15 13.8,14" fill="#ecfdf5" opacity=".7" />
        </g>
      ) : (
        <g>
          {/* Celestial sapphire & gold ancient wonder star */}
          <circle cx="16" cy="16" r="8.2" fill="none" stroke="#fde047" strokeWidth="1" strokeDasharray="3 2" />
          <polygon
            points="16,6.5 18.4,13.6 25.5,16 18.4,18.4 16,25.5 13.6,18.4 6.5,16 13.6,13.6"
            fill={`url(#${id}gem)`}
            stroke="#fef08a"
            strokeWidth="1"
          />
          <circle cx="16" cy="16" r="2.2" fill="#fef9c3" />
        </g>
      )}
    </svg>
  );
}

/** Knurled brass drag stud sitting inside the header rail. */
export function ReliquaryDragStud() {
  const id = useSvgId();
  return (
    <svg viewBox="0 0 36 36" className="block h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}b`} cx=".35" cy=".3" r=".75">
          <stop offset="0%" stopColor="#fff4be" />
          <stop offset="55%" stopColor="#daa033" />
          <stop offset="100%" stopColor="#7a4c0c" />
        </radialGradient>
      </defs>
      <circle cx="18" cy="18" r="16" fill={`url(#${id}b)`} stroke="#4a2606" strokeWidth="1.6" />
      <circle cx="18" cy="18" r="11.5" fill="#2c1908" stroke="#c89029" strokeWidth="1" />
      <g stroke="#fde68a" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M18 10.5 V25.5 M10.5 18 H25.5" />
        <path d="M15.5 12.8 L18 10.3 L20.5 12.8" />
        <path d="M15.5 23.2 L18 25.7 L20.5 23.2" />
        <path d="M12.8 15.5 L10.3 18 L12.8 20.5" />
        <path d="M23.2 15.5 L25.7 18 L23.2 20.5" />
      </g>
    </svg>
  );
}

/** Ruby-enamel & brass mechanical close stud sitting cleanly inside the header rail. */
export function ReliquaryCloseStud() {
  const id = useSvgId();
  return (
    <svg viewBox="0 0 36 36" className="block h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff5bd" />
          <stop offset="50%" stopColor="#df9f2e" />
          <stop offset="100%" stopColor="#7a4a0b" />
        </linearGradient>
        <radialGradient id={`${id}ruby`} cx=".35" cy=".3" r=".72">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="55%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
      </defs>
      <circle cx="18" cy="18" r="16.5" fill={`url(#${id}rim)`} stroke="#472306" strokeWidth="1.6" />
      <circle cx="18" cy="18" r="12.5" fill={`url(#${id}ruby)`} stroke="#5c0d14" strokeWidth="1.2" />
      <path d="M13.5 13.5 L22.5 22.5 M22.5 13.5 L13.5 22.5" stroke="#fff5f5" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="14.5" cy="11.5" rx="4.5" ry="2" fill="#ffffff" opacity=".32" transform="rotate(-22 14.5 11.5)" />
    </svg>
  );
}

/**
 * Multi-ring 3D Crystal Gyroscope surrounding a sculpted glowing wonder peak/prism.
 */
export function Wonder3DGimbal({ active, kind }: { active: boolean; kind: WonderKind }) {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
      <g className={`wd-gimbal-outer ${active ? 'is-fast' : ''}`}>
        <circle cx="16" cy="16" r="13.5" fill="none" stroke={active ? '#fde047' : '#052e16'} strokeWidth="2.1" strokeDasharray="9 4" />
      </g>
      <g className={`wd-gimbal-inner ${active ? 'is-fast' : ''}`}>
        <circle cx="16" cy="16" r="10.5" fill="none" stroke={active ? '#6ee7b7' : '#fef08a'} strokeWidth="1.4" strokeDasharray="6 3" />
      </g>
      {kind === 'NATURAL' ? (
        <g>
          <polygon points="8,22 14.5,10 21,22" fill="#fef08a" stroke="#052e16" strokeWidth="1.1" />
          <polygon points="15,22 20,13.5 24.5,22" fill="#fde047" stroke="#052e16" strokeWidth="1" />
        </g>
      ) : (
        <polygon points="16,7.5 23,16 16,24.5 9,16" fill="#fef08a" stroke="#1e3a8a" strokeWidth="1.2" />
      )}
    </svg>
  );
}

/** Custom illustrated glowing Golden Field Tome for the "Learn about this place" CTA. */
export function FieldTomeEmblem() {
  return (
    <svg width="24" height="22" viewBox="0 0 28 24" className="wd-book-float shrink-0" aria-hidden="true">
      <path d="M2 5 C6 3.5 11 4 14 6.5 C17 4 22 3.5 26 5 V19.5 C22 18 17 18.5 14 21 C11 18.5 6 18 2 19.5 Z" fill="#fffbeb" stroke="#4a2606" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M14 6.5 V20.5" stroke="#92400e" strokeWidth="1.4" />
      <path d="M5.5 9.5 H11 M5.5 13 H10.5 M17 9.5 H22.5 M17.5 13 H22" stroke="#b45309" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="21" cy="4.5" r="2.2" fill="#fde047" stroke="#78350f" strokeWidth=".8" />
    </svg>
  );
}

/** Hand-stamped Emerald/Gold Wax Seal indicating a Solved Secret Riddle or Completed Discovery. */
export function WonderWaxSeal({ kind }: { kind: WonderKind }) {
  const id = useSvgId();
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" className="wd-wax-slam shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}w`} cx=".35" cy=".3" r=".75">
          <stop offset="0%" stopColor={kind === 'NATURAL' ? '#6ee7b7' : '#93c5fd'} />
          <stop offset="55%" stopColor={kind === 'NATURAL' ? '#059669' : '#2563eb'} />
          <stop offset="100%" stopColor={kind === 'NATURAL' ? '#064e3b' : '#1e3a8a'} />
        </radialGradient>
      </defs>
      <path
        d="M16 2 C21 1 24 4 27 6 C31 9 31 14 29 18 C31 23 27 28 22 29 C17 31 11 30 7 27 C3 24 1 19 3 14 C2 9 6 4 11 3 C13 2 14.5 2 16 2 Z"
        fill={`url(#${id}w)`}
        stroke="#0f172a"
        strokeWidth="1.1"
      />
      <circle cx="16" cy="16" r="10" fill="none" stroke="#fef9c3" strokeWidth="1" opacity=".68" />
      <path d="M11 16.5 L14.5 20 L21.5 12.5" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Custom illustrated cavern / ancient temple fallback when a wonder has no photo. */
export function FallbackWonderArt({ kind }: { kind: WonderKind }) {
  const id = useSvgId();
  return (
    <svg viewBox="0 0 360 170" className="block h-full w-full select-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={kind === 'NATURAL' ? '#064e3b' : '#1e1b4b'} />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <rect width="360" height="170" fill={`url(#${id}bg)`} />
      <circle cx="180" cy="70" r="54" fill={kind === 'NATURAL' ? '#34d399' : '#60a5fa'} opacity=".22" />
      <path d="M0 170 L65 75 L130 130 L180 48 L240 125 L295 70 L360 170 Z" fill={kind === 'NATURAL' ? '#065f46' : '#312e81'} />
    </svg>
  );
}
