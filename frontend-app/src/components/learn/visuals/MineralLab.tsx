import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

type Origin = 'inside' | 'outside';
type Group = 'energy' | 'metal' | 'nonMetal';

/** The minerals on the drawing: group, how they form, and where to ring them. */
const MINERALS: { id: string; group: Group; origin: Origin; color: string; cx: number; cy: number; rx: number; ry: number }[] = [
  { id: 'coal', group: 'energy', origin: 'outside', color: '#1f2937', cx: 232, cy: 136, rx: 24, ry: 22 },
  { id: 'oil', group: 'energy', origin: 'outside', color: '#0f172a', cx: 324, cy: 204, rx: 30, ry: 16 },
  { id: 'bauxite', group: 'metal', origin: 'outside', color: '#c2410c', cx: 180, cy: 84, rx: 30, ry: 10 },
  { id: 'titanium', group: 'metal', origin: 'outside', color: '#374151', cx: 272, cy: 100, rx: 14, ry: 8 },
  { id: 'limestone', group: 'nonMetal', origin: 'outside', color: '#e2e8f0', cx: 118, cy: 72, rx: 26, ry: 18 },
  { id: 'apatite', group: 'nonMetal', origin: 'outside', color: '#a78bfa', cx: 118, cy: 142, rx: 26, ry: 8 },
  { id: 'iron', group: 'metal', origin: 'inside', color: '#b45309', cx: 38, cy: 130, rx: 14, ry: 30 },
  { id: 'tin', group: 'metal', origin: 'inside', color: '#cbd5e1', cx: 72, cy: 132, rx: 12, ry: 28 },
];

