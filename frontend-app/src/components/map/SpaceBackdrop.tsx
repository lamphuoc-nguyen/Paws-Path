import React, { useId } from 'react';

import type { BackgroundCode } from '../../services/shopApi';
import type { MapVariant } from '../HUD/StyleSwitcher';

type SpaceTheme = 'aurora' | 'galaxy' | 'sunset' | 'candy' | 'cartoon' | 'satellite' | 'pixel' | 'streets' | 'dark';

type Props = {
  mapVariant: MapVariant;
  equippedBackground: BackgroundCode | null | undefined;
  /** Ambient cosmos motion (off on `low` graphics tier per ui-rules.md 9.5). */
  ambient?: boolean;
  /** Hidden behind the province geological cross-section view. */
  hidden?: boolean;
};

interface StarPoint {
  x: number;
  y: number;
  r: number;
  color: string;
  opacity: number;
  twinkle?: 'space-twinkle-a' | 'space-twinkle-b' | 'space-twinkle-c';
  diamond?: boolean;
}

const STAR_COLORS = ['#ffffff', '#e0f2fe', '#fef08a', '#ddd6fe', '#ffffff', '#bae6fd', '#fed7aa'];

/**
 * Deterministic quasi-random Halton/golden-ratio star field (zero grid artifacts, zero runtime
 * Math.random mismatch). Covers a 1600×900 sky canvas with varied sizes, hues, and sparkle stars.
 */
function buildStarField(count: number): readonly StarPoint[] {
  const stars: StarPoint[] = [];
  // Van der Corput base-2 and base-3 give organic blue-noise-like spacing across the entire sky.
  const halton = (index: number, base: number) => {
    let f = 1;
    let r = 0;
    let i = index;
    while (i > 0) {
      f /= base;
      r += f * (i % base);
      i = Math.floor(i / base);
    }
    return r;
  };

  for (let i = 1; i <= count; i++) {
    const x = Math.round(halton(i + 7, 2) * 1580 + 10);
    const y = Math.round(halton(i + 13, 3) * 880 + 10);
    const tier = i % 19 === 0 ? 2 : i % 5 === 0 ? 1 : 0;
    const r = tier === 2 ? 2.4 : tier === 1 ? 1.55 : 0.85 + (i % 4) * 0.14;
    const opacity = tier === 2 ? 0.95 : tier === 1 ? 0.78 : 0.42 + (i % 5) * 0.08;
    const twinkle =
      tier === 2
        ? (['space-twinkle-a', 'space-twinkle-b', 'space-twinkle-c'][i % 3] as StarPoint['twinkle'])
        : tier === 1 && i % 2 === 0
          ? (['space-twinkle-b', 'space-twinkle-c', 'space-twinkle-a'][i % 3] as StarPoint['twinkle'])
          : undefined;
    stars.push({
      x,
      y,
      r,
      color: STAR_COLORS[i % STAR_COLORS.length],
      opacity,
      twinkle,
      diamond: tier === 2,
    });
  }
  return stars;
}

const STARS = buildStarField(220);

function resolveTheme(mapVariant: MapVariant, equippedBackground: BackgroundCode | null | undefined): SpaceTheme {
  if (equippedBackground === 'BG_AURORA') return 'aurora';
  if (equippedBackground === 'BG_GALAXY') return 'galaxy';
  if (equippedBackground === 'BG_SUNSET') return 'sunset';
  if (equippedBackground === 'BG_CANDY') return 'candy';
  return mapVariant;
}

const EARTH_HALO_BY_THEME: Record<SpaceTheme, string> = {
  aurora: 'radial-gradient(circle, rgba(56, 226, 210, 0.24) 0%, rgba(56, 189, 248, 0.14) 34%, transparent 66%)',
  galaxy: 'radial-gradient(circle, rgba(167, 139, 250, 0.28) 0%, rgba(56, 189, 248, 0.14) 36%, transparent 66%)',
  sunset: 'radial-gradient(circle, rgba(254, 240, 138, 0.26) 0%, rgba(251, 146, 60, 0.14) 36%, transparent 66%)',
  candy: 'radial-gradient(circle, rgba(255, 255, 255, 0.48) 0%, rgba(196, 181, 253, 0.22) 38%, transparent 66%)',
  cartoon: 'radial-gradient(circle, rgba(125, 211, 252, 0.34) 0%, rgba(56, 189, 248, 0.14) 36%, transparent 66%)',
  satellite: 'radial-gradient(circle, rgba(96, 165, 250, 0.26) 0%, rgba(56, 189, 248, 0.11) 36%, transparent 66%)',
  pixel: 'radial-gradient(circle, rgba(96, 165, 250, 0.26) 0%, rgba(99, 102, 241, 0.12) 36%, transparent 66%)',
  streets: 'radial-gradient(circle, rgba(147, 197, 253, 0.28) 0%, rgba(56, 189, 248, 0.12) 36%, transparent 66%)',
  dark: 'radial-gradient(circle, rgba(56, 189, 248, 0.15) 0%, transparent 56%)',
};

