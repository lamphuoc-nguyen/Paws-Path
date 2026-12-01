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

// ─── 3. 3D Hardcover Explorer Atlas Unfold (Learn, Memory Trip, Memory Quiz) ──

export type AtlasBookMode = 'learn' | 'review' | 'quiz';

/**
 * 3D book-page unfold sweeping open from the center spine whenever the player opens
 * Learn, Memory Trip, or Memory Quiz.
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

  const accent =
    mode === 'learn' ? '#0284c7' : mode === 'review' ? '#059669' : '#d97706';

  return (
    <div key={runId} className="tr-atlas-root pft-essential">
      <p className="sr-only" role="status" aria-live="polite">
        {badge}
      </p>

      <div aria-hidden="true" className="absolute inset-0">
        {!lowGraphics && <div className="tr-atlas-dim" />}

        {/* Left hardcover parchment page */}
        <div className="tr-atlas-leaf tr-atlas-leaf-l">
          <div className="flex flex-col items-end gap-2 text-right">
            <span
              className="rounded-full border-2 px-3 py-1 font-display text-xs font-black uppercase tracking-wider text-white shadow"
              style={{ background: accent, borderColor: '#fef08a' }}
            >
              Paws &amp; Path
            </span>
            <p className="max-w-[220px] font-display text-xl font-extrabold leading-tight text-[#4a2811] sm:text-2xl">
              {badge}
            </p>
          </div>
        </div>

        {/* Right hardcover parchment page */}
        <div className="tr-atlas-leaf tr-atlas-leaf-r">
          <svg width="88" height="88" viewBox="0 0 88 88" fill="none" opacity="0.72">
            <circle cx="44" cy="44" r="38" stroke="#8b5a2b" strokeWidth="2.5" strokeDasharray="5 5" />
            <circle cx="44" cy="44" r="26" stroke={accent} strokeWidth="2" opacity="0.65" />
            <path d="M44 10 L50 38 L78 44 L50 50 L44 78 L38 50 L10 44 L38 38 Z" fill="#c99335" opacity="0.78" />
          </svg>
        </div>

        <div className="tr-atlas-spine" />
        <div className="tr-atlas-ribbon" />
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
