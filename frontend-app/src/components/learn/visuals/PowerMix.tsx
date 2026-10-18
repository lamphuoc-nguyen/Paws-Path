import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures from './SvgTextures';
import { motionCss } from './motion';

/** Electricity output and shares by source, as in the grade 9 textbook (Hình 8.2). */
const YEARS = [
  { year: 2010, total: 91.7, shares: { hydro: 38, thermal: 56, renewable: 6, other: 0 } },
  { year: 2024, total: 293.1, shares: { hydro: 28.7, thermal: 56.6, renewable: 12.8, other: 1.9 } },
] as const;
const SOURCES = ['hydro', 'thermal', 'renewable', 'other'] as const;
const COLOURS = { hydro: '#2563eb', thermal: '#a78bfa', renewable: '#facc15', other: '#67e8f9' } as const;
/** Each year's donut slices: where each source starts and its share (pathLength 100, so shares are percentages). */
const SLICES = YEARS.map((y) =>
  SOURCES.map((s, i) => ({ s, from: SOURCES.slice(0, i).reduce((sum, k) => sum + y.shares[k], 0), share: y.shares[s] })),
);

const PLANTS = ['hydro', 'thermal', 'solar', 'wind'] as const;
type Plant = (typeof PLANTS)[number];

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .pm-slice { animation: pm-slice 1s ease-out both; }
  .pm-spin { animation: pm-spin 2.2s linear infinite; transform-box: fill-box; transform-origin: center; }
  .pm-smoke { animation: pm-smoke 3s ease-out infinite; }
  .pm-flow { animation: pm-flow 1s linear infinite; }
  .pm-ring { animation: pm-ring 1.4s linear infinite; }
  .pm-twinkle { animation: pm-twinkle 2s ease-in-out infinite alternate; }
}
@keyframes pm-slice { from { stroke-dasharray: 0 100; } }
@keyframes pm-spin { to { transform: rotate(360deg); } }
@keyframes pm-smoke { from { transform: translate(0, 0) scale(0.6); opacity: 0.7; } to { transform: translate(14px, -30px) scale(1.6); opacity: 0; } }
@keyframes pm-flow { to { stroke-dashoffset: -16; } }
@keyframes pm-ring { to { stroke-dashoffset: -16; } }
@keyframes pm-twinkle { from { opacity: 0.3; } to { opacity: 1; } }
`;

function useFmt() {
  const { i18n } = useTranslation('learn');
  return (n: number) => n.toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 1 });
}

/** The 2010 and 2024 mixes as two donuts, each sized by its total output. */
function Mix() {
  const { t } = useTranslation('learn');
  const fmt = useFmt();
  return (
    <section aria-labelledby="pm-mix" className="flex flex-col gap-2">
      <h3 id="pm-mix" className="font-display text-base font-extrabold">{t('visuals.power.mixTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.power.mixLead')}</p>
      <svg viewBox="0 0 360 180" className="w-full rounded-xl bg-white ring-1 ring-[#2b2f45]/15" role="img" aria-label={t('visuals.power.mixTitle')}>
        {YEARS.map((y, yi) => {
          // circle area grows with the total
          const r = 18 * Math.sqrt(y.total / 25);
          const cx = yi ? 250 : 90;
          const slices = SLICES[yi];
          return (
            <g key={y.year}>
              {slices.map(({ s, from, share }) =>
                share > 0 ? (
                  <circle
                    key={s}
                    cx={cx}
                    cy="84"
                    r={r}
                    fill="none"
                    stroke={COLOURS[s]}
                    strokeWidth={r * 0.55}
                    pathLength={100}
                    strokeDasharray={`${share} ${100 - share}`}
                    strokeDashoffset={-from}
                    transform={`rotate(-90 ${cx} 84)`}
                    className="pm-slice"
                    style={{ animationDelay: `${yi * 0.3}s` }}
                  />
                ) : null,
              )}
              <text x={cx} y="88" fontSize="13" fontWeight="900" textAnchor="middle" fill="#1f2937">{y.year}</text>
              <text x={cx} y="172" fontSize="9" fontWeight="800" textAnchor="middle" fill="#334155">{t('visuals.power.total', { n: fmt(y.total) })}</text>
            </g>
          );
        })}
      </svg>
      <ul className="grid grid-cols-1 gap-1 text-sm font-bold sm:grid-cols-2">
        {SOURCES.map((s) => (
          <li key={s} className="flex items-center gap-2">
            <span className="h-3 w-3 shrink-0 rounded-sm ring-1 ring-black/20" style={{ background: COLOURS[s] }} aria-hidden="true" />
            <span>
              {t(`visuals.power.sources.${s}`)}: {fmt(YEARS[0].shares[s])}% → {fmt(YEARS[1].shares[s])}%
            </span>
          </li>
        ))}
      </ul>
      <p className="text-[11px] text-[#4a4f68]">{t('visuals.power.source')}</p>
    </section>
  );
}

/** A grid with four kinds of power station; switch night, calm and dry season to see what each can give. */
function Grid() {
  const { t } = useTranslation('learn');
  const [night, setNight] = useState(false);
  const [calm, setCalm] = useState(false);
  const [dry, setDry] = useState(false);
  const [pick, setPick] = useState<Plant>('solar');
  const output: Record<Plant, number> = { hydro: dry ? 12 : 30, thermal: 30, solar: night ? 0 : 25, wind: calm ? 0 : 20 };
  const supply = PLANTS.reduce((sum, p) => sum + output[p], 0);
  const demand = night ? 60 : 80;
  const enough = supply >= demand;
  const ring = { hydro: [58, 118, 34], thermal: [138, 112, 30], solar: [214, 142, 30], wind: [282, 104, 34] }[pick];

  return (
    <section aria-labelledby="pm-grid" className="flex flex-col gap-2">
      <h3 id="pm-grid" className="font-display text-base font-extrabold">{t('visuals.power.gridTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.power.gridLead')}</p>
      <div className="grid grid-cols-3 gap-1" role="group" aria-label={t('visuals.power.gridTitle')}>
        {[
          { id: 'night', on: night, set: setNight },
          { id: 'calm', on: calm, set: setCalm },
          { id: 'dry', on: dry, set: setDry },
        ].map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.on}
            onClick={() => x.set(!x.on)}
            className={`min-h-[38px] rounded-lg px-1 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${x.on ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'}`}
          >
            {t(`visuals.power.toggles.${x.id}`)}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 360 190" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.power.gridTitle')}: ${enough ? t('visuals.power.enough') : t('visuals.power.short')}`}>
        <defs>
          <SvgTextures />
          <linearGradient id="pm-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night ? '#0b1026' : '#7cc4f5'} />
            <stop offset="1" stopColor={night ? '#1e293b' : '#eef8ff'} />
          </linearGradient>
        </defs>
        <rect width="360" height="190" fill="url(#pm-sky)" />
        {night ? (
          <g fill="#ffffff">
            {[[30, 16], [90, 30], [170, 14], [240, 26], [330, 20]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="1" className="pm-twinkle" style={{ animationDelay: `${-i * 0.5}s` }} />
            ))}
            <circle cx="300" cy="28" r="8" fill="#f1f5f9" />
          </g>
        ) : (
          <circle cx="300" cy="28" r="12" fill="#fde047" />
        )}
        {/* ground and mountains with a reservoir */}
        <path d="M0 120 L30 70 L60 96 L84 64 L112 104 L112 190 L0 190 Z" fill="url(#tex-rock)" />
        <rect x="0" y="140" width="360" height="50" fill={dry ? 'url(#tex-sand)' : 'url(#tex-grass)'} />
        <path d="M14 108 Q40 100 70 110 L70 126 L14 126 Z" fill="url(#tex-sea)" opacity={dry ? 0.55 : 1} transform={dry ? 'translate(0 6) scale(1 0.7)' : undefined} />
        {/* the dam and water through its turbines */}
        <rect x="68" y="104" width="10" height="38" fill="#94a3b8" stroke="#475569" />
        <path d="M78 136 Q92 140 104 146" stroke="#3b82f6" strokeWidth={dry ? 2 : 4} fill="none" strokeDasharray="4 4" className="pm-flow" />
        {/* the coal power station */}
        <rect x="120" y="108" width="36" height="34" fill="#9ca3af" stroke="#475569" />
        <rect x="146" y="80" width="8" height="30" fill="#6b7280" />
        <g fill="#cbd5e1">
          {[0, 1, 2].map((i) => (
            <circle key={i} cx="150" cy="76" r="6" className="pm-smoke" style={{ animationDelay: `${i}s` }} />
          ))}
        </g>
        {/* the solar farm */}
        <g>
          {Array.from({ length: 4 }, (_, r) =>
            Array.from({ length: 3 }, (_, c) => (
              <path key={`${r}-${c}`} d={`M${192 + c * 18 + r * 3} ${128 + r * 7} l14 0 l-3 6 l-14 0 z`} fill={night ? '#1e3a8a' : '#2563eb'} stroke="#cbd5e1" strokeWidth="0.6" />
            )),
          )}
        </g>
        {/* wind turbines */}
        {[262, 300].map((x) => (
          <g key={x}>
            <line x1={x} y1="140" x2={x} y2="84" stroke="#e2e8f0" strokeWidth="2.5" />
            <g className={calm ? undefined : 'pm-spin'}>
              {[0, 120, 240].map((a) => (
                <line key={a} x1={x} y1="84" x2={x + Math.sin((a * Math.PI) / 180) * 20} y2={84 - Math.cos((a * Math.PI) / 180) * 20} stroke="#f8fafc" strokeWidth="2.5" strokeLinecap="round" />
              ))}
              <circle cx={x} cy="84" r="2.5" fill="#94a3b8" />
            </g>
          </g>
        ))}
        {/* power lines to the city */}
        <path d="M100 120 L180 110 L250 112 L330 118" fill="none" stroke="#1f2937" strokeWidth="1" />
        <path d="M100 120 L180 110 L250 112 L330 118" fill="none" stroke="#facc15" strokeWidth="1.5" strokeDasharray="3 5" opacity={supply > 0 ? 1 : 0} className="pm-flow" />
        {/* the city: lit windows when there is enough power */}
        <g>
          {[[318, 104, 14, 36], [334, 94, 14, 46], [350, 110, 10, 30]].map(([x, y, w, h]) => (
            <g key={x}>
              <rect x={x} y={y} width={w} height={h} fill="#475569" />
              {Array.from({ length: Math.floor(h / 8) }, (_, i) => (
                <rect key={i} x={x + 3} y={y + 4 + i * 8} width={w - 6} height="3" fill={enough ? '#fde047' : '#1f2937'} opacity={enough ? 1 : 0.8} />
              ))}
            </g>
          ))}
          <text x="334" y="88" fontSize="8" fontWeight="900" textAnchor="middle" fill={night ? '#e2e8f0' : '#1f2937'}>{t('visuals.power.city')}</text>
        </g>
        <circle cx={ring[0]} cy={ring[1]} r={ring[2]} fill="none" stroke="#facc15" strokeWidth="2.5" strokeDasharray="6 4" className="pm-ring" pointerEvents="none" />
        {PLANTS.map((p) => {
          const [x, y, r] = { hydro: [58, 118, 34], thermal: [138, 112, 30], solar: [214, 142, 30], wind: [282, 104, 34] }[p];
          return <circle key={p} cx={x} cy={y} r={r} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => setPick(p)} />;
        })}
      </svg>
      <GameWell className="flex flex-col gap-1.5 px-3 py-2">
        {PLANTS.map((p) => (
          <button key={p} type="button" onClick={() => setPick(p)} aria-pressed={pick === p} className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-2 text-left text-xs font-bold">
            <span className={pick === p ? 'underline decoration-2' : ''}>{t(`visuals.power.plants.${p}.name`)}</span>
            <span className="h-3 overflow-hidden rounded-full bg-[#e2e8f0]">
              <span className="block h-full rounded-full bg-[#16a34a] transition-[width] duration-300" style={{ width: `${(output[p] / 30) * 100}%` }} />
            </span>
          </button>
        ))}
        <p className={`text-sm font-extrabold leading-snug ${enough ? 'text-[#166534]' : 'text-[#b45309]'}`} aria-live="polite">
          {enough ? t('visuals.power.enough') : t('visuals.power.short')}
        </p>
        <p className="text-sm leading-snug">
          <span className="font-black">{t(`visuals.power.plants.${pick}.name`)}: </span>
          {t(`visuals.power.plants.${pick}.text`)}
        </p>
      </GameWell>
    </section>
  );
}

/** How Vietnam makes electricity: the changing mix, and a grid that has to match supply to demand. */
export default function PowerMix() {
  return (
    <div className="flex flex-col gap-4">
      <style>{motionCss(STYLE)}</style>
      <Mix />
      <Grid />
    </div>
  );
}
