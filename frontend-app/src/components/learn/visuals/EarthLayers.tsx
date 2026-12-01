import { useEffect, useId, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { playSfx, playUiSound } from '../../../utils/uiSound';
import SvgTextures from './SvgTextures';
import { motionCss } from './motion';

/**
 * Outer radius of each layer on a 96-unit Earth inside a 240×240 observatory viewport.
 * Mantle and cores are to scale; crust is drawn thicker so children can see and tap it.
 */
const LAYERS = [
  {
    id: 'crust',
    r: 96,
    drillY: 26,
    fill: '#8b5a2b',
    badgeBg: '#5c3406',
    tex: 'url(#tex-crust)',
    heatPct: 22,
    heatColor: 'linear-gradient(90deg, #f59e0b 0%, #ea580c 100%)',
    kmMark: '0 – 70 km',
  },
  {
    id: 'mantle',
    r: 88,
    drillY: 50,
    fill: '#d9542b',
    badgeBg: '#9a3412',
    tex: 'url(#tex-mantle)',
    heatPct: 54,
    heatColor: 'linear-gradient(90deg, #f97316 0%, #dc2626 100%)',
    kmMark: '70 – 2,900 km',
  },
  {
    id: 'outer',
    r: 52,
    drillY: 84,
    fill: '#f59e0b',
    badgeBg: '#b45309',
    tex: 'url(#tex-lava)',
    heatPct: 82,
    heatColor: 'linear-gradient(90deg, #fb923c 0%, #facc15 100%)',
    kmMark: '2,900 – 5,150 km',
  },
  {
    id: 'inner',
    r: 22,
    drillY: 112,
    fill: '#fde68a',
    badgeBg: '#a16207',
    tex: 'url(#el-core)',
    heatPct: 100,
    heatColor: 'linear-gradient(90deg, #facc15 0%, #fef08a 55%, #ffffff 100%)',
    kmMark: '5,150 – 6,371 km',
  },
] as const;

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .ed-orbit-cw { animation: ed-spin 34s linear infinite; transform-box: view-box; transform-origin: 120px 120px; }
  .ed-convect { animation: ed-spin 22s linear infinite; transform-box: view-box; transform-origin: 120px 120px; }
  .ed-dynamo { animation: ed-spin-rev 14s linear infinite; transform-box: view-box; transform-origin: 120px 120px; }
  .ed-core-glow { animation: ed-glow 1.9s ease-in-out infinite alternate; transform-box: view-box; transform-origin: 120px 120px; }
  .ed-drill-vib { animation: ed-vib 0.22s ease-in-out infinite alternate; }
  .ed-spark { animation: ed-spark 0.85s ease-out infinite; }
  .ed-xray-wave { animation: ed-dash 2.2s linear infinite; }
  .ed-twinkle { animation: ed-twinkle 2.8s ease-in-out infinite alternate; }
  .ed-card-pop { animation: ed-pop 0.26s cubic-bezier(0.22, 1.2, 0.36, 1) both; }
}
@keyframes ed-spin { to { transform: rotate(360deg); } }
@keyframes ed-spin-rev { to { transform: rotate(-360deg); } }
@keyframes ed-glow { from { opacity: 0.55; transform: scale(0.95); } to { opacity: 1; transform: scale(1.1); } }
@keyframes ed-vib { from { transform: translate(-0.7px, -0.8px); } to { transform: translate(0.7px, 0.8px); } }
@keyframes ed-spark { 0% { transform: translate(0, 0) scale(1); opacity: 1; } 100% { transform: translate(var(--sx), -14px) scale(0.2); opacity: 0; } }
@keyframes ed-dash { to { stroke-dashoffset: -28; } }
@keyframes ed-twinkle { from { opacity: 0.25; } to { opacity: 0.95; } }
@keyframes ed-pop { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
`;

/** Custom mini telemetry SVG icon for Depth / Temperature / State / Composition. */
function TelemetryIcon({ kind }: { kind: 'depth' | 'temp' | 'state' | 'madeOf' }) {
  return (
    <svg width="15" height="15" viewBox="0 0 18 18" className="shrink-0" aria-hidden="true">
      {kind === 'depth' && (
        <g fill="none" stroke="#92400e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <line x1="9" y1="2.5" x2="9" y2="15.5" />
          <polyline points="5.5,11.5 9,15.5 12.5,11.5" />
          <line x1="4" y1="3" x2="14" y2="3" />
        </g>
      )}
      {kind === 'temp' && (
        <g fill="none" stroke="#dc2626" strokeWidth="1.7" strokeLinecap="round">
          <path d="M9 2.5 v8.5" />
          <circle cx="9" cy="13" r="3" fill="#f97316" />
          <line x1="12.5" y1="5" x2="14.5" y2="5" stroke="#92400e" />
          <line x1="12.5" y1="8" x2="14.5" y2="8" stroke="#92400e" />
        </g>
      )}
      {kind === 'state' && (
        <g fill="#0284c7" stroke="#0c4a6e" strokeWidth="1.3">
          <polygon points="9,2.5 15,6 15,12 9,15.5 3,12 3,6" fill="#38bdf8" />
          <polyline points="3,6 9,9.5 15,6" fill="none" />
          <line x1="9" y1="9.5" x2="9" y2="15.5" />
        </g>
      )}
      {kind === 'madeOf' && (
        <g stroke="#6b21a8" strokeWidth="1.4" strokeLinejoin="round">
          <polygon points="9,2 13,6.5 11.5,15 6.5,15 5,6.5" fill="#c084fc" />
          <polygon points="9,2 13,6.5 9,9 5,6.5" fill="#f3e8ff" />
        </g>
      )}
    </svg>
  );
}

/**
 * Clockwork Earth-Drill Subterranean Expedition (`EarthLayers.tsx`):
 *   - Deep-space brass observatory viewport with animated Earth layers, rotating mantle convection,
 *     swirling liquid-iron outer core dynamo, and blazing pulsing inner core
 *   - Animated miniature brass drill pod descending down a glowing borehole right into the chosen layer
 *   - 1-click Auto-Drill expedition dive + Lithosphere/Asthenosphere X-Ray Scanner
 *   - Live brass cockpit telemetry card with animated magma thermometer bar
 */
export default function EarthLayers() {
  const { t } = useTranslation('learn');
  const uid = 'ed' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [depth, setDepth] = useState(0);
  const [litho, setLitho] = useState(false);
  const [autoDrilling, setAutoDrilling] = useState(false);

  const layer = LAYERS[depth];
  const name = (id: string) => t(`visuals.layers.items.${id}.name`);

  // Auto-drill expedition steps cleanly from Crust → Mantle → Outer Core → Inner Core.
  useEffect(() => {
    if (!autoDrilling) return;
    const timer = window.setTimeout(() => {
      setDepth((prev) => {
        if (prev >= LAYERS.length - 1) {
          setAutoDrilling(false);
          playSfx('correct', 0.4);
          return prev;
        }
        playSfx('swipe', 0.25);
        return prev + 1;
      });
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [autoDrilling, depth]);

  const selectLayer = (idx: number) => {
    setAutoDrilling(false);
    if (idx !== depth) playSfx('swipe', 0.28);
    setDepth(idx);
  };

  const toggleAutoDrill = () => {
    playUiSound('click');
    if (autoDrilling) {
      setAutoDrilling(false);
      return;
    }
    if (depth >= LAYERS.length - 1) setDepth(0);
    setAutoDrilling(true);
  };

  const row = (key: 'depth' | 'temp' | 'state' | 'madeOf') => (
    <div className="flex flex-col rounded-xl border border-[#d6b375] bg-[#fffef8] px-2.5 py-1.5 shadow-sm">
      <dt className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wide text-[#7c4a0d]">
        <TelemetryIcon kind={key} />
        <span>{t(`visuals.layers.${key}`)}</span>
      </dt>
      <dd className="mt-0.5 text-sm font-extrabold leading-snug text-[#2c1706]">
        {t(`visuals.layers.items.${layer.id}.${key}`)}
      </dd>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <style>{motionCss(STYLE)}</style>

      {/* Header + Auto-Drill Action Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-extrabold text-[#2c1706] sm:text-lg">
            {t('visuals.layers.title')}
          </h3>
          <p className="text-sm font-medium leading-snug text-[#5c3914]">{t('visuals.layers.lead')}</p>
        </div>
        <button
          type="button"
          onClick={toggleAutoDrill}
          aria-pressed={autoDrilling}
          className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 font-display text-xs font-extrabold shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
            autoDrilling
              ? 'border-red-900 bg-gradient-to-b from-red-500 to-red-700 text-white'
              : 'border-[#5c3406] bg-gradient-to-b from-[#fef08a] to-[#f59e0b] text-[#341b04] hover:brightness-105'
          }`}
        >
          {autoDrilling ? <Square size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          <span>{autoDrilling ? t('visuals.layers.stopDrill') : t('visuals.layers.autoDrill')}</span>
        </button>
      </div>

      {/* Main Split: Deep-Space Brass Observatory Earth Cutaway + Cockpit Telemetry */}
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-stretch">
        {/* Observatory Viewport */}
        <div className="relative flex w-full max-w-[260px] shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-[#a8742a] bg-gradient-to-b from-[#081529] via-[#0e2240] to-[#091224] p-2 shadow-inner">
          <svg
            viewBox="0 0 240 240"
            className="w-full max-w-[240px]"
            role="img"
            aria-label={`${t('visuals.layers.title')}: ${name(layer.id)}`}
          >
            <defs>
              <SvgTextures />
              <radialGradient id="el-core" cx="0.4" cy="0.35" r="0.7">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="0.48" stopColor="#fef08a" />
                <stop offset="1" stopColor="#f59e0b" />
              </radialGradient>
              <radialGradient id={`${uid}atmo`} cx="0.5" cy="0.5" r="0.5">
                <stop offset="72%" stopColor="#38bdf8" stopOpacity="0" />
                <stop offset="90%" stopColor="#38bdf8" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`${uid}shade`} cx="0.32" cy="0.28" r="0.76">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0.26" />
                <stop offset="0.58" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="1" stopColor="#000000" stopOpacity="0.4" />
              </radialGradient>
              <linearGradient id={`${uid}brass`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
              <filter id={`${uid}blur`} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
            </defs>

            {/* Starfield & Atmosphere Halo */}
            <g fill="#fef9c3">
              {[
                { x: 22, y: 28, r: 1.5, d: '0s' },
                { x: 214, y: 34, r: 1.8, d: '0.6s' },
                { x: 30, y: 206, r: 1.4, d: '1.1s' },
                { x: 212, y: 198, r: 1.9, d: '0.4s' },
                { x: 196, y: 18, r: 1.2, d: '1.4s' },
                { x: 48, y: 18, r: 1.3, d: '0.9s' },
              ].map((s, i) => (
                <circle key={i} cx={s.x} cy={s.y} r={s.r} className="ed-twinkle" style={{ animationDelay: s.d }} />
              ))}
            </g>
            <circle cx="120" cy="120" r="110" fill={`url(#${uid}atmo)`} pointerEvents="none" />

            {/* Orbiting Brass Astrolabe Compass Ring */}
            <g className="ed-orbit-cw" pointerEvents="none">
              <circle cx="120" cy="120" r="106" fill="none" stroke="#fde047" strokeOpacity="0.38" strokeWidth="1.2" strokeDasharray="5 6" />
              <circle cx="226" cy="120" r="3" fill="#fef08a" stroke="#78350f" strokeWidth="1" />
              <circle cx="14" cy="120" r="2.2" fill="#67e8f9" />
            </g>

            {/* Concentric Interactive Earth Layers */}
            {LAYERS.map((l, i) => {
              const peeled = i < depth;
              const selected = i === depth;
              return (
                <circle
                  key={l.id}
                  cx="120"
                  cy="120"
                  r={l.r}
                  fill={l.tex}
                  fillOpacity={peeled ? 0.14 : 1}
                  stroke={selected ? '#fef08a' : '#261408'}
                  strokeWidth={selected ? 3.2 : 1.5}
                  strokeDasharray={peeled ? '5 4' : undefined}
                  className="cursor-pointer transition-[fill-opacity,stroke-width] duration-500"
                  onClick={() => selectLayer(i)}
                />
              );
            })}

            {/* Subtle Ocean/Continent Rim on the Crust */}
            <circle
              cx="120"
              cy="120"
              r="95"
              fill="none"
              stroke="#38bdf8"
              strokeOpacity={depth === 0 ? 0.72 : 0.18}
              strokeWidth="4.2"
              strokeDasharray="32 14 20 18"
              pointerEvents="none"
              className="transition-opacity duration-500"
            />

            {/* Animated Mantle Convection Plumes */}
            {depth <= 1 && (
              <g className="ed-convect" pointerEvents="none">
                <circle
                  cx="120"
                  cy="120"
                  r="70"
                  fill="none"
                  stroke="#fff7ed"
                  strokeOpacity="0.52"
                  strokeWidth="2.2"
                  strokeDasharray="10 9"
                />
                <circle cx="120" cy="50" r="3.2" fill="#fed7aa" opacity="0.85" />
                <circle cx="190" cy="120" r="3.2" fill="#fed7aa" opacity="0.85" />
                <circle cx="120" cy="190" r="3.2" fill="#fed7aa" opacity="0.85" />
              </g>
            )}

            {/* Animated Liquid-Iron Outer Core Dynamo Ring */}
            {depth <= 2 && (
              <circle
                cx="120"
                cy="120"
                r="37"
                fill="none"
                stroke="#fef08a"
                strokeOpacity={depth === 2 ? 0.85 : 0.45}
                strokeWidth="2"
                strokeDasharray="7 6"
                pointerEvents="none"
                className="ed-dynamo"
              />
            )}

            {/* Blazing Pulsing Inner Core Aura */}
            <circle
              cx="120"
              cy="120"
              r="30"
              fill="#fde047"
              opacity="0.72"
              filter={`url(#${uid}blur)`}
              pointerEvents="none"
              className="ed-core-glow"
            />
            <circle cx="120" cy="120" r="96" fill={`url(#${uid}shade)`} pointerEvents="none" />

            {/* Lithosphere & Asthenosphere X-Ray Scanner Overlay */}
            {litho && (
              <g pointerEvents="none">
                <circle
                  cx="120"
                  cy="120"
                  r="90"
                  fill="none"
                  stroke="#38bdf8"
                  strokeOpacity="0.78"
                  strokeWidth="10"
                />
                <circle
                  cx="120"
                  cy="120"
                  r="80"
                  fill="none"
                  stroke="#f472b6"
                  strokeOpacity="0.78"
                  strokeWidth="7"
                  strokeDasharray="7 5"
                  className="ed-xray-wave"
                />
              </g>
            )}

            {/* Glowing Borehole Shaft Carved Behind the Clockwork Drill Pod */}
            <line
              x1="120"
              y1="20"
              x2="120"
              y2={layer.drillY}
              stroke="#1c0d04"
              strokeWidth="8"
              strokeLinecap="round"
              opacity="0.75"
              pointerEvents="none"
            />
            <line
              x1="120"
              y1="20"
              x2="120"
              y2={layer.drillY}
              stroke="#fde047"
              strokeWidth="2.5"
              strokeDasharray="4 4"
              strokeLinecap="round"
              pointerEvents="none"
            />

            {/* Handcrafted Miniature Clockwork Brass Drill Pod! */}
            <g
              pointerEvents="none"
              className="transition-transform duration-500"
              style={{ transform: `translate(120px, ${layer.drillY}px)` }}
            >
              <g className="ed-drill-vib">
                {/* Flying Drill Sparks */}
                <circle cx="-6" cy="5" r="2" fill="#fef08a" className="ed-spark" style={{ '--sx': '-9px' } as React.CSSProperties} />
                <circle cx="6" cy="5" r="1.8" fill="#fb923c" className="ed-spark" style={{ '--sx': '9px', animationDelay: '0.35s' } as React.CSSProperties} />
                {/* Brass Capsule Hull */}
                <rect x="-7" y="-12" width="14" height="14" rx="5" fill={`url(#${uid}brass)`} stroke="#451a03" strokeWidth="1.4" />
                {/* Glowing Explorer Porthole */}
                <circle cx="0" cy="-5" r="3.4" fill="#67e8f9" stroke="#083344" strokeWidth="1" />
                <circle cx="-1" cy="-6" r="1" fill="#ffffff" />
                {/* Spiral Tungsten Drill Cone */}
                <polygon points="-6,2 6,2 0,13" fill="#e2e8f0" stroke="#334155" strokeWidth="1.2" />
                <line x1="-3.5" y1="5" x2="3.5" y2="5" stroke="#475569" strokeWidth="1" />
                <line x1="-2" y1="8.5" x2="2" y2="8.5" stroke="#475569" strokeWidth="1" />
              </g>
            </g>
          </svg>

          <span className="mt-0.5 rounded-full border border-amber-300/60 bg-black/50 px-2.5 py-0.5 font-display text-[11px] font-extrabold text-amber-200 tabular-nums">
            {layer.kmMark}
          </span>
        </div>

        {/* Live Brass Cockpit Telemetry Card */}
        <div
          key={layer.id}
          className="ed-card-pop flex w-full flex-1 flex-col justify-between gap-2.5 rounded-2xl border-2 border-[#b88a44] bg-gradient-to-b from-[#fffef9] to-[#f8ead0] p-3 shadow-sm"
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-4 w-4 rounded-full border-2 border-[#341b04] shadow-sm"
                  style={{ background: layer.fill }}
                />
                <p className="font-display text-lg font-extrabold text-[#2c1706]">{name(layer.id)}</p>
              </div>
              <span className="rounded-full bg-[#341b04] px-2.5 py-0.5 text-[11px] font-extrabold text-amber-200">
                {depth + 1} / {LAYERS.length}
              </span>
            </div>

            {/* Animated Magma Thermometer Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wide text-[#7c4a0d]">
                <span>{t('visuals.layers.heatMeter')}</span>
                <span>{layer.heatPct}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full border border-[#78350f] bg-[#1e120a] p-0.5 shadow-inner">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${layer.heatPct}%`, background: layer.heatColor }}
                />
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {row('depth')}
              {row('temp')}
              {row('state')}
              {row('madeOf')}
            </dl>
          </div>

          <p className="rounded-xl border border-amber-300/80 bg-amber-50/90 px-2.5 py-2 text-sm font-medium leading-snug text-[#451a03]">
            {t(`visuals.layers.items.${layer.id}.note`)}
          </p>
        </div>
      </div>

      {/* Brass Drill Depth Lever */}
      <label className="flex flex-wrap items-center gap-2 rounded-xl border border-[#cfa766] bg-[#fffaf0] px-3 py-1.5 text-sm font-extrabold text-[#341b04]">
        <span>{t('visuals.layers.dig')}</span>
        <input
          type="range"
          min={0}
          max={LAYERS.length - 1}
          step={1}
          value={depth}
          aria-valuetext={name(layer.id)}
          onChange={(e) => selectLayer(Number(e.target.value))}
          className="min-h-[40px] flex-1 accent-[#d9542b]"
        />
        <span className="min-w-[6.5rem] text-right font-display text-sm text-[#9a3412]">{name(layer.id)}</span>
      </label>

      {/* Tactile Brass Layer Medallion Buttons */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label={t('visuals.layers.dig')}>
        {LAYERS.map((l, i) => {
          const active = i === depth;
          return (
            <button
              key={l.id}
              type="button"
              aria-pressed={active}
              onClick={() => selectLayer(i)}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border-2 px-2.5 py-1 text-xs font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80 ${
                active
                  ? 'border-[#451a03] bg-gradient-to-b from-[#3b200c] to-[#1e0f05] text-amber-100 shadow'
                  : 'border-[#c49752] bg-gradient-to-b from-[#fffef8] to-[#f4e4c1] text-[#341b04] hover:border-[#9a5b13]'
              }`}
            >
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/40"
                style={{ background: l.fill }}
              />
              <span className="truncate">{name(l.id)}</span>
            </button>
          );
        })}
      </div>

      {/* Lithosphere & Asthenosphere X-Ray Scanner Toggle */}
      <div className="rounded-xl border border-[#cfa766] bg-[#fffcf4] px-3 py-2">
        <label className="flex min-h-[38px] cursor-pointer items-center gap-2.5 text-sm font-extrabold text-[#2c1706]">
          <input
            type="checkbox"
            checked={litho}
            onChange={(e) => {
              playUiSound('click');
              setLitho(e.target.checked);
            }}
            className="h-5 w-5 accent-[#0284c7]"
          />
          <span>{t('visuals.layers.showLitho')}</span>
        </label>
        {litho && (
          <ul className="mt-2 flex flex-col gap-1.5 border-t border-[#e5cb9b] pt-2 text-xs font-bold leading-snug text-[#3d2107]">
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="mt-0.5 h-3 w-5 shrink-0 rounded bg-[#38bdf8]" />
              {t('visuals.layers.litho')}
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="mt-0.5 h-3 w-5 shrink-0 rounded bg-[#f472b6]" />
              {t('visuals.layers.astheno')}
            </li>
          </ul>
        )}
      </div>

      <p className="text-xs italic text-[#653e14]">{t('visuals.layers.notToScale')}</p>
    </div>
  );
}
