import React, { useEffect, useId, useRef } from 'react';

import { useGamePrefs } from '../../utils/gamePrefs';
import { subscribeSpaceParallax } from '../../utils/spaceParallax';
import type { BackgroundCode } from '../../services/shopApi';
import type { MapVariant } from '../HUD/StyleSwitcher';

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  bucket: 0 | 1 | 2 | 3; // 0 = steady, 1..3 = batched opacity twinkle groups
  diamond?: boolean;
}

const STAR_COLORS = ['#ffffff', '#e0f2fe', '#fef08a', '#ddd6fe', '#ffffff', '#bae6fd', '#fed7aa'];

/**
 * Deterministic quasi-random Halton star field (zero grid artifacts).
 * Partitioned into 4 `<g>` buckets so twinkling animates only 3 GPU opacity groups instead of 65+ nodes.
 */
function buildStarBuckets(count: number): [StarPoint[], StarPoint[], StarPoint[], StarPoint[]] {
  const buckets: [StarPoint[], StarPoint[], StarPoint[], StarPoint[]] = [[], [], [], []];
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
    const bucket: StarPoint['bucket'] =
      tier === 2
        ? ((i % 3) + 1) as 1 | 2 | 3
        : tier === 1 && i % 2 === 0
          ? (((i + 1) % 3) + 1) as 1 | 2 | 3
          : 0;
    buckets[bucket].push({
      x,
      y,
      r,
      color: STAR_COLORS[i % STAR_COLORS.length],
      opacity,
      bucket,
      diamond: tier === 2,
    });
  }
  return buckets;
}

const STAR_BUCKETS = buildStarBuckets(200);
const TWINKLE_CLASS = ['', 'space-twinkle-a', 'space-twinkle-b', 'space-twinkle-c'] as const;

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
 * GPU-friendly living cosmic backdrop rendered behind the 3D MapLibre globe:
 * - Zero per-frame SVG `feGaussianBlur` filters: aurora/nebula ribbons use composited CSS radial gradients.
 * - 200 organic stars batched into 3 opacity-only twinkling groups (zero SVG transform thrashing).
 * - Shares a single mouse-parallax bus (`utils/spaceParallax.ts`) with `SpaceCelestials`.
 */
