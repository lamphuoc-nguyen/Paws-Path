import type { CSSProperties } from 'react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { MapVariant } from '../HUD/StyleSwitcher';
import { DRILL_POD_ASSETS } from '../geology/drillpod/drillPodAssets';
import './sceneTransitions.css';

const cssVars = (vars: Record<string, string>) => vars as CSSProperties;

// ─── 1. Drill-Pod Borehole Dive / Sky Ascent ──────────────────────────────────

export type DrillTransitionMode = 'idle' | 'dive' | 'ascend';

const ROCK_CHIPS = [
  { dx: '-86px', dy: '-42px', rot: '-140deg', w: 12, h: 10, color: '#d97706', delay: '0.14s' },
  { dx: '88px', dy: '-38px', rot: '130deg', w: 11, h: 11, color: '#f59e0b', delay: '0.16s' },
  { dx: '-112px', dy: '18px', rot: '-210deg', w: 14, h: 9, color: '#92400e', delay: '0.20s' },
  { dx: '115px', dy: '24px', rot: '195deg', w: 13, h: 10, color: '#78350f', delay: '0.22s' },
  { dx: '-72px', dy: '64px', rot: '-110deg', w: 9, h: 9, color: '#fde047', delay: '0.26s' },
  { dx: '76px', dy: '62px', rot: '125deg', w: 9, h: 9, color: '#fef08a', delay: '0.28s' },
  { dx: '-98px', dy: '-82px', rot: '-175deg', w: 10, h: 8, color: '#a16207', delay: '0.32s' },
  { dx: '96px', dy: '-78px', rot: '165deg', w: 10, h: 8, color: '#fde68a', delay: '0.34s' },
] as const;

/**
 * Vertical subterranean borehole transition between Globe and GeologicalStratification.
 * `dive`: Brass drill-pod bores straight DOWN while jagged soil/rock strata shutters lock and split open.
 * `ascend`: Luminous sky-blue shaft lifts the drill-pod straight UPWARD back to the surface.
 */
