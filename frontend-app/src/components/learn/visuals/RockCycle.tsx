import { useId, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { playSfx, playUiSound } from '../../../utils/uiSound';
import SvgTextures from './SvgTextures';
import { motionCss } from './motion';

type Stage = 'magma' | 'igneous' | 'sediment' | 'sedimentary' | 'metamorphic';
type Process = 'cooling' | 'weathering' | 'compaction' | 'heat' | 'melting';

/** Positions of the 5 sculpted rock medallions on the 360×280 brass transmutation compass wheel. */
const POS: Record<Stage, { x: number; y: number; fill: string; ring: string }> = {
  magma: { x: 180, y: 42, fill: 'url(#tex-lava)', ring: '#f97316' },
  igneous: { x: 300, y: 122, fill: 'url(#tex-basalt)', ring: '#64748b' },
  sediment: { x: 254, y: 232, fill: 'url(#tex-soil)', ring: '#ca8a04' },
  sedimentary: { x: 106, y: 232, fill: 'url(#tex-crust)', ring: '#b45309' },
  metamorphic: { x: 60, y: 122, fill: 'url(#tex-rock)', ring: '#7c3aed' },
};

const PROCESS_COLOR: Record<Process, string> = {
  cooling: '#0284c7',
  weathering: '#0d9488',
  compaction: '#b45309',
  heat: '#7c3aed',
  melting: '#dc2626',
};

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .rc-flow { stroke-dasharray: 8 6; animation: rc-flow 0.75s linear infinite; }
  .rc-halo { animation: rc-halo 1.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
  .rc-wheel { animation: rc-spin 42s linear infinite; transform-box: view-box; transform-origin: 180px 144px; }
  .rc-badge-pop { animation: rc-pop 0.34s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
}
@keyframes rc-flow { to { stroke-dashoffset: -14; } }
@keyframes rc-halo { from { opacity: 0.35; transform: scale(0.96); } to { opacity: 0.95; transform: scale(1.08); } }
@keyframes rc-spin { to { transform: rotate(360deg); } }
@keyframes rc-pop { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
`;

/** Every way a rock can change: no fixed order, many paths. */
const PATHS: { from: Stage; to: Stage; process: Process }[] = [
  { from: 'magma', to: 'igneous', process: 'cooling' },
  { from: 'igneous', to: 'sediment', process: 'weathering' },
  { from: 'igneous', to: 'metamorphic', process: 'heat' },
  { from: 'igneous', to: 'magma', process: 'melting' },
  { from: 'sediment', to: 'sedimentary', process: 'compaction' },
  { from: 'sedimentary', to: 'sediment', process: 'weathering' },
  { from: 'sedimentary', to: 'metamorphic', process: 'heat' },
  { from: 'sedimentary', to: 'magma', process: 'melting' },
  { from: 'metamorphic', to: 'sediment', process: 'weathering' },
  { from: 'metamorphic', to: 'magma', process: 'melting' },
];

const NODE_R = 26;

/** Compute a trimmed curve between two circular rock medallions (curved slightly when two-way). */
function edgePath(from: Stage, to: Stage) {
  const a = POS[from];
  const b = POS[to];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const twoWay = PATHS.some((p) => p.from === to && p.to === from);
  const nx = -uy;
  const ny = ux;
  const side = twoWay ? 10 : 0;
  const x1 = a.x + ux * (NODE_R + 4) + nx * (side * 0.45);
  const y1 = a.y + uy * (NODE_R + 4) + ny * (side * 0.45);
  const x2 = b.x - ux * (NODE_R + 9) + nx * (side * 0.45);
  const y2 = b.y - uy * (NODE_R + 9) + ny * (side * 0.45);
  const mx = (x1 + x2) / 2 + nx * (twoWay ? 16 : 6);
  const my = (y1 + y2) / 2 + ny * (twoWay ? 16 : 6);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/** Miniature bespoke rock specimen emblem inside each medallion. */
function RockEmblem({ stage, x, y }: { stage: Stage; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      {stage === 'magma' && (
        <g>
          <path d="M-11 7 Q-6 -10 0 -13 Q6 -10 11 7 Q0 12 -11 7 Z" fill="#fef08a" stroke="#9a3412" strokeWidth="1.3" />
          <circle cx="-3" cy="-1" r="2.2" fill="#f97316" />
          <circle cx="4" cy="2" r="1.8" fill="#ea580c" />
        </g>
      )}
      {stage === 'igneous' && (
        <g>
          <polygon points="0,-13 11,-3 8,10 -8,10 -11,-3" fill="#475569" stroke="#f8fafc" strokeWidth="1.3" />
          <polygon points="-3,-4 2,-8 5,-1 0,3" fill="#fde047" opacity="0.85" />
          <circle cx="-5" cy="4" r="1.5" fill="#94a3b8" />
        </g>
      )}
      {stage === 'sediment' && (
        <g>
          <circle cx="-7" cy="4" r="4.5" fill="#d97706" stroke="#451a03" strokeWidth="1" />
          <circle cx="2" cy="6" r="4" fill="#fbbf24" stroke="#451a03" strokeWidth="1" />
          <circle cx="8" cy="1" r="3.8" fill="#b45309" stroke="#451a03" strokeWidth="1" />
          <circle cx="-2" cy="-3" r="3.6" fill="#fde68a" stroke="#451a03" strokeWidth="1" />
          <circle cx="5" cy="-6" r="2.6" fill="#d97706" stroke="#451a03" strokeWidth="1" />
        </g>
      )}
      {stage === 'sedimentary' && (
        <g>
          <rect x="-12" y="-9" width="24" height="18" rx="4" fill="#d97706" stroke="#451a03" strokeWidth="1.3" />
          <line x1="-11" y1="-3" x2="11" y2="-3" stroke="#fef3c7" strokeWidth="2.2" />
          <line x1="-11" y1="3" x2="11" y2="3" stroke="#78350f" strokeWidth="2.2" />
        </g>
      )}
      {stage === 'metamorphic' && (
        <g>
          <polygon points="0,-13 12,0 0,13 -12,0" fill="#a855f7" stroke="#f5d0fe" strokeWidth="1.4" />
          <path d="M-7 -2 Q0 -7 7 -2 M-7 3 Q0 -2 7 3" fill="none" stroke="#fef08a" strokeWidth="1.6" />
        </g>
      )}
    </g>
  );
}

/**
 * Alchemist's Rock-Transmutation Compass Wheel (`RockCycle.tsx`):
 *   - 5 sculpted SVG rock medallions arranged around a rotating engraved brass compass ring
 *   - Animated curved energy conduits showing every possible transformation from the current rock
 *   - Tactile transmutation buttons + collectible Stamped Rock Journey Ribbon
 */
export default function RockCycle() {
  const { t } = useTranslation('learn');
  const uid = 'rc' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [journey, setJourney] = useState<{ stage: Stage; via?: Process }[]>([{ stage: 'magma' }]);

  const now = journey[journey.length - 1].stage;
  const next = PATHS.filter((p) => p.from === now);
  const stageName = (s: Stage) => t(`visuals.cycle.nodes.${s}`);

  const transmute = (p: { to: Stage; process: Process }) => {
    playSfx('swipe', 0.32);
    setJourney((j) => [...j, { stage: p.to, via: p.process }]);
  };

  return (
    <div className="flex flex-col gap-3">
      <style>{motionCss(STYLE)}</style>
      <div>
        <h3 className="font-display text-base font-extrabold text-[#2c1706] sm:text-lg">
          {t('visuals.cycle.title')}
        </h3>
        <p className="text-sm font-medium leading-snug text-[#5c3914]">{t('visuals.cycle.lead')}</p>
      </div>

      {/* Deep Slate & Brass Alchemist Transmutation Wheel */}
      <div className="rounded-2xl border-2 border-[#a8742a] bg-gradient-to-b from-[#161224] via-[#1f1a33] to-[#141729] p-2 shadow-inner">
        <svg
          viewBox="0 0 360 280"
          className="mx-auto w-full max-w-[440px]"
          role="img"
          aria-label={`${t('visuals.cycle.title')}: ${stageName(now)}`}
        >
          <defs>
            <SvgTextures />
            <filter id={`${uid}blur`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <marker id={`${uid}arr`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#94a3b8" />
            </marker>
            <marker id={`${uid}arrOn`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#fde047" />
            </marker>
          </defs>

          {/* Rotating Engraved Brass Compass Wheel */}
          <g className="rc-wheel" pointerEvents="none" opacity="0.28">
            <circle cx="180" cy="144" r="106" fill="none" stroke="#fde047" strokeWidth="1.5" strokeDasharray="6 6" />
            <circle cx="180" cy="144" r="68" fill="none" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 5" />
          </g>

          {/* Curved Transmutation Conduits */}
          {PATHS.map((p) => {
            const on = p.from === now;
            return (
              <path
                key={`${p.from}-${p.to}`}
                d={edgePath(p.from, p.to)}
                fill="none"
                stroke={on ? '#fde047' : '#94a3b8'}
                strokeOpacity={on ? 0.95 : 0.28}
                strokeWidth={on ? 3 : 1.5}
                markerEnd={`url(#${on ? `${uid}arrOn` : `${uid}arr`})`}
                className={on ? 'rc-flow' : undefined}
              />
            );
          })}

          {/* 5 Sculpted Rock Medallions */}
          {(Object.keys(POS) as Stage[]).map((s) => {
            const { x, y, fill, ring } = POS[s];
            const isNow = s === now;
            const available = next.find((p) => p.to === s);
            return (
              <g
                key={s}
                className={available ? 'cursor-pointer' : undefined}
                onClick={() => available && transmute(available)}
              >
                {isNow && (
                  <circle
                    cx={x}
                    cy={y}
                    r={NODE_R + 9}
                    fill="#fde047"
                    filter={`url(#${uid}blur)`}
                    className="rc-halo"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={NODE_R}
                  fill={fill}
                  stroke={isNow ? '#fde047' : available ? '#4ade80' : ring}
                  strokeWidth={isNow ? 3.8 : available ? 2.8 : 2}
                />
                <circle cx={x} cy={y} r={NODE_R - 4} fill="#0f172a" opacity="0.34" pointerEvents="none" />
                <RockEmblem stage={s} x={x} y={y} />
                {/* High-contrast nameplate pill under each medallion */}
                <rect
                  x={x - 46}
                  y={y + NODE_R - 3}
                  width="92"
                  height="17"
                  rx="8.5"
                  fill={isNow ? '#fef08a' : '#1e1b2e'}
                  stroke={isNow ? '#78350f' : '#c9912c'}
                  strokeWidth="1.2"
                />
                <text
                  x={x}
                  y={y + NODE_R + 9}
                  textAnchor="middle"
                  fontSize="9.8"
                  fontWeight="800"
                  fill={isNow ? '#341b04' : '#fef3c7'}
                >
                  {stageName(s)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Transmutation Control Deck */}
      <div className="flex flex-col gap-2 rounded-2xl border-2 border-[#b88a44] bg-gradient-to-b from-[#fffef9] to-[#f8ead0] p-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-[#341b04]">
            {t('visuals.cycle.now')}{' '}
            <span className="rounded-full bg-[#341b04] px-2.5 py-0.5 font-display text-xs font-extrabold text-amber-200">
              {stageName(now)}
            </span>
          </p>
          <span className="text-xs font-black uppercase tracking-wide text-[#7c4a0d]">
            {t('visuals.cycle.next')}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {next.map((p) => (
            <button
              key={p.to}
              type="button"
              onClick={() => transmute(p)}
              className="flex min-h-[42px] items-center gap-2 rounded-xl border-2 border-[#341b04] px-3 py-1.5 text-xs font-extrabold text-white shadow transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80 sm:text-sm"
              style={{ background: PROCESS_COLOR[p.process] }}
            >
              <span>{t(`visuals.cycle.processes.${p.process}`)}</span>
              <span aria-hidden="true">→</span>
              <span className="rounded-full bg-black/25 px-2 py-0.5">{stageName(p.to)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Collectible Stamped Rock Journey Ribbon */}
      {journey.length > 1 && (
        <div className="flex flex-col gap-2 rounded-xl border border-[#cfa766] bg-[#fffaf0] p-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-xs font-black uppercase tracking-wide text-[#653e14]">
              {t('visuals.cycle.journey')} ({journey.length})
            </p>
            <button
              type="button"
              onClick={() => {
                playUiSound('click');
                setJourney([{ stage: 'magma' }]);
              }}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#a8742a] bg-white px-2.5 text-xs font-extrabold text-[#5c3406] hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('visuals.cycle.restart')}</span>
            </button>
          </div>
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-bold" aria-live="polite">
            {journey.map((step, i) => (
              <li key={i} className="rc-badge-pop flex items-center gap-1.5">
                {step.via && (
                  <span className="font-extrabold text-[#92400e]">
                    → {t(`visuals.cycle.processes.${step.via}`)} →
                  </span>
                )}
                <span className="rounded-full border border-[#b88a44] bg-white px-2.5 py-0.5 font-extrabold text-[#2c1706] shadow-sm">
                  {stageName(step.stage)}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
