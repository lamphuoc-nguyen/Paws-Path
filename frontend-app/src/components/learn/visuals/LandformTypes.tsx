import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

const SEA = 172;
/** Each landform's stretch of the panorama, its top for the measuring tape, its foot, and example heights (m). */
const ITEMS = [
  { id: 'plain', x0: 40, x1: 112, topX: 80, topY: 164, baseY: 168, abs: 40, rel: 10 },
  { id: 'hill', x0: 112, x1: 182, topX: 150, topY: 128, baseY: 160, abs: 350, rel: 170 },
  { id: 'plateau', x0: 182, x1: 262, topX: 224, topY: 109, baseY: 158, abs: 1200, rel: 800 },
  { id: 'mountain', x0: 262, x1: 360, topX: 316, topY: 36, baseY: 150, abs: 2800, rel: 1900 },
] as const;
type ItemId = (typeof ITEMS)[number]['id'];

const LAND =
  `M40 ${SEA} L40 166 L112 164 ` +
  // two rounded hills
  'Q124 160 134 140 Q150 120 164 142 Q170 152 182 160 ' +
  // the plateau, with wall-like sides and a flat top
  'L186 158 L192 114 L198 110 L250 109 L256 113 L260 156 L262 154 ' +
  // the mountains
  'L280 110 L296 70 L316 36 L330 64 L340 54 L352 92 L360 120 L360 190 L40 190 Z';

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .lt-cloud { animation: lt-cloud 14s ease-in-out infinite alternate; }
  .lt-flow { animation: lt-flow 1.8s linear infinite; }
  .lt-pick { animation: lt-pick 1.4s linear infinite; }
  .lt-draw { animation: lt-draw 0.7s ease-out both; }
}
@keyframes lt-cloud { from { transform: translateX(-14px); } to { transform: translateX(14px); } }
@keyframes lt-flow { to { stroke-dashoffset: -20; } }
@keyframes lt-pick { to { stroke-dashoffset: -16; } }
@keyframes lt-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
`;

/** A tape from y0 up to y1 at x, with a label. */
function Tape({ x, y0, y1, colour, label, side }: { x: number; y0: number; y1: number; colour: string; label: string; side: 'left' | 'right' }) {
  return (
    <g>
      <line x1={x} x2={x} y1={y0} y2={y1} stroke={colour} strokeWidth="2.5" pathLength={1} strokeDasharray="1" className="lt-draw" />
      <line x1={x - 4} x2={x + 4} y1={y0} y2={y0} stroke={colour} strokeWidth="2" />
      <line x1={x - 4} x2={x + 4} y1={y1} y2={y1} stroke={colour} strokeWidth="2" />
      <text
        x={x + (side === 'right' ? 6 : -6)}
        y={(y0 + y1) / 2 + 3}
        fontSize="8"
        fontWeight="900"
        fill={colour}
        textAnchor={side === 'right' ? 'start' : 'end'}
        paintOrder="stroke"
        stroke="#ffffff"
        strokeWidth="2.5"
      >
        {label}
      </text>
    </g>
  );
}

/** Mountains, hills, plateaus and plains side by side, with absolute and relative height. */
export default function LandformTypes() {
  const { t, i18n } = useTranslation('learn');
  const [pick, setPick] = useState<ItemId>('mountain');
  const [measure, setMeasure] = useState(false);
  const it = ITEMS.find((i) => i.id === pick)!;
  const base = `visuals.landtypes.items.${pick}`;
  const fmt = (n: number) => n.toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US');

  return (
    <section aria-labelledby="lt-title" className="flex flex-col gap-2">
      <style>{motionCss(STYLE)}</style>
      <h3 id="lt-title" className="font-display text-base font-extrabold">{t('visuals.landtypes.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.landtypes.lead')}</p>
      <svg viewBox="0 0 360 200" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.landtypes.title')}: ${t(`${base}.name`)}`}>
        <defs>
          <SvgTextures />
          <linearGradient id="lt-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7cc4f5" />
            <stop offset="1" stopColor="#eef8ff" />
          </linearGradient>
          <clipPath id="lt-land">
            <path d={LAND} />
          </clipPath>
        </defs>
        <rect width="360" height="200" fill="url(#lt-sky)" />
        <g fill="#ffffff" opacity="0.9" filter="url(#tx-fluffy)" className="lt-cloud">
          <ellipse cx="90" cy="40" rx="38" ry="9" />
          <ellipse cx="236" cy="28" rx="44" ry="10" />
        </g>
        {/* the sea on the left, at sea level */}
        <rect x="0" y={SEA - 6} width="48" height="40" fill="url(#tex-sea)" />
        {/* the land, then each landform's own skin */}
        <path d={LAND} fill="url(#tex-soil)" />
        <g clipPath="url(#lt-land)">
          <rect x="40" y="150" width="72" height="40" fill="url(#tex-grass)" />
          <rect x="40" y="163" width="72" height="4" fill="#84cc16" opacity="0.6" />
          <rect x="112" y="110" width="70" height="60" fill="url(#tex-grass)" />
          <rect x="186" y="116" width="76" height="50" fill="url(#tex-sandstone)" opacity="0.7" />
          <rect x="186" y="104" width="76" height="12" fill="url(#tex-grass)" />
          <path d="M188 130 L260 130 M187 144 L260 144" stroke="#7c2d12" strokeOpacity="0.25" />
          <rect x="262" y="30" width="98" height="140" fill="url(#tex-rock)" />
          <path d="M306 54 L316 36 L326 52 L320 50 L316 56 L312 50 Z M334 62 L340 54 L346 66 Z" fill="#f8fafc" />
        </g>
        {/* a river winding across the plain to the sea */}
        <path d="M112 166 Q90 168 72 166 T40 169" fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
        <path d="M112 166 Q90 168 72 166 T40 169" fill="none" stroke="#dbeafe" strokeWidth="1" strokeDasharray="3 7" className="lt-flow" />
        <TreeSprite cell={44} x={138} y={140} size={14} />
        <TreeSprite cell={49} x={158} y={136} size={12} />
        <TreeSprite cell={37} x={172} y={154} size={12} />
        <TreeSprite cell={33} x={208} y={111} size={12} />
        <TreeSprite cell={47} x={226} y={111} size={11} />
        <TreeSprite cell={33} x={242} y={111} size={11} />
        <TreeSprite cell={68} x={284} y={101} size={12} />
        <TreeSprite cell={68} x={292} y={81} size={10} />
        <TreeSprite cell={17} x={58} y={166} size={11} />
        <line x1="0" x2="360" y1={SEA} y2={SEA} stroke="#0369a1" strokeWidth="1" strokeDasharray="4 3" />
        <text x="4" y={SEA + 12} fontSize="7.5" fontWeight="900" fill="#ffffff" paintOrder="stroke" stroke="#0c4a6e" strokeWidth="2">{t('visuals.landtypes.seaLevel')}</text>

        {/* the chosen landform */}
        <rect x={it.x0} y="10" width={it.x1 - it.x0} height={SEA - 6} fill="#facc15" opacity="0.1" />
        <rect x={it.x0} y="10" width={it.x1 - it.x0} height={SEA - 6} fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="5 3" className="lt-pick" />
        {measure && (
          <g key={pick}>
            <line x1={it.topX - 26} x2={it.topX + 26} y1={it.baseY} y2={it.baseY} stroke="#7c2d12" strokeDasharray="3 2" />
            <Tape x={it.topX - (pick === 'mountain' ? 22 : 16)} y0={SEA} y1={it.topY} colour="#1d4ed8" label={t('visuals.landtypes.absolute', { m: fmt(it.abs) })} side="left" />
            <Tape x={it.topX + (pick === 'mountain' ? 18 : 16)} y0={it.baseY} y1={it.topY} colour="#b91c1c" label={t('visuals.landtypes.relative', { m: fmt(it.rel) })} side={pick === 'mountain' ? 'left' : 'right'} />
          </g>
        )}
        {/* tap areas */}
        {ITEMS.map((i) => (
          <rect key={i.id} x={i.x0} y="10" width={i.x1 - i.x0} height="180" fill="transparent" style={{ cursor: 'pointer' }} onClick={() => setPick(i.id)} aria-hidden="true" />
        ))}
        <text x="356" y="196" fontSize="6.5" fontWeight="700" fill="#ffffff" textAnchor="end" paintOrder="stroke" stroke="#1f2937" strokeWidth="2">{t('visuals.landtypes.notToScale')}</text>
      </svg>
      <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="group">
        {ITEMS.map((i) => (
          <button
            key={i.id}
            type="button"
            aria-pressed={pick === i.id}
            onClick={() => setPick(i.id)}
            className={`min-h-[40px] rounded-lg px-1 text-xs font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${pick === i.id ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
          >
            {t(`visuals.landtypes.items.${i.id}.name`)}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-sm font-bold">
        <input type="checkbox" checked={measure} onChange={(e) => setMeasure(e.target.checked)} className="h-5 w-5 accent-[#1d4ed8]" />
        {t('visuals.landtypes.measure')}
      </label>
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <p className="font-display text-base font-extrabold" aria-live="polite">{t(`${base}.name`)}</p>
        <p className="text-sm font-black">{t(`${base}.rule`)}</p>
        <p className="text-sm leading-snug">{t(`${base}.look`)}</p>
        <p className="text-xs font-bold text-[#4a4f68]">{t(`${base}.example`)}</p>
      </GameWell>
    </section>
  );
}