export function DrillDiveTransition({
  mode,
  provinceName,
  lowGraphics = false,
}: {
  mode: DrillTransitionMode;
  provinceName?: string;
  lowGraphics?: boolean;
}) {
  const { t } = useTranslation('mapui');
  if (mode === 'idle') return null;

  const isDive = mode === 'dive';
  const label = isDive
    ? provinceName
      ? t('transitions.drillDiveNamed', { name: provinceName })
      : t('transitions.drillDive')
    : t('transitions.drillAscend');

  return (
    <div className="tr-drill-root pft-essential">
      <p className="sr-only" role="status" aria-live="polite">
        {label}
      </p>

      <div aria-hidden="true" className="absolute inset-0">
        {/* Jagged split rock / sky shutters */}
        <div
          className={`tr-drill-half tr-drill-half-l ${
            isDive ? 'tr-drill-strata-dive' : 'tr-drill-strata-ascend'
          }`}
        />
        <div
          className={`tr-drill-half tr-drill-half-r ${
            isDive ? 'tr-drill-strata-dive' : 'tr-drill-strata-ascend'
          }`}
        />

        {/* Vertical luminous borehole / surface-lift beam */}
        <div
          className={`tr-drill-seam-glow ${isDive ? '' : 'tr-drill-seam-glow-ascend'}`}
        />

        {/* Flying soil crumbs & golden drill sparks (skipped on low graphics) */}
        {!lowGraphics &&
          ROCK_CHIPS.map((c, idx) => (
            <span
              key={idx}
              className="tr-rock-chip"
              style={{
                width: c.w,
                height: c.h,
                background: isDive ? c.color : idx % 2 === 0 ? '#bae6fd' : '#fef9c3',
                boxShadow: isDive ? '0 0 8px rgba(250,204,21,0.55)' : '0 0 10px rgba(186,230,253,0.75)',
                ...cssVars({
                  '--tr-dx': c.dx,
                  '--tr-dy': c.dy,
                  '--tr-rot': c.rot,
                  '--tr-delay': c.delay,
                }),
              }}
            />
          ))}

        {/* Custom Brass Drill-Pod plunging downward or ascending upward */}
        <div
          className={`tr-drill-pod-carrier ${
            isDive ? 'tr-drill-pod-carrier-dive' : 'tr-drill-pod-carrier-ascend'
          }`}
        >
          <img
            src={DRILL_POD_ASSETS.podSprite}
            alt=""
            draggable={false}
            className="tr-drill-pod-vibe"
          />
        </div>

        {/* Depth / Ascent status ribbon */}
        <div className="tr-drill-badge">
          <span
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              isDive
                ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24]'
                : 'bg-sky-300 shadow-[0_0_8px_#7dd3fc]'
            }`}
          />
          <span className="font-display tracking-wide">{label}</span>
        </div>
      </div>
    </div>
  );
}

// ─── 2. Brass Compass Rose Aperture (Globe → Return to Lobby) ─────────────────

/**
 * Radial Brass Mariner's Compass aperture when returning from the Globe back to the Lobby.
 * Closes inward with rotating golden azimuth rings, clicks at center, then opens back onto the Lobby.
 */
export function CompassIrisTransition({
  active,
  lowGraphics = false,
}: {
  active: boolean;
  lowGraphics?: boolean;
}) {
  const { t } = useTranslation('mapui');
  const uid = useId().replace(/:/g, '');
  if (!active) return null;

  const brassId = `tr-iris-b-${uid}`;

  return (
    <div className="tr-iris-root pft-essential">
      <p className="sr-only" role="status" aria-live="polite">
        {t('transitions.returnLobby')}
      </p>

      <div aria-hidden="true" className="absolute inset-0">
        <div className="tr-iris-veil" />

        <svg className="tr-iris-ring" viewBox="0 0 260 260" fill="none">
          <defs>
            <linearGradient id={brassId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#d99a2b" />
              <stop offset="100%" stopColor="#78460e" />
            </linearGradient>
          </defs>

          {/* Outer engraved brass bezel */}
          <circle cx="130" cy="130" r="118" stroke={`url(#${brassId})`} strokeWidth="8" fill="rgba(9, 20, 44, 0.72)" />
          <circle cx="130" cy="130" r="102" stroke="#f8e094" strokeWidth="1.8" strokeDasharray="6 6" opacity="0.82" />
          {!lowGraphics && (
            <circle cx="130" cy="130" r="76" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 7" opacity="0.55" />
          )}

          {/* 8-point brass compass star + oscillating crimson/sapphire needle */}
          <g className="tr-iris-needle-group">
            <path
              d="M130 22 L144 110 L238 130 L144 150 L130 238 L116 150 L22 130 L116 110 Z"
              fill={`url(#${brassId})`}
              stroke="#5c3308"
              strokeWidth="2"
            />
            <polygon points="130,36 141,130 130,118 119,130" fill="#dc2626" />
            <polygon points="130,224 141,130 130,142 119,130" fill="#1d4ed8" />
            <circle cx="130" cy="130" r="13" fill="#fffbeb" stroke="#78460e" strokeWidth="3" />
            <circle cx="130" cy="130" r="5" fill="#f59e0b" />
          </g>
        </svg>
      </div>
    </div>
  );
}

// ─── 3. Bespoke Mode Transitions (Learn, Memory Quiz, Memory Trip) ────────────

export type AtlasBookMode = 'learn' | 'review' | 'quiz';

const LEARN_SPARKLES = [
  { dx: '-130px', dy: '-75px', rot: '-65deg', color: '#fef08a', size: 14, delay: '0.08s' },
  { dx: '125px', dy: '-90px', rot: '80deg', color: '#7dd3fc', size: 12, delay: '0.12s' },
  { dx: '-150px', dy: '45px', rot: '-120deg', color: '#bae6fd', size: 11, delay: '0.15s' },
  { dx: '145px', dy: '55px', rot: '110deg', color: '#fde047', size: 15, delay: '0.10s' },
  { dx: '-40px', dy: '-125px', rot: '45deg', color: '#ffffff', size: 10, delay: '0.18s' },
  { dx: '55px', dy: '115px', rot: '-40deg', color: '#38bdf8', size: 12, delay: '0.14s' },
] as const;

