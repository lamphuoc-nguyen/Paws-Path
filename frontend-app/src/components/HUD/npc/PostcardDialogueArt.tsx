/**
 * Handcrafted SVG assets for Mai's Cultural Postcard AI Chat (NPCDialogueBox),
 * harmonized with PlayerHud (TicketArt.tsx) and StyleSwitcher (DioramaArt.tsx):
 *   - Aged parchment postcard with woven country-themed top ribbon & SVG paper grain
 *   - Inked city postmark stamp watermark
 *   - Perforated cultural corner postage stamp
 *   - Wardrobe-change floating petal/sparkle burst
 */
import { useId } from 'react';
import type { CulturalMotif } from './maiWardrobe';

function useSvgId(): string {
  return 'pc' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

/** Aged storybook postcard backdrop with paper grain, woven country ribbon & compass watermark. */
export function PostcardPaperBackdrop() {
  const id = useSvgId();
  return (
    <svg
      className="pc-paper-bg"
      viewBox="0 0 640 210"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`${id}c`}>
          <rect x="2" y="2" width="636" height="206" rx="18" />
        </clipPath>
        <filter id={`${id}grain`}>
          <feTurbulence type="fractalNoise" baseFrequency=".88" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 .42 0 0 0 0 .27 0 0 0 0 .08 0 0 0 1 0" />
        </filter>
        <radialGradient id={`${id}age`} cx=".5" cy=".5" r=".76">
          <stop offset=".52" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#5c2f08" stopOpacity="1" />
        </radialGradient>
        <pattern id={`${id}weave`} width="22" height="10" patternUnits="userSpaceOnUse" patternTransform="skewX(-24)">
          <rect width="22" height="10" style={{ fill: 'var(--pc-accent)' }} />
          <rect x="11" width="6" height="10" style={{ fill: 'var(--pc-gold)' }} />
          <rect x="17" width="5" height="10" fill="#fffdf6" opacity=".82" />
        </pattern>
      </defs>

      <g clipPath={`url(#${id}c)`}>
        <rect width="640" height="210" style={{ fill: 'var(--pc-paper)' }} />
        {/* Faint cartographic latitude/longitude arcs */}
        <g style={{ stroke: 'var(--pc-rule)' }} strokeWidth=".9" fill="none" opacity=".28">
          <ellipse cx="140" cy="220" rx="180" ry="85" />
          <ellipse cx="140" cy="220" rx="115" ry="52" strokeDasharray="3 4" />
          <path d="M22 140 H618" strokeDasharray="2 6" opacity=".55" />
        </g>
        <rect width="640" height="210" filter={`url(#${id}grain)`} style={{ opacity: 'var(--pc-grain)' }} />
        <rect width="640" height="210" fill={`url(#${id}age)`} style={{ opacity: 'var(--pc-age)' }} />

        {/* Country-themed woven airmail top ribbon */}
        <rect x="0" y="0" width="640" height="9" fill={`url(#${id}weave)`} />
        <rect x="0" y="9" width="640" height="1.8" style={{ fill: 'var(--pc-accent-dark)' }} opacity=".65" />

        {/* Slow diagonal parchment sheen */}
        <rect className="pc-paper-shine" x="-90" y="0" width="42" height="220" fill="#fff" opacity=".16" />
      </g>

      {/* Outer coloured border & delicate inner brass frame */}
      <rect x="2" y="2" width="636" height="206" rx="18" fill="none" style={{ stroke: 'var(--pc-accent)' }} strokeWidth="3" />
      <rect x="7" y="13" width="626" height="190" rx="13" fill="none" style={{ stroke: 'var(--pc-rule)' }} strokeWidth="1" strokeDasharray="3 4" opacity=".45" />
    </svg>
  );
}