const SpaceBackdrop = React.memo(function SpaceBackdrop({
  mapVariant,
  equippedBackground,
  ambient = true,
  hidden = false,
}: Props) {
  const uid = 'sp' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const { lessonMotion } = useGamePrefs();
  const allowMotion = lessonMotion || !prefersReduced();
  const farLayerRef = useRef<HTMLDivElement>(null);
  const midLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hidden || !ambient || !allowMotion) return;
    return subscribeSpaceParallax((nx, ny) => {
      if (farLayerRef.current) {
        farLayerRef.current.style.transform = `translate3d(${(-nx * 6).toFixed(2)}px, ${(-ny * 4).toFixed(2)}px, 0) scale(1.02)`;
      }
      if (midLayerRef.current) {
        midLayerRef.current.style.transform = `translate3d(${(-nx * 13).toFixed(2)}px, ${(-ny * 9).toFixed(2)}px, 0) scale(1.03)`;
      }
    });
  }, [hidden, ambient, allowMotion]);

  if (hidden) return null;

  const theme = resolveTheme(mapVariant, equippedBackground);
  const isPixel = theme === 'pixel';
  const isLightSky = theme === 'candy';
  const isQuietWeather = theme === 'dark';
  const showShootingStars = ambient && !isQuietWeather;
  const starMultiplier = theme === 'sunset' ? 0.65 : isLightSky ? 0.55 : 1;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${
        lessonMotion ? 'lesson-motion' : ''
      } ${ambient ? '' : 'space-calm'}`}
    >
      {/* Luminous atmospheric back-halo directly behind the floating 3D Earth */}
      <div
        className="absolute left-1/2 top-1/2 h-[72vmin] w-[72vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: EARTH_HALO_BY_THEME[theme] }}
      />

      {/* Mid-depth composited gradient layers (NO expensive animated SVG feGaussianBlur!) */}
      <div ref={midLayerRef} className="absolute inset-0 will-change-transform">
        {theme === 'aurora' && (
          <>
            <div
              className="space-aurora-1 absolute -left-[10%] top-[2%] h-[38%] w-[120%] rounded-full will-change-transform"
              style={{
                background:
                  'radial-gradient(ellipse 38% 58% at 25% 48%, rgba(52, 211, 153, 0.52), transparent 72%), ' +
                  'radial-gradient(ellipse 40% 54% at 56% 42%, rgba(34, 211, 238, 0.44), transparent 72%), ' +
                  'radial-gradient(ellipse 34% 56% at 84% 52%, rgba(167, 139, 250, 0.44), transparent 72%)',
              }}
            />
            <div
              className="space-aurora-2 absolute -left-[8%] top-[8%] h-[32%] w-[116%] rounded-full will-change-transform"
              style={{
                background:
                  'radial-gradient(ellipse 34% 52% at 38% 50%, rgba(110, 231, 183, 0.36), transparent 72%), ' +
                  'radial-gradient(ellipse 36% 52% at 72% 46%, rgba(129, 140, 248, 0.38), transparent 72%)',
              }}
            />
          </>
        )}

        {(theme === 'galaxy' || theme === 'satellite' || theme === 'cartoon' || theme === 'streets') && (
          <div
            className="space-aurora-2 absolute -inset-[12%] -rotate-[22deg] will-change-transform"
            style={{
              opacity: theme === 'galaxy' ? 0.9 : theme === 'cartoon' ? 0.52 : 0.65,
              background:
                theme === 'galaxy'
                  ? 'radial-gradient(ellipse 68% 18% at 50% 50%, rgba(192, 132, 252, 0.28), rgba(56, 189, 248, 0.14) 45%, transparent 74%), ' +
                    'radial-gradient(ellipse 32% 24% at 24% 32%, rgba(236, 72, 153, 0.26), transparent 70%), ' +
                    'radial-gradient(ellipse 34% 24% at 78% 68%, rgba(99, 102, 241, 0.3), transparent 70%)'
                  : 'radial-gradient(ellipse 72% 18% at 50% 50%, rgba(129, 140, 248, 0.22), rgba(56, 189, 248, 0.12) 48%, transparent 74%)',
            }}
          />
        )}

        {theme === 'candy' && (
          <div
            className="space-aurora-1 absolute inset-0 opacity-65 will-change-transform"
            style={{
              background:
                'radial-gradient(ellipse 32% 22% at 18% 26%, rgba(255, 255, 255, 0.85), transparent 72%), ' +
                'radial-gradient(ellipse 34% 24% at 82% 28%, rgba(255, 241, 249, 0.8), transparent 72%), ' +
                'radial-gradient(ellipse 36% 24% at 80% 78%, rgba(224, 242, 254, 0.8), transparent 72%), ' +
                'radial-gradient(ellipse 30% 22% at 20% 80%, rgba(237, 233, 254, 0.8), transparent 72%)',
            }}
          />
        )}
      </div>

      {/* Far-depth parallax layer: Batched organic starfield, constellations, distant ice-moon & shooting stars */}
      <div ref={farLayerRef} className="absolute inset-0 will-change-transform">
        <svg
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid slice"
          shapeRendering={isPixel ? 'crispEdges' : 'geometricPrecision'}
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={`${uid}-shoot`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="70%" stopColor="#bae6fd" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* 4 Batched Star Groups (steady + 3 opacity-only twinkle phases) */}
          <g opacity={starMultiplier}>
            {STAR_BUCKETS.map((bucket, bIdx) => (
              <g key={bIdx} className={TWINKLE_CLASS[bIdx]}>
                {bucket.map((s, idx) => {
                  if (theme === 'sunset' && s.y > 540) return null;

                  if (isPixel) {
                    const sz = s.diamond ? 4 : s.r > 1.3 ? 3 : 2;
                    return (
                      <rect key={idx} x={s.x} y={s.y} width={sz} height={sz} fill={s.color} opacity={s.opacity} />
                    );
                  }

                  if (s.diamond) {
                    const arm = s.r * 3.1;
                    const inner = s.r * 0.65;
                    return (
                      <g key={idx} opacity={s.opacity}>
                        <circle cx={s.x} cy={s.y} r={s.r * 2.2} fill={s.color} opacity="0.2" />
                        <path
                          d={`M ${s.x} ${s.y - arm} L ${s.x + inner} ${s.y - inner} L ${s.x + arm} ${s.y} L ${s.x + inner} ${s.y + inner} L ${s.x} ${s.y + arm} L ${s.x - inner} ${s.y + inner} L ${s.x - arm} ${s.y} L ${s.x - inner} ${s.y - inner} Z`}
                          fill={s.color}
                        />
                      </g>
                    );
                  }

                  return <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill={s.color} opacity={s.opacity} />;
                })}
              </g>
            ))}
          </g>

          {/* Subtle Storybook Constellations (Little Dipper & Cassiopeia) */}
          {!isQuietWeather && !isLightSky && (
            <g stroke="#bae6fd" strokeWidth="1.15" strokeDasharray="3 5" fill="#e0f2fe" opacity="0.24">
              <polyline points="410,210 455,228 498,244 532,272 568,266 560,298 524,296 532,272" fill="none" />
              {[
                [410, 210], [455, 228], [498, 244], [532, 272], [568, 266], [560, 298], [524, 296],
              ].map(([cx, cy], i) => (
                <circle key={`dip-${i}`} cx={cx} cy={cy} r={i === 0 ? 2.6 : 1.9} stroke="none" />
              ))}

              <polyline points="1030,170 1068,214 1108,188 1146,232 1188,196" fill="none" />
              {[
                [1030, 170], [1068, 214], [1108, 188], [1146, 232], [1188, 196],
              ].map(([cx, cy], i) => (
                <circle key={`cas-${i}`} cx={cx} cy={cy} r="2.1" stroke="none" />
              ))}
            </g>
          )}

          {/* Tiny distant turquoise ice-moon (radial halo without SVG blur filter) */}
          {!isQuietWeather && !isLightSky && (
            <g transform="translate(1355, 610)" opacity="0.72">
              <circle cx="0" cy="0" r="18" fill="#38bdf8" opacity="0.14" />
              <circle cx="0" cy="0" r="9.5" fill="#67e8f9" />
              <path d="M -7 -3 A 9.5 9.5 0 0 0 7 6 A 9.5 9.5 0 0 1 -7 -3 Z" fill="#0284c7" opacity="0.42" />
              <circle cx="-3" cy="-3" r="2" fill="#ffffff" opacity="0.65" />
            </g>
          )}

          {/* Gentle Staggered Shooting Stars (paused on Low graphics & reduced motion) */}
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
    </div>
  );
});

export default SpaceBackdrop;
