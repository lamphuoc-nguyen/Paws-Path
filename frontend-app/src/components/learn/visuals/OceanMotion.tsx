import { useState } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

const WINDS = ['calm', 'breeze', 'strong', 'storm'] as const;
const AMP = [1.5, 4, 9, 15];
const SPEED = [6, 3.5, 2.2, 1.4];
const PHASES = [
  { id: 'new', day: 0 },
  { id: 'first', day: 7.4 },
  { id: 'full', day: 14.8 },
  { id: 'last', day: 22.1 },
] as const;

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .om-wave { animation: om-wave linear infinite; }
  .om-bob { animation: om-bob ease-in-out infinite alternate; }
  .om-streak { animation: om-streak linear infinite; }
  .om-tide { animation: om-tide 4s ease-in-out infinite alternate; }
  .om-flow { animation: om-flow 1.4s linear infinite; }
  .om-fish { animation: om-fish 2.6s ease-in-out infinite alternate; }
}
@keyframes om-wave { from { transform: translateX(0); } to { transform: translateX(-60px); } }
@keyframes om-bob { from { transform: translateY(calc(var(--amp) * -1px)) rotate(-4deg); } to { transform: translateY(calc(var(--amp) * 1px)) rotate(4deg); } }
@keyframes om-streak { from { transform: translateX(-60px); opacity: 0; } 30% { opacity: 0.8; } to { transform: translateX(300px); opacity: 0; } }
@keyframes om-tide { from { transform: translateY(calc(var(--range) * 1px)); } to { transform: translateY(calc(var(--range) * -1px)); } }
@keyframes om-flow { to { stroke-dashoffset: -22; } }
@keyframes om-fish { from { transform: translateX(-5px); } to { transform: translateX(5px); } }
`;

/** A wavy line across the drawing, `amp` high, repeating every 60 units. */
const wavePath = (y: number, amp: number) => {
  let d = `M-60 ${y}`;
  for (let x = -60; x < 420; x += 60) d += ` q15 ${-amp * 2} 30 0 t30 0`;
  return d;
};

function Waves() {
  const { t } = useTranslation('learn');
  const [w, setW] = useState(1);
  const amp = AMP[w];
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm leading-snug">{t('visuals.ocean.wavesLead')}</p>
      <svg viewBox="0 0 360 160" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.ocean.tabs.waves')}: ${t(`visuals.ocean.winds.${WINDS[w]}`)}`}>
        <defs>
          <SvgTextures />
          <linearGradient id="om-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={w === 3 ? '#64748b' : '#7cc4f5'} />
            <stop offset="1" stopColor={w === 3 ? '#cbd5e1' : '#eef8ff'} />
          </linearGradient>
        </defs>
        <rect width="360" height="160" fill="url(#om-sky)" />
        <g fill={w === 3 ? '#94a3b8' : '#ffffff'} filter="url(#tx-fluffy)">
          <ellipse cx="80" cy="26" rx="40" ry="9" />
          <ellipse cx="250" cy="20" rx={30 + w * 10} ry={8 + w * 2} />
        </g>
        {/* wind streaks: more and faster with stronger wind */}
        <g stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round">
          {Array.from({ length: w * 4 }, (_, i) => (
            <line key={i} x1="0" y1={40 + ((i * 13) % 40)} x2={18 + w * 6} y2={40 + ((i * 13) % 40)} className="om-streak" style={{ animationDuration: `${SPEED[w] * 0.6}s`, animationDelay: `${-(i * 0.37) % 2}s` }} />
          ))}
        </g>
        {/* the sea, with layered waves */}
        <rect x="0" y="92" width="360" height="68" fill="url(#tex-sea)" />
        <g className="om-wave" style={{ animationDuration: `${SPEED[w]}s` }}>
          <path d={`${wavePath(92, amp)} L420 160 L-60 160 Z`} fill="url(#tex-sea)" />
          <path d={wavePath(92, amp)} fill="none" stroke="#e0f2fe" strokeWidth={1 + w * 0.5} />
        </g>
        <g className="om-wave" style={{ animationDuration: `${SPEED[w] * 1.4}s`, opacity: 0.6 }}>
          <path d={wavePath(112, amp * 0.6)} fill="none" stroke="#bae6fd" strokeWidth="1.2" />
        </g>
        {/* a boat riding the waves */}
        <g transform="translate(180 92)">
          <g className="om-bob" style={{ '--amp': amp, animationDuration: `${SPEED[w] / 2}s` } as CSSProperties}>
            <path d="M-16 -2 L16 -2 L11 6 L-11 6 Z" fill="#7c2d12" />
            <path d="M0 -2 L0 -26 L13 -6 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="0.8" />
          </g>
        </g>
      </svg>
      <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="group" aria-label={t('visuals.ocean.wind')}>
        {WINDS.map((id, i) => (
          <button
            key={id}
            type="button"
            aria-pressed={w === i}
            onClick={() => setW(i)}
            className={`min-h-[40px] rounded-lg px-1 text-xs font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${w === i ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
          >
            {t(`visuals.ocean.winds.${id}`)}
          </button>
        ))}
      </div>
      <GameWell className="px-3 py-2">
        <p className="text-sm leading-snug">{t('visuals.ocean.wavesText')}</p>
      </GameWell>
    </div>
  );
}

function Tides() {
  const { t, i18n } = useTranslation('learn');
  const [day, setDay] = useState(0);
  // the Moon goes round once in 29.5 days; at new moon it sits between the Earth and the Sun (on the left)
  const theta = Math.PI + (day / 29.5) * 2 * Math.PI;
  const align = Math.abs(Math.cos(theta));
  const ex = 110;
  const ey = 100;
  const mx = ex + Math.cos(theta) * 74;
  const my = ey - Math.sin(theta) * 74;
  const bulge = 5 + align * 9;
  const range = 4 + align * 14;
  const state = align > 0.9 ? 'spring' : align < 0.35 ? 'neap' : 'between';
  const fmt = (n: number) => n.toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 0 });

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm leading-snug">{t('visuals.ocean.tidesLead')}</p>
      <svg viewBox="0 0 360 200" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.ocean.tabs.tides')}: ${t(`visuals.ocean.${state}`)}`}>
        <defs>
          <SvgTextures />
          <clipPath id="om-beach">
            <rect x="214" y="20" width="140" height="170" rx="8" />
          </clipPath>
        </defs>
        <rect width="360" height="200" fill="#0b1026" />
        {/* the Sun far to the left, the Earth with its water bulges, and the Moon */}
        <circle cx="0" cy={ey} r="22" fill="#fde047" />
        <text x="4" y={ey + 36} fontSize="8" fontWeight="900" fill="#fde68a">{t('visuals.ocean.sun')}</text>
        <circle cx={ex} cy={ey} r="74" fill="none" stroke="#475569" strokeDasharray="3 4" />
        <ellipse cx={ex} cy={ey} rx={24 + bulge} ry={24 - bulge * 0.15} fill="url(#tex-sea)" opacity="0.9" transform={`rotate(${(-theta * 180) / Math.PI} ${ex} ${ey})`} />
        <circle cx={ex} cy={ey} r="20" fill="url(#tex-grass)" />
        <circle cx={ex} cy={ey} r="20" fill="none" stroke="#14532d" strokeOpacity="0.4" />
        <g>
          <circle cx={mx} cy={my} r="9" fill="#334155" />
          <path d={`M${mx} ${my - 9} A9 9 0 0 0 ${mx} ${my + 9} Z`} fill="#e2e8f0" />
          <text x={mx} y={my - 13} fontSize="8" fontWeight="900" fill="#e2e8f0" textAnchor="middle">{t('visuals.ocean.moon')}</text>
        </g>
        {/* the beach: water rises and falls twice a day, more at spring tides */}
        <g clipPath="url(#om-beach)">
          <rect x="214" y="20" width="140" height="170" fill="#9cd3f5" />
          <g className="om-tide" style={{ '--range': range } as CSSProperties}>
            <rect x="214" y="112" width="140" height="120" fill="url(#tex-sea)" />
            <line x1="214" x2="354" y1="112" y2="112" stroke="#e0f2fe" strokeWidth="1.5" />
          </g>
          <path d="M214 190 L214 150 Q270 120 354 96 L354 190 Z" fill="url(#tex-sand)" />
          <TreeSprite cell={49} x={336} y={102} size={18} />
          <line x1="230" x2="246" y1={112 - range} y2={112 - range} stroke="#facc15" strokeWidth="2" />
          <line x1="230" x2="246" y1={112 + range} y2={112 + range} stroke="#f97316" strokeWidth="2" />
          <text x="250" y={112 - range + 3} fontSize="7.5" fontWeight="900" fill="#0f172a">{t('visuals.ocean.high')}</text>
          <text x="250" y={112 + range + 3} fontSize="7.5" fontWeight="900" fill="#0f172a">{t('visuals.ocean.low')}</text>
        </g>
        <text x="284" y="14" fontSize="8" fontWeight="900" fill="#e2e8f0" textAnchor="middle">{t('visuals.ocean.beach')}</text>
      </svg>
      <label className="flex flex-col gap-1 text-xs font-black text-[#4a4f68]">
        {t('visuals.ocean.moonDay')}: {fmt(day)}
        <input type="range" min={0} max={29.5} step={0.5} value={day} onChange={(e) => setDay(Number(e.target.value))} className="w-full accent-[#475569]" aria-valuetext={t(`visuals.ocean.${state}`)} />
      </label>
      <div className="grid grid-cols-4 gap-1" role="group" aria-label={t('visuals.ocean.moonDay')}>
        {PHASES.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={Math.abs(day - p.day) < 1}
            onClick={() => setDay(p.day)}
            className={`min-h-[36px] rounded-lg px-1 text-[11px] font-extrabold leading-tight ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${Math.abs(day - p.day) < 1 ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'}`}
          >
            {t(`visuals.ocean.phases.${p.id}`)}
          </button>
        ))}
      </div>
      <GameWell className="px-3 py-2">
        <p className="text-sm font-bold leading-snug" aria-live="polite">{t(`visuals.ocean.${state}`)}</p>
      </GameWell>
    </div>
  );
}

