import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

const LAYERS = [
  { id: 'humus', y0: 38, y1: 84, tint: '#2b1a0e', alpha: 0.55 },
  { id: 'accumulation', y0: 84, y1: 142, tint: '#b45309', alpha: 0.35 },
  { id: 'parent', y0: 142, y1: 216, tint: '#000000', alpha: 0 },
] as const;
type LayerId = (typeof LAYERS)[number]['id'];

const MIX = [
  { id: 'minerals', share: 45, colour: '#b45309' },
  { id: 'water', share: 25, colour: '#3b82f6' },
  { id: 'air', share: 25, colour: '#cbd5e1' },
  { id: 'organic', share: 5, colour: '#3f2a1a' },
] as const;
/** Where each slice of the composition donut starts (pathLength 100, so shares are percentages). */
const MIX_START = MIX.map((_, i) => MIX.slice(0, i).reduce((sum, m) => sum + m.share, 0));

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .sp-worm { animation: sp-worm 3.6s ease-in-out infinite alternate; }
  .sp-ring { animation: sp-ring 1.4s linear infinite; }
  .sp-slice { animation: sp-slice 1s ease-out both; }
  .sp-fall { animation: sp-fall 1s linear infinite; }
  .sp-grow { transition: height 0.4s ease, y 0.4s ease; }
}
@keyframes sp-worm { from { transform: translateX(-10px); } to { transform: translateX(14px); } }
@keyframes sp-ring { to { stroke-dashoffset: -16; } }
@keyframes sp-slice { from { stroke-dasharray: 0 100; } }
@keyframes sp-fall { from { transform: translateY(-12px); opacity: 0; } 30% { opacity: 1; } to { transform: translateY(40px); opacity: 0; } }
`;

/** A soil pit with its layers, and a chart of what soil is made of. */
function Pit() {
  const { t } = useTranslation('learn');
  const [pick, setPick] = useState<LayerId>('humus');
  const sel = LAYERS.find((l) => l.id === pick)!;

  return (
    <section aria-labelledby="sp-pit" className="flex flex-col gap-2">
      <h3 id="sp-pit" className="font-display text-base font-extrabold">{t('visuals.soil.pitTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.soil.pitLead')}</p>
      <svg viewBox="0 0 360 218" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.soil.pitTitle')}: ${t(`visuals.soil.layers.${pick}.name`)}`}>
        <defs>
          <SvgTextures />
          <linearGradient id="sp-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7cc4f5" />
            <stop offset="1" stopColor="#eef8ff" />
          </linearGradient>
        </defs>
        <rect width="360" height="40" fill="url(#sp-sky)" />
        {LAYERS.map((l) => (
          <g key={l.id} onClick={() => setPick(l.id)} style={{ cursor: 'pointer' }}>
            <rect x="0" y={l.y0} width="360" height={l.y1 - l.y0} fill={l.id === 'parent' ? 'url(#tex-rock)' : 'url(#tex-soil)'} />
            <rect x="0" y={l.y0} width="360" height={l.y1 - l.y0} fill={l.tint} opacity={l.alpha} />
          </g>
        ))}
        {/* broken pieces of the parent rock, smaller toward the top */}
        <g fill="url(#tex-rock)" stroke="#44403c" strokeOpacity="0.5">
          {[[30, 128, 9], [80, 134, 7], [140, 126, 8], [210, 132, 10], [270, 128, 7], [330, 134, 9], [60, 154, 13], [180, 150, 15], [300, 156, 14]].map(([x, y, r]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r * 0.7} />
          ))}
        </g>
        <path d="M40 176 L70 200 M150 168 L170 212 M260 172 L240 210" stroke="#292524" strokeOpacity="0.4" strokeWidth="1.5" />
        {/* grass, a tree and its roots */}
        <rect x="0" y="34" width="360" height="7" fill="url(#tex-grass)" />
        <g stroke="#78350f" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.75">
          <path d="M96 40 Q92 60 80 76 Q70 92 72 110" />
          <path d="M100 40 Q104 62 116 78 Q124 96 120 118" />
          <path d="M98 42 L98 92" />
          <path d="M260 40 Q256 52 248 62 M264 40 Q270 54 278 60" strokeWidth="1.3" />
        </g>
        <TreeSprite cell={37} x={98} y={41} size={40} />
        <TreeSprite cell={49} x={262} y={41} size={22} />
        {/* an earthworm and leaf litter in the humus */}
        <g className="sp-worm">
          <path d="M180 62 q6 -5 12 0 t12 0 t12 0" fill="none" stroke="#f472b6" strokeWidth="3.5" strokeLinecap="round" />
        </g>
        <g fill="#a16207" opacity="0.7">
          {[[30, 46], [150, 48], [220, 50], [320, 46]].map(([x, y]) => (
            <ellipse key={x} cx={x} cy={y} rx="5" ry="2" transform={`rotate(20 ${x} ${y})`} />
          ))}
        </g>
        <rect x="2" y={sel.y0 + 2} width="356" height={sel.y1 - sel.y0 - 4} fill="none" stroke="#facc15" strokeWidth="2.5" strokeDasharray="6 4" className="sp-ring" pointerEvents="none" />
        <g fontSize="8" fontWeight="900" fill="#ffffff" paintOrder="stroke" stroke="#1c1917" strokeWidth="2.5">
          {LAYERS.map((l) => (
            <text key={l.id} x="352" y={(l.y0 + l.y1) / 2 + 3} textAnchor="end">{t(`visuals.soil.layers.${l.id}.name`)}</text>
          ))}
        </g>
      </svg>
      <div className="grid grid-cols-3 gap-1" role="group" aria-label={t('visuals.soil.pitTitle')}>
        {LAYERS.map((l) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={pick === l.id}
            onClick={() => setPick(l.id)}
            className={`min-h-[40px] rounded-lg px-1 text-[11px] font-extrabold leading-tight ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${pick === l.id ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'}`}
          >
            {t(`visuals.soil.layers.${l.id}.name`)}
          </button>
        ))}
      </div>
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <p className="font-display text-base font-extrabold" aria-live="polite">{t(`visuals.soil.layers.${pick}.name`)}</p>
        <p className="text-sm leading-snug">{t(`visuals.soil.layers.${pick}.text`)}</p>
      </GameWell>

      <h3 className="font-display text-base font-extrabold">{t('visuals.soil.mixTitle')}</h3>
      <div className="flex items-center gap-3">
        <svg viewBox="0 0 100 100" className="h-28 w-28 shrink-0" role="img" aria-label={t('visuals.soil.mixTitle')}>
          <circle cx="50" cy="50" r="34" fill="none" stroke="#e2e8f0" strokeWidth="18" />
          {MIX.map((m, i) => {
            const offset = -MIX_START[i];
            return <circle key={m.id} cx="50" cy="50" r="34" fill="none" stroke={m.colour} strokeWidth="18" pathLength={100} strokeDasharray={`${m.share} ${100 - m.share}`} strokeDashoffset={offset} transform="rotate(-90 50 50)" className="sp-slice" />;
          })}
        </svg>
        <ul className="flex flex-col gap-1 text-sm font-bold">
          {MIX.map((m) => (
            <li key={m.id} className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm ring-1 ring-black/20" style={{ background: m.colour }} aria-hidden="true" />
              {t(`visuals.soil.mix.${m.id}`)}
            </li>
          ))}
        </ul>
      </div>
      <p className="text-xs leading-snug text-[#4a4f68]">{t('visuals.soil.mixNote')}</p>
    </section>
  );
}