const QUIZ_BURST_ITEMS = [
  { glyph: '?', dx: '-148px', dy: '-92px', rot: '-24deg', bg: '#f59e0b', fg: '#fffbeb', delay: '0.06s' },
  { glyph: '★', dx: '148px', dy: '-86px', rot: '22deg', bg: '#ec4899', fg: '#fff1f2', delay: '0.08s' },
  { glyph: '!', dx: '-162px', dy: '42px', rot: '-18deg', bg: '#0ea5e9', fg: '#f0f9ff', delay: '0.11s' },
  { glyph: '?', dx: '158px', dy: '48px', rot: '26deg', bg: '#10b981', fg: '#ecfdf5', delay: '0.09s' },
  { glyph: '★', dx: '-64px', dy: '-132px', rot: '-30deg', bg: '#a855f7', fg: '#faf5ff', delay: '0.13s' },
  { glyph: '!', dx: '72px', dy: '-128px', rot: '28deg', bg: '#ef4444', fg: '#fef2f2', delay: '0.07s' },
  { glyph: '★', dx: '-82px', dy: '112px', rot: '16deg', bg: '#eab308', fg: '#422006', delay: '0.12s' },
  { glyph: '?', dx: '86px', dy: '108px', rot: '-14deg', bg: '#f97316', fg: '#fff7ed', delay: '0.10s' },
] as const;

/**
 * Three distinct, playful transitions for the explorer activities:
 *  - `learn`:  Sky-portal star ring + soaring origami paper plane with sparkles
 *  - `quiz`:   Game-show spotlights + bouncing golden Quiz Medallion & `? / ★ / !` burst
 *  - `review`: Fanning illustrated Polaroid travel snapshots + emerald Airmail stamp
 */
