/**
 * Handcrafted SVG craftsmanship for the Cartographer's Mahogany & Brass Province Field Folio,
 * designed as the sibling centerpiece to:
 *   - PlayerHud (`HUD/ticket/TicketArt.tsx`)
 *   - SettingsDropdown (`HUD/airship/AirshipArt.tsx`)
 *   - StyleSwitcher (`HUD/diorama/DioramaArt.tsx`)
 *
 * Every visual piece below is brand-new, project-owned SVG art (no generic icons or reused flat PNGs).
 */
import { useId } from 'react';
import type { ProvinceBiome } from './provinceBiome';

function useSvgId(): string {
  return 'pv' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

/**
 * Bevelled mahogany & riveted brass field-folio cabinet backdrop:
 * SVG wood grain, recessed aged parchment (or midnight-atlas) mat with faint latitude/longitude
 * compass rings, paper grain, radial vignette, diagonal foil sheen, and 4 ornate bolted brass corners.
 */
export function FolioCabinetFrame() {
  const id = useSvgId();
  return (
    <svg
      className="pv-frame-bg"
      viewBox="0 0 360 620"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`${id}inner`}>
          <rect x="8" y="8" width="344" height="604" rx="11" />
        </clipPath>
        <filter id={`${id}wood`}>
          <feTurbulence type="fractalNoise" baseFrequency=".014 .3" numOctaves="3" seed="23" />
          <feColorMatrix values="0 0 0 0 .22 0 0 0 0 .09 0 0 0 0 .02 0 0 0 1.25 -.36" />
        </filter>
        <filter id={`${id}grain`}>
          <feTurbulence type="fractalNoise" baseFrequency=".88" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 .42 0 0 0 0 .27 0 0 0 0 .08 0 0 0 1 0" />
        </filter>
        <linearGradient id={`${id}woodGrad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--pv-wood-hi)' }} />
          <stop offset="52%" style={{ stopColor: 'var(--pv-wood-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--pv-wood-lo)' }} />
        </linearGradient>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff5c0" />
          <stop offset="48%" stopColor="#e2a838" />
          <stop offset="100%" stopColor="#855110" />
        </linearGradient>
        <radialGradient id={`${id}vig`} cx=".5" cy=".5" r=".74">
          <stop offset=".52" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#4c2606" stopOpacity="1" />
        </radialGradient>
      </defs>

      {/* Bevelled mahogany outer frame */}
      <rect x="1" y="1" width="358" height="618" rx="17" fill={`url(#${id}woodGrad)`} stroke="#361706" strokeWidth="2.2" />
      <rect x="2" y="2" width="356" height="616" rx="16" filter={`url(#${id}wood)`} opacity=".56" />
      <rect x="3.2" y="3.2" width="353.6" height="613.6" rx="15" fill="none" stroke="rgba(255,228,176,.38)" strokeWidth="1.2" />

      {/* Recessed parchment / midnight-atlas mat */}
      <g clipPath={`url(#${id}inner)`}>
        <rect x="8" y="8" width="344" height="604" style={{ fill: 'var(--pv-mat)' }} />
        {/* Faint cartographic compass arcs & meridian lines */}
        <g style={{ stroke: 'var(--pv-rule)' }} strokeWidth=".85" fill="none" opacity=".34">
          <circle cx="318" cy="560" r="92" strokeDasharray="3 4" />
          <circle cx="318" cy="560" r="56" />
          <ellipse cx="95" cy="110" rx="140" ry="72" />
          <ellipse cx="95" cy="110" rx="88" ry="44" strokeDasharray="2 4" />
          <path d="M8 295 H352" strokeDasharray="2 5" opacity=".55" />
          <path d="M180 8 V612" strokeDasharray="2 6" opacity=".32" />
        </g>
        <rect x="8" y="8" width="344" height="604" filter={`url(#${id}grain)`} style={{ opacity: 'var(--pv-grain)' }} />
        <rect x="8" y="8" width="344" height="604" fill={`url(#${id}vig)`} style={{ opacity: 'var(--pv-age)' }} />
        <rect className="pv-mat-shine" x="-90" y="0" width="44" height="630" fill="#fff7d6" opacity=".13" />
      </g>

      {/* Carved inner lip border */}
      <rect x="8" y="8" width="344" height="604" rx="11" fill="none" stroke="#4a220b" strokeWidth="2" opacity=".78" />
      <rect x="10.2" y="10.2" width="339.6" height="599.6" rx="10" fill="none" style={{ stroke: 'var(--pv-mat-trim)' }} strokeWidth="1" opacity=".56" />

      {/* 4 ornate bolted brass corner brackets */}
      <g fill={`url(#${id}brass)`} stroke="#4e2c06" strokeWidth="1.1">
        <path d="M3 24 Q3 3 24 3 L40 3 L40 10 L24 10 Q10 10 10 24 L10 40 L3 40 Z" />
        <path d="M357 24 Q357 3 336 3 L320 3 L320 10 L336 10 Q350 10 350 24 L350 40 L357 40 Z" />
        <path d="M3 596 Q3 617 24 617 L40 617 L40 610 L24 610 Q10 610 10 596 L10 580 L3 580 Z" />
        <path d="M357 596 Q357 617 336 617 L320 617 L320 610 L336 610 Q350 610 350 596 L350 580 L357 580 Z" />
      </g>
      <g fill="#fff8d6" stroke="#633c09" strokeWidth=".95">
        <circle cx="11.5" cy="11.5" r="2.8" />
        <circle cx="348.5" cy="11.5" r="2.8" />
        <circle cx="11.5" cy="608.5" r="2.8" />
        <circle cx="348.5" cy="608.5" r="2.8" />
      </g>
    </svg>
  );
}

/**
 * Custom sculpted brass & enamel Biome Crest Medallion mounted on the nameplate.
 * Each biome gets its own bespoke enameled crest with a ticking brass compass halo.
 */
export function BiomeCrestMedallion({ biome }: { biome: ProvinceBiome }) {
  const id = useSvgId();
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}bezel`} cx=".35" cy=".3" r=".72">
          <stop offset="0%" stopColor="#fff7c4" />
          <stop offset="55%" stopColor="#e2a836" />
          <stop offset="100%" stopColor="#7a4c0c" />
        </radialGradient>
      </defs>
      {/* Sculpted brass bezel */}
      <circle cx="16" cy="16" r="15" fill={`url(#${id}bezel)`} stroke="#4b2a06" strokeWidth="1.3" />
      <circle cx="16" cy="16" r="11.4" fill="#132240" stroke="#925e14" strokeWidth="1" />

      {biome === 'coastal' && (
        <g>
          <circle cx="16" cy="13" r="4.5" fill="#fde047" />
          <path d="M6 18 Q10 15 14 18 T22 18 T26 18 L26 25 L6 25 Z" fill="#06b6d4" />
          <path d="M6 21 Q11 18.5 16 21 T26 21" fill="none" stroke="#cffafe" strokeWidth="1.6" strokeLinecap="round" />
          <g className="pv-compass-needle">
            <polygon points="16,5.8 17.5,9.5 16,10.2 14.5,9.5" fill="#ef4444" />
          </g>
        </g>
      )}
      {biome === 'mountain' && (
        <g>
          <circle cx="21" cy="10.5" r="3.2" fill="#fde047" />
          <polygon points="7,23 14.5,10 22,23" fill="#22c55e" stroke="#14532d" strokeWidth=".9" />
          <polygon points="14.5,10 12.2,14 14.5,13.2 16.8,14" fill="#f8fafc" />
          <polygon points="14,23 20.5,13.5 26,23" fill="#16a34a" stroke="#14532d" strokeWidth=".8" />
        </g>
      )}
      {biome === 'delta' && (
        <g>
          <path d="M6 20 Q16 17 26 20 L26 25 L6 25 Z" fill="#14b8a6" />
          <path d="M16 9 C18.5 13 18.5 16.5 16 19.5 C13.5 16.5 13.5 13 16 9 Z" fill="#fbcfe8" stroke="#9d174d" strokeWidth=".8" />
          <path d="M16 19.5 C12 19 9.5 16 9.5 13 C12.8 13.2 15 15.8 16 19.5 Z" fill="#f472b6" stroke="#9d174d" strokeWidth=".8" />
          <path d="M16 19.5 C20 19 22.5 16 22.5 13 C19.2 13.2 17 15.8 16 19.5 Z" fill="#f472b6" stroke="#9d174d" strokeWidth=".8" />
        </g>
      )}
      {biome === 'heritage' && (
        <g>
          <path d="M9 17 L16 11 L23 17 Z" fill="#f59e0b" stroke="#78350f" strokeWidth=".9" />
          <rect x="11.5" y="17" width="9" height="6" fill="#ef4444" stroke="#7f1d1d" strokeWidth=".8" />
          <rect x="14.5" y="19" width="3" height="4" fill="#fef08a" />
          <circle cx="16" cy="8.5" r="1.8" fill="#fde047" />
        </g>
      )}

      {/* Curved glass glare */}
      <ellipse cx="12.5" cy="10.5" rx="5" ry="2.2" fill="#ffffff" opacity=".26" transform="rotate(-24 12.5 10.5)" />
    </svg>
  );
}

/** Riveted crimson-enamel & brass mechanical close stud (matching SettingsDropdown). */
export function BrassCloseStud() {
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

/** Knurled brass compass-grip stud for dragging the folio. */
export function BrassDragKnob() {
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

/**
 * Hand-stamped organic wax seal displaying the province/city classification (`TỈNH` / `TP`).
 */
export function WaxTypeSeal({ label, isCity }: { label: string; isCity: boolean }) {
  const id = useSvgId();
  return (
    <span className="pv-wax-slam relative inline-flex items-center justify-center">
      <svg width="76" height="30" viewBox="0 0 86 34" className="block drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]" aria-hidden="true">
        <defs>
          <radialGradient id={`${id}wax`} cx=".32" cy=".28" r=".8">
            <stop offset="0%" stopColor={isCity ? '#fde047' : '#ef6a5d'} />
            <stop offset="58%" stopColor={isCity ? '#d97706' : '#c0242f'} />
            <stop offset="100%" stopColor={isCity ? '#78350f' : '#730d15'} />
          </radialGradient>
        </defs>
        <path
          d="M14 4 C28 2 58 2 72 4 C81 5 84 11 83 17 C84 24 80 29 72 30 C56 32 30 32 14 30 C5 29 2 23 3 17 C2 10 6 5 14 4 Z"
          fill={`url(#${id}wax)`}
          stroke={isCity ? '#5c2805' : '#570910'}
          strokeWidth="1.5"
        />
        <rect
          x="7"
          y="7"
          width="72"
          height="20"
          rx="10"
          fill="none"
          stroke={isCity ? '#fef9c3' : '#ffd5cc'}
          strokeWidth="1"
          strokeDasharray="3 2"
          opacity=".68"
        />
      </svg>
      <span
        className="pointer-events-none absolute inset-0 flex items-center justify-center px-2 font-display text-xs font-extrabold uppercase leading-none tracking-wider"
        style={{ color: isCity ? '#3b1803' : '#fff5f2' }}
      >
        {label}
      </span>
    </span>
  );
}

/**
 * Miniature animated Brass Thermal Radar Dial for the Heat Map instrument switch.
 * Rests as an emerald brass scope when off; sweeps a live 360° copper thermal beam when on.
 */
export function ThermalRadarDial({ active, loading }: { active: boolean; loading?: boolean }) {
  const id = useSvgId();
  return (
    <svg width="32" height="32" viewBox="0 0 36 36" className="shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff5bf" />
          <stop offset="50%" stopColor="#df9f2e" />
          <stop offset="100%" stopColor="#754609" />
        </linearGradient>
        <radialGradient id={`${id}glass`} cx=".5" cy=".5" r=".55">
          <stop offset="0%" stopColor={active ? '#7f1d1d' : '#064e3b'} />
          <stop offset="100%" stopColor={active ? '#29060a' : '#04231d'} />
        </radialGradient>
        <linearGradient id={`${id}beam`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={active ? '#fde047' : '#6ee7b7'} stopOpacity=".85" />
          <stop offset="100%" stopColor={active ? '#ef4444' : '#10b981'} stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="16.5" fill={`url(#${id}rim)`} stroke="#472406" strokeWidth="1.5" />
      <circle cx="18" cy="18" r="12.6" fill={`url(#${id}glass)`} stroke="#5c3406" strokeWidth="1" />
      {/* Concentric reticle rings */}
      <circle cx="18" cy="18" r="8.4" fill="none" stroke={active ? '#fca5a5' : '#6ee7b7'} strokeWidth=".7" opacity=".45" />
      <circle cx="18" cy="18" r="4.2" fill="none" stroke={active ? '#fca5a5' : '#6ee7b7'} strokeWidth=".7" opacity=".45" />
      <path d="M18 6 V30 M6 18 H30" stroke={active ? '#fca5a5' : '#6ee7b7'} strokeWidth=".6" opacity=".32" />

      {/* Live 360° radar sweep arm when active or loading */}
      {(active || loading) && (
        <g className="pv-radar-arm">
          <path d="M18 18 L18 6 A12 12 0 0 1 28.4 12 Z" fill={`url(#${id}beam)`} />
          <line x1="18" y1="18" x2="18" y2="6.5" stroke={active ? '#fef08a' : '#a7f3d0'} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {/* Pulsing thermal ping blip */}
      {active && <circle cx="22.5" cy="13.5" r="3" fill="#fde047" className="pv-radar-ring" />}
      <circle cx="18" cy="18" r="2.2" fill={active ? '#fde047' : '#34d399'} />
      <ellipse cx="14" cy="11.5" rx="4.5" ry="2" fill="#fff" opacity=".24" transform="rotate(-24 14 11.5)" />
    </svg>
  );
}

/** Custom brass specimen-jar medallion for the Nature (Minerals & Wildlife) toggle. */
export function SpecimenLeafEmblem({ open }: { open: boolean }) {
  const id = useSvgId();
  return (
    <svg width="32" height="32" viewBox="0 0 36 36" className="shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff5bf" />
          <stop offset="50%" stopColor="#df9f2e" />
          <stop offset="100%" stopColor="#754609" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="16.5" fill={`url(#${id}rim)`} stroke="#472406" strokeWidth="1.5" />
      <circle cx="18" cy="18" r="12.4" fill={open ? '#065f46' : '#1b3556'} stroke="#5c3406" strokeWidth="1" />
      {/* Leaf + sparkling crystal gem duo */}
      <path d="M10.5 23.5 C10.5 15 16.5 10.5 24 10.5 C24 18 19.5 23.5 10.5 23.5 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1" />
      <path d="M11.5 22.5 L21 13" stroke="#14532d" strokeWidth="1.1" strokeLinecap="round" />
      <polygon points="23.5,18.5 26.5,21.5 24.5,25.5 21.5,25.5 19.5,21.5" fill="#67e8f9" stroke="#0c4a6e" strokeWidth=".9" />
      <ellipse cx="14" cy="11.5" rx="4.5" ry="2" fill="#fff" opacity=".24" transform="rotate(-24 14 11.5)" />
    </svg>
  );
}

/** Curved red rubber explorer postmark inked onto the real-photo postcard view. */
export function PostmarkOverlay() {
  return (
    <svg
      width="74"
      height="46"
      viewBox="0 0 84 50"
      className="pointer-events-none absolute right-2 top-10 z-10 -rotate-12 opacity-80"
      aria-hidden="true"
    >
      <circle cx="24" cy="25" r="18" fill="none" stroke="#fff1f2" strokeWidth="2.4" strokeDasharray="16 3 10 3" />
      <circle cx="24" cy="25" r="13" fill="none" stroke="#fff1f2" strokeWidth="1" />
      <text x="24" y="23" textAnchor="middle" fontSize="6" fontWeight="900" fill="#fff1f2" letterSpacing=".6">ATLAS</text>
      <text x="24" y="31" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#fde047">★ VN ★</text>
      <path d="M44 16 q5 -4 10 0 t10 0 t10 0 M44 25 q5 -4 10 0 t10 0 t10 0 M44 34 q5 -4 10 0 t10 0 t10 0" fill="none" stroke="#fff1f2" strokeWidth="1.4" />
    </svg>
  );
}

/** Hand-stamped crimson wax check seal that slams down when all Mai facts are discovered. */
export function WaxCheckSeal() {
  const id = useSvgId();
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" className="pv-wax-slam shrink-0" aria-hidden="true">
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
 * 100% bespoke custom-drawn geological cross-section artwork for the 4 strata layers!
 * Drawn with swaying surface grass, curled organic leaves, branching topsoil roots,
 * a buried ivory ammonite fossil, twinkling faceted turquoise crystals, and glowing bedrock ore veins.
 */
export function StrataCoreChamberArt({ activeIndex }: { activeIndex: number }) {
  const id = useSvgId();
  return (
    <svg
      viewBox="0 0 300 144"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}org`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3f6212" />
          <stop offset="45%" stopColor="#3b2611" />
          <stop offset="100%" stopColor="#2e1b0b" />
        </linearGradient>
        <linearGradient id={`${id}top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <linearGradient id={`${id}sub`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9a3412" />
          <stop offset="100%" stopColor="#6c2310" />
        </linearGradient>
        <linearGradient id={`${id}bed`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#312e81" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>
      </defs>

      {/* Layer 0: Organic Humus (y: 0–36) */}
      <rect x="0" y="0" width="300" height="36" fill={`url(#${id}org)`} />
      <path d="M0 9 Q40 4 82 9 T164 8 T244 9 T300 7 L300 0 L0 0 Z" fill="#65a30d" />
      <g stroke="#a3e635" strokeWidth="1.6" strokeLinecap="round" opacity=".8">
        <path d="M18 6 L15 1 M24 6 L26 1 M112 7 L110 2 M194 6 L197 1 M252 6 L249 1" />
      </g>
      {/* Fallen golden leaf + pebbles in humus */}
      <ellipse cx="222" cy="19" rx="7" ry="3.2" fill="#d97706" transform="rotate(-14 222 19)" />
      <circle cx="176" cy="24" r="2.2" fill="#78716c" />
      <circle cx="268" cy="22" r="2.8" fill="#57534e" />

      {/* Layer 1: Topsoil (y: 36–72) */}
      <path d="M0 36 Q55 32 110 36 T220 35 T300 37 L300 72 L0 72 Z" fill={`url(#${id}top)`} />
      {/* Branching plant roots reaching down from Organic into Topsoil */}
      <g fill="none" stroke="#fde68a" strokeWidth="1.3" strokeLinecap="round" opacity=".62">
        <path d="M174 33 Q170 46 162 56 M170 44 Q179 50 184 58" />
        <path d="M242 33 Q246 46 239 60 M245 48 Q254 53 259 59" />
      </g>
      <g fill="#f59e0b" opacity=".4">
        <circle cx="198" cy="52" r="2.5" />
        <circle cx="215" cy="60" r="1.8" />
        <circle cx="272" cy="48" r="2.2" />
      </g>

      {/* Layer 2: Subsoil with Ammonite Fossil & Twinkling Crystal Cluster (y: 72–108) */}
      <path d="M0 72 Q65 68 135 73 T260 71 L300 73 L300 108 L0 108 Z" fill={`url(#${id}sub)`} />
      <path d="M0 90 Q75 84 150 91 T300 88" fill="none" stroke="#c2410c" strokeWidth="3.5" opacity=".45" />
      {/* Spiral ivory ammonite fossil */}
      <g transform="translate(194, 89)" fill="none" stroke="#fef3c7" strokeWidth="1.5" strokeLinecap="round" opacity=".88">
        <path d="M0 0 C2 -2 5 -1 5 2 C5 6 0 8 -4 6 C-8 4 -9 -2 -5 -6 C-1 -10 6 -9 9 -4" />
      </g>
      {/* Twinkling turquoise crystal cluster */}
      <g className="pv-crystal-twinkle" transform="translate(244, 78)">
        <polygon points="8,18 12,4 16,18" fill="#67e8f9" stroke="#0e7490" strokeWidth=".9" />
        <polygon points="3,19 6,9 10,19" fill="#22d3ee" stroke="#0e7490" strokeWidth=".9" />
        <polygon points="14,19 19,10 21,19" fill="#a5f3fc" stroke="#0e7490" strokeWidth=".9" />
      </g>

      {/* Layer 3: Ancient Bedrock with Fractured Slabs & Glowing Golden Ore Veins (y: 108–144) */}
      <path d="M0 108 Q60 104 125 109 T245 106 L300 109 L300 144 L0 144 Z" fill={`url(#${id}bed)`} />
      <g stroke="#4338ca" strokeWidth="1.4" fill="none" opacity=".75">
        <path d="M160 109 L174 126 L166 144" />
        <path d="M226 108 L215 128 L234 144" />
        <path d="M276 112 L264 132 L278 144" />
      </g>
      {/* Luminous golden ore veins */}
      <g className="pv-vein-glow" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" fill="none">
        <path d="M188 134 L199 124 L208 129 L218 119" />
        <path d="M246 135 L256 125 L266 129" />
      </g>

      {/* Subtle highlight veil on the currently selected stratum */}
      <rect x="0" y={activeIndex * 36} width="300" height="36" fill="#fef08a" opacity=".12" />
    </svg>
  );
}

/**
 * Interlocking sculpted gold & copper clockwork drill-gears mounted on the
 * "Look inside the Earth" emerald-and-brass CTA hatch.
 */
export function ClockworkDrillEmblem() {
  const id = useSvgId();
  const mainGear =
    'M16 4 L18 4 L18.6 6.8 A8.5 8.5 0 0 1 21.1 7.8 L23.5 6.3 L24.9 7.7 L23.4 10.1 A8.5 8.5 0 0 1 24.4 12.6 L27.2 13.2 L27.2 15.2 L24.4 15.8 A8.5 8.5 0 0 1 23.4 18.3 L24.9 20.7 L23.5 22.1 L21.1 20.6 A8.5 8.5 0 0 1 18.6 21.6 L18 24.4 L16 24.4 L15.4 21.6 A8.5 8.5 0 0 1 12.9 20.6 L10.5 22.1 L9.1 20.7 L10.6 18.3 A8.5 8.5 0 0 1 9.6 15.8 L6.8 15.2 L6.8 13.2 L9.6 12.6 A8.5 8.5 0 0 1 10.6 10.1 L9.1 7.7 L10.5 6.3 L12.9 7.8 A8.5 8.5 0 0 1 15.4 6.8 Z';
  return (
    <svg width="30" height="28" viewBox="0 0 36 30" className="shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff6c4" />
          <stop offset="52%" stopColor="#eab038" />
          <stop offset="100%" stopColor="#8a520d" />
        </linearGradient>
      </defs>
      <g className="pv-drill-gear-a pv-drill-gear-idle-a">
        <path d={mainGear} fill={`url(#${id}g)`} stroke="#422006" strokeWidth="1.2" strokeLinejoin="round" />
        <circle cx="17" cy="14.2" r="4.2" fill="#052e16" stroke="#422006" strokeWidth="1" />
        <circle cx="17" cy="14.2" r="1.8" fill="#fef08a" />
      </g>
      <g className="pv-drill-gear-b pv-drill-gear-idle-b" transform="translate(27 20)">
        <circle r="5.4" fill="#d97736" stroke="#422006" strokeWidth="1.1" strokeDasharray="2.8 1.8" />
        <circle r="3" fill="#fde68a" stroke="#422006" strokeWidth=".9" />
        <circle r="1.2" fill="#422006" />
      </g>
    </svg>
  );
}
