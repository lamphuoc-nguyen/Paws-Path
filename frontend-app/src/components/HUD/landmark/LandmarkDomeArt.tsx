/**
 * Handcrafted SVG instruments & architecture art for the Clockwork Dome Stereoscope
 * LandmarkCard — sibling centerpiece to TicketArt.tsx, AirshipArt.tsx, DioramaArt.tsx,
 * and ProvinceAtlasArt.tsx.
 *
 * Every visual piece below is project-owned bespoke SVG art (zero reused flat PNGs or generic icons).
 */
import { useId } from 'react';
import type { CSSProperties } from 'react';

function useSvgId(): string {
  return 'lm' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

const INK_DROPLETS: ReadonlyArray<{ dx: string; dy: string }> = [
  { dx: '-28px', dy: '-20px' },
  { dx: '28px', dy: '-18px' },
  { dx: '-34px', dy: '4px' },
  { dx: '34px', dy: '6px' },
  { dx: '-18px', dy: '24px' },
  { dx: '20px', dy: '22px' },
];

/**
 * Arched Mahogany & Riveted Brass Stereoscope Cabinet backdrop:
 * SVG wood grain, recessed arched parchment/midnight-atlas field mat, faint compass arcs,
 * radial vignette, diagonal brass sheen, and symmetrical brass arch rivets + bottom brackets.
 */
export function DomeCabinetFrame() {
  const id = useSvgId();
  // Smooth arched silhouette matching `border-radius: 170px 170px 22px 22px`
  const outerPath =
    'M 2 174 A 178 172 0 0 1 358 174 L 358 556 Q 358 578 336 578 L 24 578 Q 2 578 2 556 Z';
  const innerPath =
    'M 10 176 A 170 164 0 0 1 350 176 L 350 554 Q 350 570 334 570 L 26 570 Q 10 570 10 554 Z';

  return (
    <svg
      className="lm-frame-bg"
      viewBox="0 0 360 580"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`${id}inner`}>
          <path d={innerPath} />
        </clipPath>
        <filter id={`${id}wood`}>
          <feTurbulence type="fractalNoise" baseFrequency=".014 .3" numOctaves="3" seed="31" />
          <feColorMatrix values="0 0 0 0 .22 0 0 0 0 .09 0 0 0 0 .02 0 0 0 1.25 -.36" />
        </filter>
        <filter id={`${id}grain`}>
          <feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 .42 0 0 0 0 .27 0 0 0 0 .08 0 0 0 1 0" />
        </filter>
        <linearGradient id={`${id}woodGrad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--lm-wood-hi)' }} />
          <stop offset="52%" style={{ stopColor: 'var(--lm-wood-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--lm-wood-lo)' }} />
        </linearGradient>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff5c0" />
          <stop offset="48%" stopColor="#e2a838" />
          <stop offset="100%" stopColor="#855110" />
        </linearGradient>
        <radialGradient id={`${id}vig`} cx=".5" cy=".55" r=".72">
          <stop offset=".5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#4c2606" stopOpacity="1" />
        </radialGradient>
      </defs>

      {/* Bevelled mahogany arched cabinet */}
      <path d={outerPath} fill={`url(#${id}woodGrad)`} stroke="#361706" strokeWidth="2.4" />
      <path d={outerPath} filter={`url(#${id}wood)`} opacity=".55" />

      {/* Recessed parchment / midnight-atlas mat */}
      <g clipPath={`url(#${id}inner)`}>
        <rect x="0" y="0" width="360" height="580" style={{ fill: 'var(--lm-mat)' }} />
        <g style={{ stroke: 'var(--lm-rule)' }} strokeWidth=".85" fill="none" opacity=".32">
          <circle cx="180" cy="430" r="120" strokeDasharray="3 4" />
          <circle cx="180" cy="430" r="72" />
          <path d="M10 355 H350" strokeDasharray="2 5" opacity=".55" />
          <path d="M180 180 V570" strokeDasharray="2 6" opacity=".3" />
        </g>
        <rect x="0" y="0" width="360" height="580" filter={`url(#${id}grain)`} style={{ opacity: 'var(--lm-grain)' }} />
        <rect x="0" y="0" width="360" height="580" fill={`url(#${id}vig)`} style={{ opacity: 'var(--lm-age)' }} />
        <rect className="lm-mat-shine" x="-90" y="0" width="44" height="590" fill="#fff7d6" opacity=".13" />
      </g>

      {/* Inlaid carved brass inner trim */}
      <path d={innerPath} fill="none" stroke="#4a220b" strokeWidth="2" opacity=".78" />
      <path d={innerPath} fill="none" style={{ stroke: 'var(--lm-mat-trim)' }} strokeWidth="1" opacity=".6" />

      {/* Bottom ornate bolted brass corner brackets */}
      <g fill={`url(#${id}brass)`} stroke="#4e2c06" strokeWidth="1.1">
        <path d="M3 552 Q3 577 28 577 L46 577 L46 569 L28 569 Q11 569 11 552 L11 536 L3 536 Z" />
        <path d="M357 552 Q357 577 332 577 L314 577 L314 569 L332 569 Q349 569 349 552 L349 536 L357 536 Z" />
      </g>

      {/* Symmetrical brass arch rivets */}
      <g fill="#fff8d6" stroke="#5c3406" strokeWidth=".95">
        <circle cx="12" cy="566" r="2.8" />
        <circle cx="348" cy="566" r="2.8" />
        <circle cx="26" cy="126" r="2.6" />
        <circle cx="334" cy="126" r="2.6" />
        <circle cx="96" cy="34" r="2.6" />
        <circle cx="264" cy="34" r="2.6" />
      </g>
    </svg>
  );
}

/**
 * Interlocking sculpted brass clockwork crown gear perched atop the arched stereoscope dome.
 * Turns steadily at idle and accelerates into high-gear spin while 3D Orbit mode is active!
 */
export function ClockworkCrownGear({ spinning, windKey = 0 }: { spinning: boolean; windKey?: number }) {
  const id = useSvgId();
  const crownGear =
    'M22 3 L25 3 L25.8 6.8 A11.5 11.5 0 0 1 29.2 8.2 L32.4 6.2 L34.5 8.3 L32.5 11.5 A11.5 11.5 0 0 1 33.9 14.9 L37.7 15.7 L37.7 18.7 L33.9 19.5 A11.5 11.5 0 0 1 32.5 22.9 L34.5 26.1 L32.4 28.2 L29.2 26.2 A11.5 11.5 0 0 1 25.8 27.6 L25 31.4 L22 31.4 L21.2 27.6 A11.5 11.5 0 0 1 17.8 26.2 L14.6 28.2 L12.5 26.1 L14.5 22.9 A11.5 11.5 0 0 1 13.1 19.5 L9.3 18.7 L9.3 15.7 L13.1 14.9 A11.5 11.5 0 0 1 14.5 11.5 L12.5 8.3 L14.6 6.2 L17.8 8.2 A11.5 11.5 0 0 1 21.2 6.8 Z';
  return (
    <svg width="64" height="36" viewBox="0 0 64 36" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff7c4" />
          <stop offset="52%" stopColor="#eab038" />
          <stop offset="100%" stopColor="#8a520d" />
        </linearGradient>
      </defs>
      {/* Secondary copper pinion gear */}
      <g
        key={`p-${windKey}`}
        className={`lm-crown-pinion ${spinning ? 'is-fast' : ''} ${windKey > 0 ? 'lm-crown-winding' : ''}`}
        transform="translate(46 21)"
      >
        <circle r="8.2" fill="#d97736" stroke="#451a03" strokeWidth="1.2" strokeDasharray="3.4 2.2" />
        <circle r="4.8" fill="#fde68a" stroke="#451a03" strokeWidth="1" />
        <circle r="1.8" fill="#451a03" />
      </g>
      {/* Primary sculpted gold crown gear */}
      <g
        key={`m-${windKey}`}
        className={`lm-crown-main ${spinning ? 'is-fast' : ''} ${windKey > 0 ? 'lm-crown-winding' : ''}`}
        transform="translate(8 1)"
      >
        <path d={crownGear} fill={`url(#${id}gold)`} stroke="#451a03" strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="23.5" cy="17.2" r="5.4" fill="#17254a" stroke="#451a03" strokeWidth="1.2" />
        <circle cx="23.5" cy="17.2" r="2.6" fill={spinning ? '#4ade80' : '#f87166'} stroke="#fff4c4" strokeWidth=".9" />
      </g>
    </svg>
  );
}

/** Knurled brass drag grip stud on the left dome shoulder. */
export function DomeDragStud() {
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

/** Riveted ruby-enamel & brass close stud on the right dome shoulder. */
export function DomeCloseStud() {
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
 * Hand-inked red rubber Passport Stamp overlapping the dome arch base.
 * When `isNew` is true, slams down with 6 radial crimson ink splash droplets & rising `+XP`!
 */
export function PassportInkStamp({
  iso2,
  year,
  isNew,
  xpLabel,
  slamKey = 0,
  onClick,
  tapHint,
}: {
  iso2: string;
  year: number;
  isNew?: boolean;
  xpLabel?: string;
  slamKey?: number;
  onClick?: () => void;
  tapHint?: string;
}) {
  const showBurst = isNew || slamKey > 0;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={tapHint}
      title={tapHint}
      className="relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
    >
      <div
        key={slamKey}
        className={`relative h-14 w-14 ${showBurst ? 'lm-stamp-slam' : 'lm-stamp-wrap'}`}
      >
        <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.42)]" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="rgba(255,245,245,0.94)" stroke="#b91c1c" strokeWidth="3.2" strokeDasharray="28 3 16 3" />
          <circle cx="32" cy="32" r="22" fill="none" stroke="#b91c1c" strokeWidth="1.2" />
          <text x="32" y="21" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#b91c1c" letterSpacing=".8">PASSPORT</text>
          <text x="32" y="39" textAnchor="middle" fontSize="18" fontWeight="900" fill="#b91c1c">{iso2.toUpperCase()}</text>
          <text x="32" y="49" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#b91c1c">★ {year} ★</text>
        </svg>
      </div>

      {showBurst && (
        <span
          key={`b-${slamKey}`}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-30"
        >
          {INK_DROPLETS.map((d, i) => (
            <span
              key={i}
              className="lm-splash-dot"
              style={{ '--dx': d.dx, '--dy': d.dy, background: '#dc2626' } as CSSProperties}
            />
          ))}
        </span>
      )}
      {isNew && xpLabel && <span className="lm-xp-pop">{xpLabel}</span>}
    </button>
  );
}

/** Miniature live brass compass rose with swaying (or 720°-spinning) magnetic needle. */
export function LiveCompassMedallion({ spinKey = 0 }: { spinKey?: number }) {
  const id = useSvgId();
  return (
    <svg width="24" height="24" viewBox="0 0 30 30" className="shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}rim`} cx=".35" cy=".3" r=".75">
          <stop offset="0%" stopColor="#fff6c4" />
          <stop offset="55%" stopColor="#e2a836" />
          <stop offset="100%" stopColor="#7c4b0c" />
        </radialGradient>
      </defs>
      <circle cx="15" cy="15" r="14" fill={`url(#${id}rim)`} stroke="#4a2606" strokeWidth="1.3" />
      <circle cx="15" cy="15" r="10.2" fill="#132240" stroke="#925e14" strokeWidth="1" />
      <g
        key={spinKey}
        className={spinKey > 0 ? 'lm-compass-spin' : 'lm-compass-needle'}
      >
        <polygon points="15,6 17.5,15 15,16.5 12.5,15" fill="#ef4444" />
        <polygon points="15,24 17.5,15 15,13.5 12.5,15" fill="#f8fafc" />
      </g>
      <circle cx="15" cy="15" r="2" fill="#fde047" />
    </svg>
  );
}

/** Hand-stamped crimson wax check seal that slams down when the player finishes Mai's story pages. */
export function WaxStorySeal() {
  const id = useSvgId();
  return (
    <svg width="24" height="24" viewBox="0 0 32 32" className="lm-wax-slam shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}w`} cx=".35" cy=".3" r=".75">
          <stop offset="0%" stopColor="#f87166" />
          <stop offset="55%" stopColor="#c82333" />
          <stop offset="100%" stopColor="#7c0e18" />
        </radialGradient>
      </defs>
      <path
        d="M16 2 C21 1 24 4 27 6 C31 9 31 14 29 18 C31 23 27 28 22 29 C17 31 11 30 7 27 C3 24 1 19 3 14 C2 9 6 4 11 3 C13 2 14.5 2 16 2 Z"
        fill={`url(#${id}w)`}
        stroke="#5d0a12"
        strokeWidth="1.1"
      />
      <circle cx="16" cy="16" r="10" fill="none" stroke="#ffd8cf" strokeWidth="1" opacity=".62" />
      <path d="M11 16.5 L14.5 20 L21.5 12.5" fill="none" stroke="#fff3eb" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Multi-ring Brass 3D Gyroscope surrounding a sculpted isometric golden monument cube.
 * Counter-rotates steadily at idle and spins rapidly when `active` (in 3D mode).
 */
export function Gyroscope3DEmblem({ active }: { active: boolean }) {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
      <g className={`lm-gimbal-outer ${active ? 'is-fast' : ''}`}>
        <circle cx="16" cy="16" r="13.5" fill="none" stroke={active ? '#fde047' : '#052e16'} strokeWidth="2.1" strokeDasharray="9 4" />
      </g>
      <g className={`lm-gimbal-inner ${active ? 'is-fast' : ''}`}>
        <circle cx="16" cy="16" r="10.5" fill="none" stroke={active ? '#67e8f9' : '#fef08a'} strokeWidth="1.4" strokeDasharray="6 3" />
      </g>
      {/* Isometric 3D Monument Cube */}
      <polygon points="16,8.5 22.5,12.2 16,16 9.5,12.2" fill="#fef08a" stroke="#422006" strokeWidth="1.1" />
      <polygon points="9.5,12.2 16,16 16,23.5 9.5,19.8" fill="#f59e0b" stroke="#422006" strokeWidth="1.1" />
      <polygon points="22.5,12.2 16,16 16,23.5 22.5,19.8" fill="#d97706" stroke="#422006" strokeWidth="1.1" />
    </svg>
  );
}

/** Custom illustrated monument placeholder when a landmark has no remote photo or is loading. */
export function FallbackMonumentArt() {
  const id = useSvgId();
  return (
    <svg viewBox="0 0 360 190" className="block h-full w-full select-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="60%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
      </defs>
      <rect width="360" height="190" fill={`url(#${id}sky)`} />
      <circle cx="180" cy="82" r="46" fill="#fef08a" opacity=".28" />
      <g transform="translate(180, 140)" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5">
        <polygon points="0,-88 -10,-48 10,-48" fill="#fde047" />
        <polygon points="-28,-48 28,-48 44,-14 -44,-14" />
        <rect x="-58" y="-14" width="116" height="22" rx="3" fill="#d97706" />
      </g>
    </svg>
  );
}