/**
 * Living cosmic backdrop rendered behind the 3D MapLibre globe:
 * - Organic non-repeating twinkling starfield (zero grid tiling)
 * - Flowing translucent Aurora Borealis ribbons / Milky Way nebula / pastel candy mist
 * - Subtle storybook constellations (Little Dipper, Cassiopeia, and a hidden Paw-Print!)
 * - Charming distant Crescent Moon, pastel Ringed Saturn, and gentle shooting stars
 * Automatically pauses animations on `low` graphics tier (ui-rules.md 9.5) and `prefers-reduced-motion` (9.1).
 */
const SpaceBackdrop = React.memo(function SpaceBackdrop({
  mapVariant,
  equippedBackground,
  ambient = true,
  hidden = false,
}: Props) {
  const uid = 'sp' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  if (hidden) return null;

  const theme = resolveTheme(mapVariant, equippedBackground);
  const isPixel = theme === 'pixel';
  const isLightSky = theme === 'candy';
  const isQuietWeather = theme === 'dark';
  const showPlanets = !isQuietWeather && !isLightSky;
  const showShootingStars = ambient && !isQuietWeather;
  const starMultiplier = theme === 'sunset' ? 0.65 : isLightSky ? 0.55 : 1;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${ambient ? '' : 'space-calm'}`}
    >
      {/* Luminous atmospheric back-halo directly behind the floating 3D Earth */}
      <div
        className="absolute left-1/2 top-1/2 h-[72vmin] w-[72vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: EARTH_HALO_BY_THEME[theme] }}
      />

      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering={isPixel ? 'crispEdges' : 'geometricPrecision'}
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <filter id={`${uid}-soft`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="24" />
          </filter>
          <filter id={`${uid}-glow`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>

          {/* Aurora Borealis silk ribbon gradients */}
          <linearGradient id={`${uid}-aur1`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0" />
            <stop offset="22%" stopColor="#34d399" stopOpacity="0.62" />
            <stop offset="52%" stopColor="#22d3ee" stopOpacity="0.54" />
            <stop offset="80%" stopColor="#a78bfa" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-aur2`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
            <stop offset="30%" stopColor="#6ee7b7" stopOpacity="0.48" />
            <stop offset="65%" stopColor="#818cf8" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
          </linearGradient>

          {/* Milky Way & nebula glow gradients */}
          <linearGradient id={`${uid}-mw`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0" />
            <stop offset="25%" stopColor="#818cf8" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.2" />
            <stop offset="75%" stopColor="#c084fc" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
          </linearGradient>

          {/* Crescent moon & ringed planet gradients */}
          <radialGradient id={`${uid}-moon`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="60%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </radialGradient>
          <linearGradient id={`${uid}-saturn`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="48%" stopColor="#c4b5fd" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
          <linearGradient id={`${uid}-ring`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.2" />
            <stop offset="35%" stopColor="#fef08a" stopOpacity="0.92" />
            <stop offset="65%" stopColor="#a5f3fc" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id={`${uid}-shoot`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="70%" stopColor="#bae6fd" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* ── 1. Theme-specific flowing Aurora Borealis / Milky Way Nebula / Candy Mist ── */}
        {theme === 'aurora' && (
          <g filter={`url(#${uid}-soft)`}>
            <path
              className="space-aurora-1"
              d="M -80 215 Q 240 45, 560 155 T 1180 120 T 1700 185 L 1700 320 Q 1240 235, 840 285 T 260 275 L -80 330 Z"
              fill={`url(#${uid}-aur1)`}
            />
            <path
              className="space-aurora-2"
              d="M -60 120 Q 340 215, 720 95 T 1420 175 L 1680 95 L 1680 235 Q 1300 295, 820 205 T -60 250 Z"
              fill={`url(#${uid}-aur2)`}
            />
            {/* Delicate emerald & cyan aurora curtains hanging downward */}
            <g opacity="0.28" className="space-aurora-1">
              <ellipse cx="360" cy="150" rx="180" ry="42" fill="#34d399" />
              <ellipse cx="960" cy="115" rx="220" ry="38" fill="#22d3ee" />
              <ellipse cx="1310" cy="155" rx="170" ry="44" fill="#a78bfa" />
            </g>
          </g>
        )}

        {(theme === 'galaxy' || theme === 'satellite' || theme === 'cartoon' || theme === 'streets') && (
          <g filter={`url(#${uid}-soft)`} opacity={theme === 'galaxy' ? 0.92 : theme === 'cartoon' ? 0.55 : 0.68}>
            {/* Sweeping diagonal Milky Way stardust band */}
            <path
              className="space-aurora-2"
              d="M -120 760 C 260 610, 560 440, 880 340 C 1180 245, 1400 165, 1720 40 L 1720 220 C 1380 355, 1140 420, 840 530 C 520 650, 240 770, -120 920 Z"
              fill={`url(#${uid}-mw)`}
            />
            {theme === 'galaxy' && (
              <>
                <ellipse cx="340" cy="270" rx="210" ry="110" fill="#ec4899" opacity="0.24" className="space-aurora-1" />
                <ellipse cx="1220" cy="610" rx="240" ry="125" fill="#6366f1" opacity="0.28" className="space-aurora-2" />
                <ellipse cx="1090" cy="230" rx="170" ry="85" fill="#38bdf8" opacity="0.2" className="space-aurora-1" />
              </>
            )}
          </g>
        )}

        {theme === 'candy' && (
          <g filter={`url(#${uid}-soft)`} opacity="0.58">
            <ellipse cx="280" cy="240" rx="240" ry="95" fill="#ffffff" className="space-aurora-1" />
            <ellipse cx="1300" cy="260" rx="250" ry="100" fill="#fff1f9" className="space-aurora-2" />
            <ellipse cx="1260" cy="700" rx="260" ry="110" fill="#e0f2fe" className="space-aurora-1" />
            <ellipse cx="320" cy="720" rx="230" ry="95" fill="#ede9fe" className="space-aurora-2" />
          </g>
        )}

        {/* ── 2. Organic Non-Repeating Starfield (3 depth tiers + 4-point hero sparkles) ── */}
        <g opacity={starMultiplier}>
          {STARS.map((s, idx) => {
            // In sunset mode keep stars mainly in the twilight upper sky
            if (theme === 'sunset' && s.y > 540) return null;

            if (isPixel) {
              const sz = s.diamond ? 4 : s.r > 1.3 ? 3 : 2;
              return (
                <rect
                  key={idx}
                  x={s.x}
                  y={s.y}
                  width={sz}
                  height={sz}
                  fill={s.color}
                  opacity={s.opacity}
                  className={s.twinkle}
                />
              );
            }

            if (s.diamond) {
              const arm = s.r * 3.1;
              const inner = s.r * 0.65;
              return (
                <g key={idx} className={s.twinkle} opacity={s.opacity}>
                  <circle cx={s.x} cy={s.y} r={s.r * 2.2} fill={s.color} opacity="0.22" />
                  <path
                    d={`M ${s.x} ${s.y - arm} L ${s.x + inner} ${s.y - inner} L ${s.x + arm} ${s.y} L ${s.x + inner} ${s.y + inner} L ${s.x} ${s.y + arm} L ${s.x - inner} ${s.y + inner} L ${s.x - arm} ${s.y} L ${s.x - inner} ${s.y - inner} Z`}
                    fill={s.color}
                  />
                </g>
              );
            }

            return (
              <circle
                key={idx}
                cx={s.x}
                cy={s.y}
                r={s.r}
                fill={s.color}
                opacity={s.opacity}
                className={s.twinkle}
              />
            );
          })}
        </g>

        {/* ── 3. Subtle Storybook Constellations (Little Dipper, Cassiopeia & Paws Easter Egg!) ── */}
        {!isQuietWeather && !isLightSky && (
          <g stroke="#bae6fd" strokeWidth="1.15" strokeDasharray="3 5" fill="#e0f2fe" opacity="0.24">
            {/* Little Dipper (upper-left-mid open space) */}
            <polyline points="410,210 455,228 498,244 532,272 568,266 560,298 524,296 532,272" fill="none" />
            {[
              [410, 210], [455, 228], [498, 244], [532, 272], [568, 266], [560, 298], [524, 296],
            ].map(([cx, cy], i) => (
              <circle key={`dip-${i}`} cx={cx} cy={cy} r={i === 0 ? 2.6 : 1.9} stroke="none" />
            ))}

            {/* Cassiopeia "W" (upper-right-mid open space) */}
            <polyline points="1030,170 1068,214 1108,188 1146,232 1188,196" fill="none" />
            {[
              [1030, 170], [1068, 214], [1108, 188], [1146, 232], [1188, 196],
            ].map(([cx, cy], i) => (
              <circle key={`cas-${i}`} cx={cx} cy={cy} r="2.1" stroke="none" />
            ))}

            {/* Cute hidden Paw-Print Constellation (lower-right open space!) */}
            <g transform="translate(1135, 650)">
              <polygon points="24,26 44,24 52,42 34,52 16,42" fill="none" />
              <line x1="12" y1="14" x2="24" y2="26" />
              <line x1="28" y1="6" x2="34" y2="24" />
              <line x1="46" y1="8" x2="44" y2="24" />
              <line x1="60" y1="18" x2="50" y2="32" />
              {[
                [24, 26], [44, 24], [52, 42], [34, 52], [16, 42],
                [12, 14], [28, 6], [46, 8], [60, 18],
              ].map(([cx, cy], i) => (
                <circle key={`paw-${i}`} cx={cx} cy={cy} r={i >= 5 ? 2.3 : 1.8} stroke="none" fill="#fde68a" />
              ))}
            </g>
          </g>
        )}

        {/* ── 4. Charming Distant Celestial Friends (clear of center globe & all 4 HUD corners) ── */}
        {showPlanets && (
          <>
            {/* Glowing storybook Crescent Moon (upper-right sky) */}
            <g transform="translate(1285, 205)">
              <g className="space-float-slow">
                <circle cx="0" cy="0" r="34" fill="#fef08a" opacity="0.16" filter={`url(#${uid}-glow)`} />
                <path
                  d="M 8 -24 A 24 24 0 1 0 24 14 A 19 19 0 1 1 8 -24 Z"
                  fill={`url(#${uid}-moon)`}
                />
                {/* Soft craters on the sunlit crescent */}
                <circle cx="-11" cy="-2" r="3.4" fill="#f59e0b" opacity="0.28" />
                <circle cx="-4" cy="11" r="2.2" fill="#f59e0b" opacity="0.25" />
                <circle cx="-6" cy="-12" r="1.8" fill="#ffffff" opacity="0.45" />
              </g>
            </g>

            {/* Cute pastel Ringed Planet (Saturn) in lower-left mid-distance */}
            <g transform="translate(245, 535)" opacity="0.88">
              <g className="space-float-slow">
                <circle cx="0" cy="0" r="32" fill="#a78bfa" opacity="0.14" filter={`url(#${uid}-glow)`} />
                {/* Back half of ring */}
                <path
                  d="M -38 7 A 39 11 -16 0 1 38 -7"
                  fill="none"
                  stroke={`url(#${uid}-ring)`}
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.55"
                />
                {/* Planet sphere */}
                <circle cx="0" cy="0" r="20" fill={`url(#${uid}-saturn)`} />
                {/* Soft cloud band */}
                <path d="M -18 -4 Q 0 -10, 18 -3" fill="none" stroke="#fffbeb" strokeWidth="2.5" opacity="0.42" />
                <path d="M -17 6 Q 0 1, 17 7" fill="none" stroke="#6366f1" strokeWidth="2.2" opacity="0.3" />
                {/* Front half of glowing ring */}
                <path
                  d="M -38 7 A 39 11 -16 0 0 38 -7"
                  fill="none"
                  stroke={`url(#${uid}-ring)`}
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* Tiny distant turquoise ice-moon (lower-right mid-distance) */}
            <g transform="translate(1355, 610)" opacity="0.72">
              <circle cx="0" cy="0" r="16" fill="#38bdf8" opacity="0.15" filter={`url(#${uid}-glow)`} />
              <circle cx="0" cy="0" r="9.5" fill="#67e8f9" />
              <path d="M -7 -3 A 9.5 9.5 0 0 0 7 6 A 9.5 9.5 0 0 1 -7 -3 Z" fill="#0284c7" opacity="0.42" />
              <circle cx="-3" cy="-3" r="2" fill="#ffffff" opacity="0.65" />
            </g>
          </>
        )}

        {/* ── 5. Gentle Staggered Shooting Stars (paused on Low graphics & reduced motion) ── */}
        {showShootingStars && (
          <g>
            <g transform="translate(300, 125) rotate(24)">
              <g className="space-shoot-a">
                <rect x="-78" y="-1.5" width="78" height="3" rx="1.5" fill={`url(#${uid}-shoot)`} />
                <circle cx="0" cy="0" r="2.6" fill="#ffffff" />
              </g>
            </g>
            <g transform="translate(1240, 150) rotate(156)">
              <g className="space-shoot-b">
                <rect x="-66" y="-1.3" width="66" height="2.6" rx="1.3" fill={`url(#${uid}-shoot)`} />
                <circle cx="0" cy="0" r="2.3" fill="#fef08a" />
              </g>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
});

export default SpaceBackdrop;