// One ocean between two continents: warm water up the west side, cold water down the east side.
const WARM = 'M110 160 Q86 120 96 80 Q104 52 140 42 L250 40';
const COLD = 'M268 46 Q300 70 296 120 Q292 150 268 168';
const RETURN = 'M262 172 Q190 180 118 166';
const NORTH_COLD = 'M120 14 Q104 26 104 44';

function Currents() {
  const { t } = useTranslation('learn');
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm leading-snug">{t('visuals.ocean.currentsLead')}</p>
      <svg viewBox="0 0 360 200" className="w-full rounded-xl" role="img" aria-label={t('visuals.ocean.tabs.currents')}>
        <defs>
          <SvgTextures />
          <marker id="om-warm" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="#dc2626" />
          </marker>
          <marker id="om-cold" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="#2563eb" />
          </marker>
        </defs>
        <rect width="360" height="200" fill="url(#tex-sea)" />
        <rect width="360" height="200" fill="#0369a1" opacity="0.15" />
        {/* the continents on either side */}
        <path d="M0 0 L70 0 Q84 40 68 90 Q60 130 76 200 L0 200 Z" fill="url(#tex-grass)" />
        <path d="M360 0 L318 0 Q302 50 322 100 Q338 150 318 200 L360 200 Z" fill="url(#tex-sand)" />
        <text x="10" y="190" fontSize="8" fontWeight="900" fill="#ffffff" paintOrder="stroke" stroke="#14532d" strokeWidth="2">{t('visuals.ocean.land')}</text>
        <text x="352" y="190" fontSize="8" fontWeight="900" fill="#ffffff" textAnchor="end" paintOrder="stroke" stroke="#78350f" strokeWidth="2">{t('visuals.ocean.land')}</text>
        <line x1="0" x2="360" y1="186" y2="186" stroke="#fde68a" strokeDasharray="5 4" />
        <text x="190" y="196" fontSize="7" fontWeight="800" fill="#fde68a" textAnchor="middle">{t('visuals.ocean.equator')}</text>
        {/* rain over the coast with the warm current; dry land by the cold one */}
        <g fill="#cbd5e1" filter="url(#tx-fluffy)">
          <ellipse cx="44" cy="70" rx="26" ry="8" />
        </g>
        <g stroke="#93c5fd" strokeWidth="1.2">
          {[34, 42, 50].map((x) => (
            <line key={x} x1={x} y1="80" x2={x - 2} y2="90" />
          ))}
        </g>
        {/* the currents, flowing */}
        {[
          { d: WARM, c: '#dc2626', m: 'om-warm' },
          { d: COLD, c: '#2563eb', m: 'om-cold' },
          { d: RETURN, c: '#f97316', m: 'om-warm' },
          { d: NORTH_COLD, c: '#2563eb', m: 'om-cold' },
        ].map((k) => (
          <g key={k.d}>
            <path d={k.d} fill="none" stroke={k.c} strokeWidth="5" strokeLinecap="round" opacity="0.35" />
            <path d={k.d} fill="none" stroke={k.c} strokeWidth="2.5" strokeDasharray="8 6" strokeLinecap="round" markerEnd={`url(#${k.m})`} className="om-flow" />
          </g>
        ))}
        {/* fish where warm meets cold */}
        <g fill="#fde68a" stroke="#78350f" strokeWidth="0.6">
          {[[116, 56], [130, 64], [110, 70], [124, 74]].map(([x, y], i) => (
            <path key={x} d={`M${x} ${y} q5 -4 10 0 l4 -3 v6 l-4 -3 q-5 4 -10 0 z`} className="om-fish" style={{ animationDelay: `${-i * 0.7}s` }} />
          ))}
        </g>
      </svg>
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <p className="flex items-center gap-2 text-sm font-bold"><span className="h-3 w-6 rounded-full bg-[#dc2626]" aria-hidden="true" />{t('visuals.ocean.warm')}</p>
        <p className="flex items-center gap-2 text-sm font-bold"><span className="h-3 w-6 rounded-full bg-[#2563eb]" aria-hidden="true" />{t('visuals.ocean.cold')}</p>
        <p className="text-sm leading-snug">{t('visuals.ocean.fishing')}</p>
        <p className="text-sm leading-snug">{t('visuals.ocean.rainy')}</p>
      </GameWell>
    </div>
  );
}

const TABS = ['waves', 'tides', 'currents'] as const;

/** Seas and oceans in motion: waves from the wind, tides from the Moon, currents from steady winds. */
export default function OceanMotion() {
  const { t } = useTranslation('learn');
  const [tab, setTab] = useState<(typeof TABS)[number]>('waves');
  return (
    <section aria-labelledby="om-title" className="flex flex-col gap-2">
      <style>{motionCss(STYLE)}</style>
      <h3 id="om-title" className="font-display text-base font-extrabold">{t(`visuals.ocean.tabs.${tab}`)}</h3>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="tablist">
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-[40px] rounded-lg px-1 text-xs font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${tab === id ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
          >
            {t(`visuals.ocean.tabs.${id}`)}
          </button>
        ))}
      </div>
      {tab === 'waves' && <Waves />}
      {tab === 'tides' && <Tides />}
      {tab === 'currents' && <Currents />}
    </section>
  );
}
