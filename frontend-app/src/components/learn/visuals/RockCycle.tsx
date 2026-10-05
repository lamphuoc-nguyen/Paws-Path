import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import { playSfx } from '../../../utils/uiSound';

type Stage = 'magma' | 'igneous' | 'sediment' | 'sedimentary' | 'metamorphic';
type Process = 'cooling' | 'weathering' | 'compaction' | 'heat' | 'melting';

const POS: Record<Stage, { x: number; y: number; fill: string }> = {
  magma: { x: 170, y: 28, fill: '#f97316' },
  igneous: { x: 290, y: 118, fill: '#fca5a5' },
  sediment: { x: 240, y: 232, fill: '#fde68a' },
  sedimentary: { x: 100, y: 232, fill: '#fcd9a8' },
  metamorphic: { x: 50, y: 118, fill: '#c4b5fd' },
};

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

const HALF_W = 52;
const HALF_H = 15;

/** A line between two stage boxes, trimmed to their edges, shifted sideways when the reverse path exists too. */
function edge(from: Stage, to: Stage) {
  const a = POS[from];
  const b = POS[to];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const trim = Math.min(HALF_W / Math.abs(dx || 1e-6), HALF_H / Math.abs(dy || 1e-6));
  const twoWay = PATHS.some((p) => p.from === to && p.to === from);
  const ox = twoWay ? (-dy / len) * 5 : 0;
  const oy = twoWay ? (dx / len) * 5 : 0;
  return {
    x1: a.x + dx * trim + ox,
    y1: a.y + dy * trim + oy,
    x2: b.x - dx * (trim + 6 / len) + ox,
    y2: b.y - dy * (trim + 6 / len) + oy,
  };
}

/** "Follow a rock's journey": pick what happens next at each stage, and watch the path build up. */
export default function RockCycle() {
  const { t } = useTranslation('learn');
  const [journey, setJourney] = useState<{ stage: Stage; via?: Process }[]>([{ stage: 'magma' }]);
  const now = journey[journey.length - 1].stage;
  const next = PATHS.filter((p) => p.from === now);
  const stageName = (s: Stage) => t(`visuals.cycle.nodes.${s}`);

  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-display text-base font-extrabold">{t('visuals.cycle.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.cycle.lead')}</p>
      <svg viewBox="0 0 340 260" className="mx-auto w-full max-w-[420px]" role="img" aria-label={t('visuals.cycle.title')}>
        <defs>
          <marker id="rc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#2b2f45" />
          </marker>
          <marker id="rc-arrow-on" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#16a34a" />
          </marker>
        </defs>
        {PATHS.map((p) => {
          const on = p.from === now;
          const e = edge(p.from, p.to);
          return (
            <line
              key={`${p.from}-${p.to}`}
              {...e}
              stroke={on ? '#16a34a' : '#2b2f45'}
              strokeOpacity={on ? 1 : 0.35}
              strokeWidth={on ? 3 : 1.5}
              markerEnd={`url(#${on ? 'rc-arrow-on' : 'rc-arrow'})`}
            />
          );
        })}
        {(Object.keys(POS) as Stage[]).map((s) => {
          const { x, y, fill } = POS[s];
          const isNow = s === now;
          return (
            <g key={s}>
              <rect
                x={x - HALF_W}
                y={y - HALF_H}
                width={HALF_W * 2}
                height={HALF_H * 2}
                rx="8"
                fill={fill}
                stroke={isNow ? '#16a34a' : '#2b2f45'}
                strokeWidth={isNow ? 3.5 : 1.5}
              />
              <text x={x} y={y + 4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2b2f45">
                {stageName(s)}
              </text>
            </g>
          );
        })}
      </svg>

      <GameWell className="flex flex-col gap-2 px-3 py-2">
        <p className="text-sm">
          {t('visuals.cycle.now')} <span className="font-black">{stageName(now)}</span>
        </p>
        <p className="text-xs font-black uppercase tracking-wide text-[#4a4f68]">{t('visuals.cycle.next')}</p>
        <div className="flex flex-col gap-1.5 sm:flex-row sm:flex-wrap">
          {next.map((p) => (
            <GameButton
              key={p.to}
              size="sm"
              color="green"
              sound={false}
              className="!normal-case !tracking-normal"
              onClick={() => {
                playSfx('swipe', 0.3);
                setJourney((j) => [...j, { stage: p.to, via: p.process }]);
              }}
            >
              {t(`visuals.cycle.processes.${p.process}`)} → {stageName(p.to)}
            </GameButton>
          ))}
        </div>
      </GameWell>

      {journey.length > 1 && (
        <div className="flex flex-col gap-1">
          <p className="text-xs font-black uppercase tracking-wide text-[#4a4f68]">{t('visuals.cycle.journey')}</p>
          <ol className="flex flex-wrap items-center gap-1 text-xs font-bold" aria-live="polite">
            {journey.map((step, i) => (
              <li key={i} className="flex items-center gap-1">
                {step.via && <span className="text-[#047857]">→ {t(`visuals.cycle.processes.${step.via}`)} →</span>}
                <span className="rounded-full bg-white px-2 py-0.5 ring-1 ring-[#c7cbd6]">{stageName(step.stage)}</span>
              </li>
            ))}
          </ol>
          <GameButton size="sm" color="grey" className="self-start" onClick={() => setJourney([{ stage: 'magma' }])}>
            {t('visuals.cycle.restart')}
          </GameButton>
        </div>
      )}
    </div>
  );
}