const COLOURS = { hotBasalt: '#9a3412', hotGranite: '#d97706', coldBasalt: '#57534e', coldGranite: '#a8a29e' } as const;

/** Pick a parent rock and a climate, let time pass, and see what soil forms. */
function MakeSoil() {
  const { t } = useTranslation('learn');
  const [rock, setRock] = useState<'basalt' | 'granite'>('basalt');
  const [climate, setClimate] = useState<'hot' | 'cold'>('hot');
  const [time, setTime] = useState(70);
  const key = `${climate}${rock === 'basalt' ? 'Basalt' : 'Granite'}` as keyof typeof COLOURS;
  const depth = (time / 100) * (climate === 'hot' ? 92 : 28);
  const top = 50;

  const pill = (on: boolean) =>
    `min-h-[38px] rounded-lg px-1 text-xs font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${on ? 'bg-white shadow' : 'text-[#4a4f68]'}`;

  return (
    <section aria-labelledby="sp-make" className="flex flex-col gap-2">
      <h3 id="sp-make" className="font-display text-base font-extrabold">{t('visuals.soil.makeTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.soil.makeLead')}</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-black text-[#4a4f68]">{t('visuals.soil.rock')}</span>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="group" aria-label={t('visuals.soil.rock')}>
            {(['basalt', 'granite'] as const).map((r) => (
              <button key={r} type="button" aria-pressed={rock === r} onClick={() => setRock(r)} className={pill(rock === r)}>
                {t(`visuals.soil.rocks.${r}`)}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-black text-[#4a4f68]">{t('visuals.soil.climate')}</span>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="group" aria-label={t('visuals.soil.climate')}>
            {(['hot', 'cold'] as const).map((c) => (
              <button key={c} type="button" aria-pressed={climate === c} onClick={() => setClimate(c)} className={pill(climate === c)}>
                {t(`visuals.soil.climates.${c}`)}
              </button>
            ))}
          </div>
        </div>
      </div>
      <svg viewBox="0 0 360 170" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.soil.makeTitle')}: ${t(`visuals.soil.results.${key}.name`)}`}>
        <defs>
          <SvgTextures />
          <linearGradient id="sp-sky2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={climate === 'hot' ? '#7cc4f5' : '#a5b4c8'} />
            <stop offset="1" stopColor={climate === 'hot' ? '#eef8ff' : '#e2e8f0'} />
          </linearGradient>
        </defs>
        <rect width="360" height={top} fill="url(#sp-sky2)" />
        {/* rain in the hot, wet climate; snow in the cold */}
        <g stroke={climate === 'hot' ? '#3b82f6' : 'none'} fill={climate === 'hot' ? 'none' : '#ffffff'} strokeWidth="1.2" strokeLinecap="round">
          {Array.from({ length: 14 }, (_, i) =>
            climate === 'hot' ? (
              <line key={i} x1={14 + i * 25} y1="6" x2={12.5 + i * 25} y2="13" className="sp-fall" style={{ animationDelay: `${-(i * 0.13) % 1}s` }} />
            ) : (
              <circle key={i} cx={14 + i * 25} cy="8" r="1.6" className="sp-fall" style={{ animationDelay: `${-(i * 0.13) % 1}s`, animationDuration: '2.4s' }} />
            ),
          )}
        </g>
        {/* the parent rock, then the soil growing down into it */}
        <rect x="0" y={top} width="360" height={170 - top} fill={rock === 'basalt' ? 'url(#tex-basalt)' : 'url(#tex-concrete)'} />
        {rock === 'granite' && (
          <g fill="#f8fafc" opacity="0.5">
            {Array.from({ length: 40 }, (_, i) => (
              <circle key={i} cx={(i * 97.3) % 360} cy={top + 6 + ((i * 53.7) % 112)} r={1 + (i % 3) * 0.5} />
            ))}
          </g>
        )}
        <rect x="0" y={top} width="360" height={depth} fill="url(#tex-soil)" className="sp-grow" />
        <rect x="0" y={top} width="360" height={depth} fill={COLOURS[key]} opacity="0.55" className="sp-grow" />
        <line x1="0" x2="360" y1={top + depth} y2={top + depth} stroke="#1c1917" strokeOpacity="0.3" strokeDasharray="4 3" />
        <rect x="0" y={top - 4} width="360" height="6" fill={climate === 'hot' ? 'url(#tex-grass)' : 'url(#tex-tundra)'} />
        {/* what grows on it */}
        {time > 15 &&
          (climate === 'hot'
            ? [[40, 30], [110, 36], [190, 32], [270, 38], [330, 28]].map(([x, s], i) => <TreeSprite key={x} cell={[37, 44, 33, 49, 22][i]} x={x} y={top} size={(s * time) / 100 + 8} />)
            : [[60, 18], [170, 22], [290, 16]].map(([x, s]) => <TreeSprite key={x} cell={68} x={x} y={top} size={(s * time) / 100 + 6} />))}
      </svg>
      <label className="flex flex-col gap-1 text-xs font-black text-[#4a4f68]">
        {t('visuals.soil.time')}
        <input type="range" min={0} max={100} value={time} onChange={(e) => setTime(Number(e.target.value))} className="w-full accent-[#9a3412]" aria-valuetext={`${time}%`} />
        <span className="flex justify-between font-bold">
          <span>{t('visuals.soil.start')}</span>
          <span>{t('visuals.soil.end')}</span>
        </span>
      </label>
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <p className="font-display text-base font-extrabold" aria-live="polite">{t(`visuals.soil.results.${key}.name`)}</p>
        <p className="text-sm leading-snug">{t(`visuals.soil.results.${key}.text`)}</p>
      </GameWell>
    </section>
  );
}

/** Soils: the layers and parts of soil, and how rock and climate make different soils. */
export default function SoilProfile() {
  return (
    <div className="flex flex-col gap-4">
      <style>{motionCss(STYLE)}</style>
      <Pit />
      <MakeSoil />
    </div>
  );
}
