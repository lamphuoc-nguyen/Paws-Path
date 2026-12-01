/**
 * Handcrafted SVG instruments, borehole gauge, sonar wave effects, organic grass-to-soil
 * transition rim, and Mantle Observation Hatch for the Brass Subterranean Drill-Pod Explorer.
 */
import { useId, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { playUiSound } from '../../../utils/uiSound';
import { DRILL_POD_ASSETS } from './drillPodAssets';
import type { LayerKey } from '../crossSectionData';

function useSvgId(): string {
  return 'dp' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

/** Riveted midnight-navy & brushed-brass cockpit console backdrop for the top sticky HUD bar. */
export function CockpitBarBackdrop() {
  const id = useSvgId();
  return (
    <svg
      className="dp-bar-bg"
      viewBox="0 0 1200 64"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}hull`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#162952" />
          <stop offset="55%" stopColor="#0d1a38" />
          <stop offset="100%" stopColor="#081126" />
        </linearGradient>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8d5814" />
          <stop offset="22%" stopColor="#f8df8e" />
          <stop offset="50%" stopColor="#d4962b" />
          <stop offset="78%" stopColor="#f8df8e" />
          <stop offset="100%" stopColor="#8d5814" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1200" height="62" fill={`url(#${id}hull)`} />
      {/* Subtle cockpit horizontal telemetry hairlines */}
      <line x1="0" y1="9" x2="1200" y2="9" stroke="#f5cb69" strokeOpacity="0.14" strokeWidth="1" />
      <line x1="0" y1="53" x2="1200" y2="53" stroke="#38bdf8" strokeOpacity="0.16" strokeWidth="1" />
      {/* Slow metallic sheen sweep */}
      <rect className="dp-bar-shine" x="-120" y="0" width="76" height="62" fill="#fff7d6" opacity="0.06" />
      {/* Bottom brushed-brass bevel rail */}
      <rect x="0" y="60" width="1200" height="4" fill={`url(#${id}brass)`} />
    </svg>
  );
}

/** Custom SVG spinning brass radar dish icon for the Sonar Ping button. */
export function SonarDishIcon({ scanning = false }: { scanning?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 ${scanning ? 'dp-radar-spin' : ''}`}
    >
      <circle cx="12" cy="12" r="9.5" fill="none" stroke="#451a03" strokeWidth="1.6" opacity="0.55" />
      <circle cx="12" cy="12" r="5.5" fill="none" stroke="#451a03" strokeWidth="1.4" opacity="0.7" />
      <path d="M12 12 L19.5 6.5" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M12 12 L19.5 6.5 A9.5 9.5 0 0 1 21.5 12 Z" fill="#fef08a" opacity="0.55" />
      <circle cx="12" cy="12" r="2.2" fill="#451a03" />
    </svg>
  );
}

/** Custom SVG brass explorer headlamp icon for the underground spotlight toggle. */
export function HeadlampIcon({ on }: { on: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <circle
        cx="10"
        cy="12"
        r="5.5"
        fill={on ? '#fde047' : '#334155'}
        stroke={on ? '#fef9c3' : '#94a3b8'}
        strokeWidth="1.8"
      />
      <circle cx="8.8" cy="10.6" r="1.6" fill="#ffffff" opacity={on ? 0.85 : 0.35} />
      {on && (
        <g stroke="#fde047" strokeWidth="1.8" strokeLinecap="round">
          <line x1="17.5" y1="12" x2="21.5" y2="12" />
          <line x1="16.5" y1="8.2" x2="20" y2="6.2" />
          <line x1="16.5" y1="15.8" x2="20" y2="17.8" />
        </g>
      )}
    </svg>
  );
}

/** Organic tufted-grass & pebble rim softening the straight seam between surface grass and topsoil. */
export function GrassToSoilTransition() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none relative z-[9] -mt-3 block h-4 w-full sm:-mt-4 sm:h-5"
      viewBox="0 0 960 22"
      preserveAspectRatio="none"
    >
      <path
        d="M0 12 Q24 2 48 12 T96 10 T144 13 T192 9 T240 12 T288 10 T336 13 T384 9 T432 12 T480 10 T528 13 T576 9 T624 12 T672 10 T720 13 T768 9 T816 12 T864 10 T912 13 T960 10 V22 H0 Z"
        fill="#3b1d0d"
        opacity="0.55"
      />
      <path
        d="M0 10 Q28 1 56 10 T112 9 T168 11 T224 8 T280 10 T336 9 T392 11 T448 8 T504 10 T560 9 T616 11 T672 8 T728 10 T784 9 T840 11 T896 8 T960 10"
        fill="none"
        stroke="#2f6c25"
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity="0.82"
      />
      <g fill="#d6b88d" opacity="0.55">
        <ellipse cx="92" cy="17" rx="5" ry="2.2" />
        <ellipse cx="268" cy="16" rx="6" ry="2.4" />
        <ellipse cx="472" cy="18" rx="4.5" ry="2" />
        <ellipse cx="695" cy="16" rx="5.5" ry="2.2" />
        <ellipse cx="854" cy="17" rx="4.8" ry="2" />
      </g>
    </svg>
  );
}

/**
 * Full-width golden Sonar Ping shockwaves & horizontal scanning beam.
 * Re-mounts on every `pingId` increment so each tap fires a fresh crisp animation!
 */
export function SonarPulseOverlay({ pingId }: { pingId: number }) {
  if (pingId === 0) return null;
  return (
    <div key={pingId} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[26] overflow-hidden">
      <div className="dp-sonar-ring dp-sonar-ring-1" />
      <div className="dp-sonar-ring dp-sonar-ring-2" />
      <div className="dp-sonar-sweep" />
    </div>
  );
}

export interface ShaftTick {
  key: LayerKey;
  topPct: number;
  label: string;
}

/**
 * Calibrated Brass Borehole Depth Shaft running along the right edge of the soil stack.
 * Our custom AI-illustrated Brass Drill-Pod rides smoothly down the shaft as the player scrolls!
 */
export function DrillPodShaftGauge({
  scrollProgress,
  isDrilling,
  ticks,
  rulerLabel,
  onJumpToLayer,
}: {
  scrollProgress: number;
  isDrilling: boolean;
  ticks: readonly ShaftTick[];
  rulerLabel: string;
  onJumpToLayer?: (key: LayerKey) => void;
}) {
  const clamped = Math.max(0, Math.min(1, scrollProgress));
  const podTopPct = 3 + clamped * 94;

  return (
    <div
      className="pointer-events-none absolute bottom-4 right-2 top-2 z-[18] w-16 pb-7 sm:right-4 sm:w-20"
      aria-hidden="true"
    >
      <div className="relative h-full w-full">
        {/* Calibrated brass & sapphire borehole rail */}
        <div className="dp-shaft-rail">
          <div
            className="dp-shaft-fill"
            style={{ height: `${podTopPct}%` }}
          />
        </div>

        {/* Clickable depth tick marks */}
        {ticks.map((tick) => (
          <button
            key={tick.key}
            type="button"
            tabIndex={-1}
            onClick={() => onJumpToLayer?.(tick.key)}
            className="pointer-events-auto absolute right-[14px] flex -translate-y-1/2 cursor-pointer items-center gap-1 group"
            style={{ top: `${tick.topPct}%` }}
          >
            <span className="rounded-md border border-amber-300/45 bg-[#09142b]/88 px-1.5 py-0.5 font-mono text-xs font-black tabular-nums text-amber-100 shadow transition-colors group-hover:border-amber-200 group-hover:bg-[#162952]">
              {tick.label}
            </span>
            <span className="block h-[2px] w-2.5 rounded-full bg-amber-300/90" />
          </button>
        ))}

        {/* Custom AI-illustrated Brass Drill-Pod riding dead-center along the borehole rail */}
        <div
          className={`dp-pod-rider ${isDrilling ? 'dp-pod-drilling' : ''}`}
          style={{ top: `${podTopPct}%` }}
        >
          <div className="dp-pod-body relative">
            <img
              src={DRILL_POD_ASSETS.podSprite}
              alt=""
              draggable={false}
              className="h-11 w-11 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.7)] sm:h-14 sm:w-14"
            />
            <span className="dp-drill-spark" />
          </div>
        </div>
      </div>

      <span className="absolute bottom-0 right-0 rounded bg-[#09142b]/85 px-1.5 py-0.5 text-xs font-black uppercase tracking-wide text-amber-200/90">
        {rulerLabel}
      </span>
    </div>
  );
}

/**
 * Upgraded "Deeper still…" bedrock portal framing our custom Earth's Molten Mantle & Core
 * illustration inside a bolted brass subterranean observation hatch with rising golden embers.
 */
export function MantlePortalCard({
  title,
  body,
  ctaLabel,
  onLearnLayers,
}: {
  title: string;
  body: string;
  ctaLabel: string;
  onLearnLayers?: () => void;
}) {
  return (
    <div className="dp-mantle-portal mx-auto max-w-2xl">
      {/* Custom AI-generated Earth's Mantle & Core artwork */}
      <img
        src={DRILL_POD_ASSETS.mantlePortal}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="dp-mantle-img"
      />
      <div aria-hidden="true" className="dp-mantle-scrim" />

      {/* Rising glowing magma ember motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {[12, 26, 41, 58, 73, 86].map((left, i) => (
          <span
            key={left}
            className="dp-ember"
            style={{
              left: `${left}%`,
              animationDelay: `${i * 0.65}s`,
              animationDuration: `${2.8 + (i % 3) * 0.7}s`,
            }}
          />
        ))}
      </div>

      {/* Bolted brass corner rivets */}
      <span aria-hidden="true" className="dp-rivet left-3 top-3" />
      <span aria-hidden="true" className="dp-rivet right-3 top-3" />
      <span aria-hidden="true" className="dp-rivet bottom-3 left-3" />
      <span aria-hidden="true" className="dp-rivet bottom-3 right-3" />

      <div className="relative z-[2] flex flex-col items-center gap-2 px-5 py-6 text-center sm:px-8 sm:py-7">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-[#0b1630]/80 px-3 py-0.5 text-xs font-black uppercase tracking-wider text-amber-200">
          <img src={DRILL_POD_ASSETS.podSprite} alt="" aria-hidden="true" className="h-4 w-4 object-contain" />
          <span>{title}</span>
        </span>
        <p className="max-w-lg text-sm font-semibold leading-relaxed text-amber-50/95 [text-shadow:0_1px_4px_rgba(0,0,0,0.85)]">
          {body}
        </p>
        {onLearnLayers && (
          <button type="button" onClick={onLearnLayers} className="dp-portal-cta mt-1">
            <span>{ctaLabel}</span>
            <span aria-hidden="true">→</span>
          </button>
        )}
      </div>
    </div>
  );
}

const CORE_LAYERS = [
  { key: 'crust', orb: 'radial-gradient(circle at 35% 30%, #7dd3fc, #0284c7 65%, #1e3a5f)', ring: '#38bdf8' },
  { key: 'mantle', orb: 'radial-gradient(circle at 35% 30%, #fde047, #ea580c 62%, #7c2d12)', ring: '#fb923c' },
  { key: 'outerCore', orb: 'radial-gradient(circle at 35% 30%, #fef08a, #f59e0b 60%, #b45309)', ring: '#facc15' },
  { key: 'innerCore', orb: 'radial-gradient(circle at 35% 30%, #ffffff, #fef08a 52%, #f59e0b)', ring: '#fef08a' },
] as const;

type CoreKey = (typeof CORE_LAYERS)[number]['key'];

/**
 * Full-bleed Subterranean Basalt & Glowing Crystal Cavern chamber below bedrock.
 * Replaces empty dark void with our custom AI-generated cavern panorama, twinkling crystal glints,
 * the Mantle Observation Hatch, an interactive 4-stage Earth-Core depth explorer, and a quick
 * brass "Ascend to surface" return lever.
 */
export function DeepCavernChamber({
  title,
  body,
  ctaLabel,
  onLearnLayers,
  onAscendToSurface,
}: {
  title: string;
  body: string;
  ctaLabel: string;
  onLearnLayers?: () => void;
  onAscendToSurface: () => void;
}) {
  const { t } = useTranslation('geology');
  const [activeCore, setActiveCore] = useState<CoreKey>('mantle');

  return (
    <section className="dp-cavern-chamber">
      {/* Full-bleed custom AI subterranean basalt & crystal cavern artwork */}
      <img
        src={DRILL_POD_ASSETS.deepCavern}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="dp-cavern-bg-img"
      />
      {/* Seamless top blend from bedrock into the cavern + subtle ambient depth veil */}
      <div aria-hidden="true" className="dp-cavern-blend" />

      {/* Subtle twinkling crystal glints along the left/right cavern rock pillars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          { left: '8%', top: '34%', color: '#67e8f9', delay: '0s' },
          { left: '16%', top: '66%', color: '#d8b4fe', delay: '0.9s' },
          { left: '11%', top: '82%', color: '#fde047', delay: '1.6s' },
          { left: '87%', top: '28%', color: '#c084fc', delay: '0.4s' },
          { left: '82%', top: '58%', color: '#5eead4', delay: '1.3s' },
          { left: '91%', top: '79%', color: '#fde047', delay: '2.1s' },
        ].map((g, i) => (
          <span
            key={i}
            className="dp-crystal-glint"
            style={{ left: g.left, top: g.top, color: g.color, animationDelay: g.delay }}
          >
            ✦
          </span>
        ))}
      </div>

      {/* Main Centered Cavern Content */}
      <div className="relative z-[2] mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 pb-12 pt-8 sm:px-6 sm:pb-14 sm:pt-10">
        <MantlePortalCard
          title={title}
          body={body}
          ctaLabel={ctaLabel}
          onLearnLayers={onLearnLayers}
        />

        {/* Interactive 4-stage Earth-Core Depth Journey Strip */}
        <div className="dp-core-deck w-full max-w-2xl">
          <div className="mb-3 flex items-center justify-center gap-2">
            <span aria-hidden="true" className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-amber-300/45" />
            <p className="font-display text-xs font-black uppercase tracking-wider text-amber-200">
              {t('drillPod.coreStripTitle')}
            </p>
            <span aria-hidden="true" className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-amber-300/45" />
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {CORE_LAYERS.map((layer) => {
              const selected = activeCore === layer.key;
              return (
                <button
                  key={layer.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    playUiSound('click');
                    setActiveCore(layer.key);
                  }}
                  className={`dp-core-node ${selected ? 'dp-core-node-active' : ''}`}
                >
                  <span
                    aria-hidden="true"
                    className="h-7 w-7 shrink-0 rounded-full border-2 shadow-md"
                    style={{
                      background: layer.orb,
                      borderColor: selected ? '#fef08a' : 'rgba(248,224,148,0.45)',
                      boxShadow: selected ? `0 0 12px ${layer.ring}` : undefined,
                    }}
                  />
                  <span className="font-display text-xs font-extrabold leading-snug text-amber-50">
                    {t(`drillPod.coreLayers.${layer.key}.name`)}
                  </span>
                  <span className="font-mono text-xs font-bold leading-tight text-sky-200/90">
                    {t(`drillPod.coreLayers.${layer.key}.depth`)}
                  </span>
                  <span className="font-mono text-xs font-bold leading-tight text-amber-300/90">
                    {t(`drillPod.coreLayers.${layer.key}.temp`)}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="dp-core-fact mt-3 text-center text-sm font-semibold leading-relaxed text-amber-50/95">
            {t(`drillPod.coreLayers.${activeCore}.fact`)}
          </p>
        </div>

        {/* Tactile Brass Return-to-Surface Lever */}
        <button
          type="button"
          onClick={() => {
            playUiSound('click');
            onAscendToSurface();
          }}
          className="dp-ascend-btn"
        >
          <ArrowUp className="h-4 w-4 shrink-0" strokeWidth={2.8} aria-hidden="true" />
          <span>{t('drillPod.ascendBtn')}</span>
        </button>
      </div>
    </section>
  );
}