export function AtlasBookUnfoldTransition({
  mode,
  runId,
  lowGraphics = false,
}: {
  mode: AtlasBookMode | null;
  runId: number;
  lowGraphics?: boolean;
}) {
  const { t } = useTranslation('mapui');
  if (!mode || runId === 0) return null;

  const badge =
    mode === 'learn'
      ? t('transitions.openLearn')
      : mode === 'review'
        ? t('transitions.openReview')
        : t('transitions.openQuiz');

  return (
    <div key={runId} className="tr-mode-root pft-essential">
      <p className="sr-only" role="status" aria-live="polite">
        {badge}
      </p>

      <div aria-hidden="true" className="absolute inset-0">
        {mode === 'learn' && (
          <>
            <div className="tr-learn-aura" />

            {/* Expanding celestial orbit ring */}
            <svg className="tr-learn-orbit" viewBox="0 0 240 240" fill="none">
              <circle cx="120" cy="120" r="96" stroke="#38bdf8" strokeWidth="3" strokeDasharray="10 8" opacity="0.85" />
              <circle cx="120" cy="120" r="72" stroke="#fef08a" strokeWidth="2" strokeDasharray="4 10" opacity="0.8" />
              <circle cx="120" cy="24" r="6" fill="#fef08a" />
              <circle cx="216" cy="120" r="5" fill="#7dd3fc" />
              <circle cx="120" cy="216" r="6" fill="#fde047" />
              <circle cx="24" cy="120" r="5" fill="#bae6fd" />
            </svg>

            {/* Soaring origami paper plane + golden flight arc */}
            <div className="tr-learn-plane">
              <svg width="112" height="112" viewBox="0 0 112 112" fill="none">
                <path
                  d="M14 58 L98 20 L66 94 L50 64 Z"
                  fill="#fffbeb"
                  stroke="#0284c7"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
                <path d="M98 20 L50 64 L48 82 L60 70" fill="#bae6fd" stroke="#0284c7" strokeWidth="3" strokeLinejoin="round" />
                <path d="M14 58 L98 20 L50 64" fill="#fef3c7" opacity="0.65" />
              </svg>
            </div>

            {/* Scattering 4-point sparkles */}
            {!lowGraphics &&
              LEARN_SPARKLES.map((s, idx) => (
                <svg
                  key={idx}
                  className="tr-mode-spark"
                  width={s.size}
                  height={s.size}
                  viewBox="0 0 20 20"
                  style={cssVars({
                    '--tr-dx': s.dx,
                    '--tr-dy': s.dy,
                    '--tr-rot': s.rot,
                    '--tr-delay': s.delay,
                  })}
                >
                  <path d="M10 0 L12.6 7.4 L20 10 L12.6 12.6 L10 20 L7.4 12.6 L0 10 L7.4 7.4 Z" fill={s.color} />
                </svg>
              ))}

            <div className="tr-mode-pill tr-mode-pill-learn">
              <span className="font-display text-base font-extrabold tracking-wide leading-normal sm:text-lg">
                {badge}
              </span>
            </div>
          </>
        )}

        {mode === 'quiz' && (
          <>
            <div className="tr-quiz-aura" />

            {/* Crossed game-show stage spotlight cones */}
            {!lowGraphics && (
              <>
                <div className="tr-quiz-beam tr-quiz-beam-l" />
                <div className="tr-quiz-beam tr-quiz-beam-r" />
              </>
            )}

            {/* Expanding sunburst shockwave ring */}
            <div className="tr-quiz-ring" />

            {/* Bouncing golden Quiz Medallion */}
            <div className="tr-quiz-medallion">
              <svg width="118" height="118" viewBox="0 0 118 118" fill="none">
                <circle cx="59" cy="59" r="52" fill="#f59e0b" stroke="#fffbeb" strokeWidth="5" />
                <circle cx="59" cy="59" r="42" fill="#fef08a" stroke="#d97706" strokeWidth="2.5" strokeDasharray="6 5" />
                <text
                  x="59"
                  y="74"
                  textAnchor="middle"
                  fill="#92400e"
                  fontSize="52"
                  fontWeight="900"
                  fontFamily="'Baloo 2', 'Nunito', sans-serif"
                >
                  ?
                </text>
              </svg>
            </div>

            {/* Popping ? / ★ / ! confetti badges */}
            {!lowGraphics &&
              QUIZ_BURST_ITEMS.map((item, idx) => (
                <span
                  key={idx}
                  className="tr-quiz-glyph"
                  style={{
                    background: item.bg,
                    color: item.fg,
                    ...cssVars({
                      '--tr-dx': item.dx,
                      '--tr-dy': item.dy,
                      '--tr-rot': item.rot,
                      '--tr-delay': item.delay,
                    }),
                  }}
                >
                  {item.glyph}
                </span>
              ))}

            <div className="tr-mode-pill tr-mode-pill-quiz">
              <span className="font-display text-base font-extrabold tracking-wide leading-normal sm:text-lg">
                {badge}
              </span>
            </div>
          </>
        )}

        {mode === 'review' && (
          <>
            <div className="tr-trip-aura" />

            {/* 3 fanned illustrated Polaroid travel snapshots */}
            <div className="tr-trip-fan">
              {/* Left snapshot: Sunny Ocean & Sail */}
              <div className="tr-trip-card tr-trip-card-l">
                <svg viewBox="0 0 100 84" className="h-full w-full rounded-sm">
                  <rect width="100" height="84" fill="#38bdf8" />
                  <circle cx="76" cy="22" r="11" fill="#fde047" />
                  <path d="M0 54 Q25 46 50 54 T100 54 V84 H0 Z" fill="#0284c7" />
                  <path d="M36 52 L48 24 L52 52 Z" fill="#fffbeb" />
                  <path d="M30 52 H58 L52 60 H36 Z" fill="#f97316" />
                </svg>
              </div>

              {/* Right snapshot: Balloon over Hills */}
              <div className="tr-trip-card tr-trip-card-r">
                <svg viewBox="0 0 100 84" className="h-full w-full rounded-sm">
                  <rect width="100" height="84" fill="#bae6fd" />
                  <path d="M0 62 Q35 40 70 60 T100 56 V84 H0 Z" fill="#10b981" />
                  <circle cx="52" cy="30" r="15" fill="#f43f5e" />
                  <path d="M52 15 A15 15 0 0 1 52 45" fill="#fbbf24" />
                  <rect x="48" y="48" width="8" height="6" rx="1.5" fill="#92400e" />
                </svg>
              </div>

              {/* Center hero snapshot: Sunrise Peaks */}
              <div className="tr-trip-card tr-trip-card-c">
                <svg viewBox="0 0 100 84" className="h-full w-full rounded-sm">
                  <rect width="100" height="84" fill="#fde68a" />
                  <circle cx="50" cy="34" r="14" fill="#fb923c" />
                  <polygon points="4,84 36,30 68,84" fill="#059669" />
                  <polygon points="44,84 74,36 102,84" fill="#047857" />
                  <polygon points="36,30 28,44 44,44" fill="#ffffff" />
                </svg>
              </div>

              {/* Emerald Airmail Wax Stamp slamming onto the fan */}
              <div className="tr-trip-stamp">
                <svg width="70" height="70" viewBox="0 0 70 70" fill="none">
                  <circle cx="35" cy="35" r="30" fill="#059669" stroke="#fef08a" strokeWidth="3.5" strokeDasharray="5 3" />
                  <circle cx="35" cy="35" r="22" stroke="#ecfdf5" strokeWidth="1.8" />
                  <path d="M35 18 L39 31 L52 35 L39 39 L35 52 L31 39 L18 35 L31 31 Z" fill="#fef08a" />
                </svg>
              </div>
            </div>

            <div className="tr-mode-pill tr-mode-pill-trip">
              <span className="font-display text-base font-extrabold tracking-wide leading-normal sm:text-lg">
                {badge}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── 4. Cartographer's Prism Lens Shutter (Map Style Switching) ───────────────

const LENS_PALETTE: Record<MapVariant, { tint: string; edge: string; ring: string }> = {
  satellite: {
    tint: 'rgba(16, 185, 129, 0.34)',
    edge: 'rgba(6, 78, 59, 0.16)',
    ring: 'rgba(110, 231, 183, 0.85)',
  },
  streets: {
    tint: 'rgba(245, 158, 11, 0.32)',
    edge: 'rgba(120, 53, 15, 0.14)',
    ring: 'rgba(254, 240, 138, 0.88)',
  },
  cartoon: {
    tint: 'rgba(56, 189, 248, 0.36)',
    edge: 'rgba(2, 132, 199, 0.16)',
    ring: 'rgba(186, 230, 253, 0.9)',
  },
  pixel: {
    tint: 'rgba(168, 85, 247, 0.34)',
    edge: 'rgba(88, 28, 135, 0.16)',
    ring: 'rgba(216, 180, 254, 0.9)',
  },
  dark: {
    tint: 'rgba(59, 130, 246, 0.34)',
    edge: 'rgba(15, 23, 42, 0.24)',
    ring: 'rgba(147, 197, 253, 0.85)',
  },
};

/**
 * Rapid concentric Cartographer's Prism Lens ripple emitted from the top StyleSwitcher
 * whenever the player switches map styles, smoothing over basemap tile reloads.
 */
export function LensShutterTransition({
  variant,
  runId,
  lowGraphics = false,
}: {
  variant: MapVariant | null;
  runId: number;
  lowGraphics?: boolean;
}) {
  if (!variant || runId === 0) return null;
  const palette = LENS_PALETTE[variant];

  return (
    <div
      key={runId}
      aria-hidden="true"
      className="tr-lens-root pft-essential"
      style={cssVars({
        '--tr-lens-tint': palette.tint,
        '--tr-lens-edge': palette.edge,
        '--tr-lens-ring': palette.ring,
      })}
    >
      <div className="tr-lens-wash" />
      {!lowGraphics && <div className="tr-lens-brass-ring" />}
    </div>
  );
}

// ─── 7. Rotating Brass Astrolabe Route Loader (App.tsx <Suspense>) ────────────

/**
 * Themed midnight-navy & rotating brass astrolabe loading screen shown while lazy route
 * bundles (such as `/map` or teacher/parent dashboards) load.
 */
export function AppRouteLoader() {
  const { t } = useTranslation();
  const uid = useId().replace(/:/g, '');
  const ringGrad = `tr-astro-g-${uid}`;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pft-essential fixed inset-0 z-[140] flex flex-col items-center justify-center gap-4 bg-ink px-4 text-amber-100"
    >
      <svg width="92" height="92" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={ringGrad} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#d99a2b" />
            <stop offset="100%" stopColor="#78460e" />
          </linearGradient>
        </defs>
        <g className="tr-astro-ring-outer">
          <circle cx="50" cy="50" r="42" stroke={`url(#${ringGrad})`} strokeWidth="4" strokeDasharray="18 8" />
          <circle cx="50" cy="8" r="4" fill="#fef08a" />
        </g>
        <g className="tr-astro-ring-inner">
          <circle cx="50" cy="50" r="28" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="10 6" />
          <circle cx="78" cy="50" r="3" fill="#bae6fd" />
        </g>
        <g className="tr-astro-star">
          <path d="M50 32 L54 46 L68 50 L54 54 L50 68 L46 54 L32 50 L46 46 Z" fill="#fef08a" />
        </g>
      </svg>
      <p className="font-display text-base font-extrabold tracking-wide text-amber-100">
        {t('loading', { defaultValue: 'Loading…' })}
      </p>
    </div>
  );
}