/** Faint inked city postmark stamped diagonally on the parchment postcard. */
export function CulturalPostmark({ city }: { city: string }) {
  return (
    <svg className="pc-postmark" width="96" height="54" viewBox="0 0 96 54" aria-hidden="true">
      <circle cx="26" cy="27" r="21" fill="none" style={{ stroke: 'var(--pc-accent)' }} strokeWidth="1.8" strokeDasharray="16 2 10 2" />
      <circle cx="26" cy="27" r="15.5" fill="none" style={{ stroke: 'var(--pc-accent)' }} strokeWidth=".9" />
      <text x="26" y="25" textAnchor="middle" fontSize="6.4" fontWeight="900" style={{ fill: 'var(--pc-accent)' }} letterSpacing=".35">
        {city.slice(0, 10)}
      </text>
      <text x="26" y="34" textAnchor="middle" fontSize="6" fontWeight="900" style={{ fill: 'var(--pc-accent)' }}>
        ★ {new Date().getFullYear()} ★
      </text>
      <path
        d="M49 17 q6 -4 12 0 t12 0 t12 0 M49 27 q6 -4 12 0 t12 0 t12 0 M49 37 q6 -4 12 0 t12 0 t12 0"
        fill="none"
        style={{ stroke: 'var(--pc-accent)' }}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Tiny SVG cultural motif glyph used in petals & stamps. */
export function MotifGlyph({ motif, size = 18 }: { motif: CulturalMotif; size?: number }) {
  if (motif === 'sakura') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <g fill="#f472b6" stroke="#9d174d" strokeWidth=".9">
          <ellipse cx="12" cy="6" rx="3.4" ry="5" />
          <ellipse cx="12" cy="6" rx="3.4" ry="5" transform="rotate(72 12 12)" />
          <ellipse cx="12" cy="6" rx="3.4" ry="5" transform="rotate(144 12 12)" />
          <ellipse cx="12" cy="6" rx="3.4" ry="5" transform="rotate(216 12 12)" />
          <ellipse cx="12" cy="6" rx="3.4" ry="5" transform="rotate(288 12 12)" />
        </g>
        <circle cx="12" cy="12" r="2.5" fill="#fde047" />
      </svg>
    );
  }
  if (motif === 'lotus') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 4 C14.8 8.5 14.8 14 12 17 C9.2 14 9.2 8.5 12 4 Z" fill="#f472b6" stroke="#9d174d" strokeWidth=".8" />
        <path d="M12 17 C7.5 17 4.2 13.5 3.5 9.8 C7 10 10.2 12.6 12 17 Z" fill="#ec4899" />
        <path d="M12 17 C16.5 17 19.8 13.5 20.5 9.8 C17 10 13.8 12.6 12 17 Z" fill="#ec4899" />
        <path d="M6 19 H18" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (motif === 'hibiscus') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <g fill="#fb7185" stroke="#be123c" strokeWidth=".8">
          <circle cx="12" cy="7" r="4" />
          <circle cx="16.8" cy="10.5" r="4" />
          <circle cx="15" cy="16" r="4" />
          <circle cx="9" cy="16" r="4" />
          <circle cx="7.2" cy="10.5" r="4" />
        </g>
        <circle cx="12" cy="12" r="2.6" fill="#fde047" />
      </svg>
    );
  }
  if (motif === 'sun') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="5" fill="#fbbf24" stroke="#b45309" strokeWidth="1" />
        <g stroke="#f59e0b" strokeWidth="2" strokeLinecap="round">
          <path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7" />
        </g>
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <polygon
        points="12,2.5 14.8,8.8 21.5,9.5 16.4,14 17.9,20.6 12,17.2 6.1,20.6 7.6,14 2.5,9.5 9.2,8.8"
        fill="#fde047"
        stroke="#b45309"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const BURST_VECTORS: ReadonlyArray<{ dx: string; dy: string; delay: string }> = [
  { dx: '-52px', dy: '-44px', delay: '0ms' },
  { dx: '52px', dy: '-40px', delay: '35ms' },
  { dx: '-64px', dy: '4px', delay: '65ms' },
  { dx: '64px', dy: '8px', delay: '95ms' },
  { dx: '-34px', dy: '-66px', delay: '120ms' },
  { dx: '34px', dy: '-62px', delay: '145ms' },
  { dx: '-42px', dy: '42px', delay: '170ms' },
  { dx: '42px', dy: '38px', delay: '195ms' },
];

/** Radial burst of cultural petals/stars around Mai when her outfit transforms! */
export function WardrobePoofBurst({ motif, burstId }: { motif: CulturalMotif; burstId: number }) {
  if (!burstId) return null;
  return (
    <div key={burstId} className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
      {BURST_VECTORS.map((v, idx) => (
        <span
          key={idx}
          className="pc-petal-burst"
          style={{
            ['--dx' as string]: v.dx,
            ['--dy' as string]: v.dy,
            animationDelay: v.delay,
          }}
        >
          <MotifGlyph motif={motif} size={20} />
        </span>
      ))}
    </div>
  );
}