const GROUND = 'M0 62 L14 40 L26 54 L40 30 L56 52 L70 42 L88 64 L98 52 L106 64 L114 48 L124 62 L134 50 L146 70 L150 76 L210 76 L216 92 L250 94 L262 100 L284 104 L284 240 L0 240 Z';
const SEA = 104;
/** The bowl of old swamp layers that holds the coal seams. */
const BASIN = 'M210 90 L262 98 L276 101 Q280 140 264 166 Q242 180 220 168 Q204 140 210 90 Z';
const SEABED = 'M284 104 L284 240 L360 240 L360 150 L320 146 L296 140 Z';
/** The cap rock that traps oil and gas: a dome under the sea floor. */
const TRAP = 'M290 220 Q324 176 358 220 Z';

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .ml-pulse { animation: ml-pulse 1.8s ease-in-out infinite alternate; }
  .ml-bubble { animation: ml-bubble 2.2s linear infinite; }
  .ml-flare { animation: ml-flare 0.35s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center bottom; }
  .ml-ring { animation: ml-ring 1.5s linear infinite; }
  .ml-veins { animation: ml-veins 2.4s ease-in-out infinite alternate; }
  .ml-bob { animation: ml-bob 3s ease-in-out infinite alternate; }
}
@keyframes ml-pulse { from { opacity: 0.55; } to { opacity: 1; } }
@keyframes ml-bubble { from { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } to { transform: translateY(-96px); opacity: 0; } }
@keyframes ml-flare { from { transform: scale(0.85, 0.8); } to { transform: scale(1.1, 1.15); } }
@keyframes ml-ring { to { stroke-dashoffset: -20; } }
@keyframes ml-veins { from { stroke-opacity: 0.55; } to { stroke-opacity: 1; } }
@keyframes ml-bob { from { transform: translateY(-1px); } to { transform: translateY(1px); } }
`;

/** Where minerals form underground (inside from magma, outside from sediment and weathering), and where Vietnam finds them. */
export default function MineralLab() {
  const { t } = useTranslation('learn');
  const [pick, setPick] = useState('coal');
  const [filter, setFilter] = useState<'all' | Origin>('all');
  const m = MINERALS.find((x) => x.id === pick) ?? MINERALS[0];
  const base = `visuals.minerals.items.${m.id}`;
  const shown = MINERALS.filter((x) => filter === 'all' || x.origin === filter);
  const dim = (o: Origin) => (filter !== 'all' && filter !== o ? 0.3 : 1);

  const chooseFilter = (f: 'all' | Origin) => {
    setFilter(f);
    if (f !== 'all' && m.origin !== f) setPick(MINERALS.find((x) => x.origin === f)!.id);
  };

  return (
    <section aria-labelledby="ml-title" className="flex flex-col gap-2">
      <style>{motionCss(STYLE)}</style>
      <h3 id="ml-title" className="font-display text-base font-extrabold">{t('visuals.minerals.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.minerals.lead')}</p>

      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="group">
        {(['all', 'inside', 'outside'] as const).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => chooseFilter(f)}
            className={`min-h-[40px] rounded-lg px-1 text-xs font-extrabold leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${filter === f ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
          >
            {t(`visuals.minerals.${f}`)}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 360 240" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.minerals.title')}: ${t(`${base}.name`)}`}>
        <defs>
          <linearGradient id="ml-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7cc4f5" />
            <stop offset="1" stopColor="#eef8ff" />
          </linearGradient>
          <linearGradient id="ml-depth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.45" />
          </linearGradient>
          <radialGradient id="ml-magma" cx="0.5" cy="0.4" r="0.6">
            <stop offset="0" stopColor="#fef08a" />
            <stop offset="0.5" stopColor="#f97316" />
            <stop offset="1" stopColor="#991b1b" />
          </radialGradient>
          <clipPath id="ml-ground">
            <path d={GROUND} />
          </clipPath>
          <clipPath id="ml-basin">
            <path d={BASIN} />
          </clipPath>
          <filter id="ml-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <SvgTextures />
        </defs>

        <rect width="360" height="240" fill="url(#ml-sky)" />
        {/* the sea over the continental shelf */}
        <rect x="284" y={SEA} width="76" height="136" fill="url(#tex-sea)" />
        <path d={SEABED} fill="url(#tex-sand)" />
        <path d={SEABED} fill="#78350f" opacity="0.35" />
        {/* oil and gas trapped under a dome of tight rock */}
        <g opacity={dim('outside')}>
          <path d={TRAP} fill="url(#tex-rock)" />
          <path d="M300 220 Q324 190 348 220 Z" fill="#0f172a" />
          <path d="M310 206 Q324 192 338 206 Z" fill="#cbd5e1" opacity="0.8" />
        </g>
        <rect x="284" y="140" width="76" height="100" fill="url(#ml-depth)" />

        {/* the land and what lies beneath it */}
        <path d={GROUND} fill="url(#tex-rock)" />
        <g clipPath="url(#ml-ground)">
          <rect x="0" y="0" width="360" height="240" fill="url(#ml-depth)" />
          <g opacity={dim('outside')}>
            {/* limestone hills, with an apatite layer from an old sea floor below */}
            <path d="M84 40 L152 40 L150 84 Q140 112 118 114 Q98 112 86 100 Z" fill="#e7e5e4" opacity="0.5" />
            <path d="M86 140 Q104 134 120 139 T152 138 L152 146 Q136 148 120 146 T86 148 Z" fill="#a78bfa" opacity="0.85" />
            {/* basalt plateau with a red bauxite crust on top */}
            <rect x="150" y="76" width="64" height="12" fill="url(#tex-soil)" />
            <rect x="150" y="76" width="64" height="12" fill="#c2410c" opacity="0.55" />
            <rect x="150" y="88" width="64" height="60" fill="url(#tex-basalt)" opacity="0.6" />
            {/* coal seams between paler layers of old swamp mud and sand */}
            <g clipPath="url(#ml-basin)">
              <path d={BASIN} fill="url(#tex-sandstone)" opacity="0.75" />
              {[116, 134, 152].map((y, i) => (
                <path key={y} d={`M206 ${y} Q236 ${y - 3 + i} 278 ${y + 2} L278 ${y + 7} Q236 ${y + 4 + i} 206 ${y + 6} Z`} fill="#111827" />
              ))}
            </g>
            {/* a beach of sand with dark titanium grains */}
            <path d="M250 93 L262 99 L284 103 L284 110 L262 106 L250 99 Z" fill="url(#tex-sand)" />
            <g fill="#1f2937">
              {[[256, 98], [262, 101], [268, 103], [274, 104], [279, 106], [265, 104], [271, 106], [259, 100]].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" />
              ))}
            </g>
          </g>
          <g opacity={dim('inside')}>
            {/* granite magma deep under the mountains, with ore veins rising from it */}
            <ellipse cx="54" cy="226" rx="56" ry="26" fill="#f97316" opacity="0.6" filter="url(#ml-glow)" className="ml-pulse" />
            <ellipse cx="54" cy="226" rx="50" ry="22" fill="url(#tex-lava)" />
            <ellipse cx="54" cy="226" rx="50" ry="22" fill="url(#ml-magma)" opacity="0.35" />
            <g fill="none" strokeLinecap="round" className="ml-veins">
              <path d="M36 206 L40 176 L34 150 L40 118 L36 100" stroke="#b45309" strokeWidth="3" />
              <path d="M44 204 L46 182 L52 160" stroke="#b45309" strokeWidth="2" />
              <path d="M70 206 L74 178 L68 150 L74 120 L72 104" stroke="#cbd5e1" strokeWidth="2.6" />
            </g>
          </g>
          {/* grass on the surface */}
          <path d="M150 76 L210 76 L216 92 L250 94 L262 100" fill="none" stroke="url(#tex-grass)" strokeWidth="5" />
        </g>

        {/* a coal mine: headframe over the shaft */}
        <g opacity={dim('outside')}>
          <line x1="244" y1="94" x2="244" y2="160" stroke="#111827" strokeWidth="2" strokeDasharray="3 2" />
          <path d="M238 94 L244 80 L250 94" fill="none" stroke="#7c2d12" strokeWidth="2" />
          <circle cx="244" cy="82" r="2.4" fill="#7c2d12" />
          <TreeSprite cell={47} x={222} y={94} size={13} />
          <TreeSprite cell={48} x={262} y={100} size={11} />
        </g>
        <TreeSprite cell={33} x={170} y={78} size={13} />
        <TreeSprite cell={68} x={18} y={46} size={12} />

        {/* an oil platform drilling through the shelf, with a gas flare */}
        <g opacity={dim('outside')}>
          <line x1="324" y1="96" x2="324" y2="200" stroke="#475569" strokeWidth="2" />
          <g fill="#0f172a">
            {[0, 1, 2].map((i) => (
              <circle key={i} cx="324" cy="196" r="1.8" className="ml-bubble" style={{ animationDelay: `${i * 0.7}s` }} />
            ))}
          </g>
          <g className="ml-bob">
            <rect x="308" y="90" width="32" height="5" fill="#dc2626" />
            <path d="M312 95 L310 108 M336 95 L338 108" stroke="#991b1b" strokeWidth="2" />
            <path d="M318 90 L322 70 L326 90 Z" fill="none" stroke="#475569" strokeWidth="1.4" />
            <line x1="336" y1="90" x2="344" y2="76" stroke="#475569" strokeWidth="1.4" />
            <path d="M344 76 q-3 -5 0 -10 q3 5 0 10 z" fill="#f97316" className="ml-flare" />
          </g>
        </g>

        {/* the selected mineral */}
        <ellipse cx={m.cx} cy={m.cy} rx={m.rx} ry={m.ry} fill="none" stroke="#facc15" strokeWidth="2.5" strokeDasharray="6 4" className="ml-ring" pointerEvents="none" />
      </svg>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('visuals.minerals.title')}>
        {shown.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={pick === x.id}
            onClick={() => setPick(x.id)}
            className={`flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${
              pick === x.id ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'
            }`}
          >
            <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/30" style={{ background: x.color }} aria-hidden="true" />
            {t(`visuals.minerals.items.${x.id}.name`)}
          </button>
        ))}
      </div>
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-display text-base font-extrabold" aria-live="polite">{t(`${base}.name`)}</p>
          <span className="rounded-full bg-[#2b2f45]/10 px-2 py-0.5 text-[11px] font-black">
            {t('visuals.minerals.group')}: {t(`visuals.minerals.groups.${m.group}`)}
          </span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-black ${m.origin === 'inside' ? 'bg-orange-100 text-orange-800' : 'bg-sky-100 text-sky-800'}`}>
            {t(`visuals.minerals.${m.origin}`)}
          </span>
        </div>
        <p className="text-sm leading-snug"><span className="font-black">{t('visuals.minerals.how')}: </span>{t(`${base}.how`)}</p>
        <p className="text-sm leading-snug"><span className="font-black">{t('visuals.minerals.where')}: </span>{t(`${base}.where`)}</p>
        <p className="text-sm leading-snug"><span className="font-black">{t('visuals.minerals.use')}: </span>{t(`${base}.use`)}</p>
      </GameWell>
    </section>
  );
}
