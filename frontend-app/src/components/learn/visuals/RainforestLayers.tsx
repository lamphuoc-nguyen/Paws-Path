import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

const BANDS = [
  { id: 'emergent', y0: 6, y1: 62 },
  { id: 'canopy', y0: 62, y1: 124 },
  { id: 'understory', y0: 124, y1: 198 },
  { id: 'floor', y0: 198, y1: 256 },
] as const;
type BandId = (typeof BANDS)[number]['id'];
const FLOOR = 250;

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .rf-rain { animation: rf-rain 0.9s linear infinite; }
  .rf-mist { animation: rf-mist 12s ease-in-out infinite alternate; }
  .rf-soar { animation: rf-soar 7s ease-in-out infinite alternate; }
  .rf-swing { animation: rf-swing 2.4s ease-in-out infinite alternate; transform-box: view-box; }
  .rf-hop { animation: rf-hop 1.6s ease-in-out infinite; }
  .rf-ring { animation: rf-ring 1.4s linear infinite; }
  .rf-mud { animation: rf-mud 1.6s linear infinite; }
}
@keyframes rf-rain { from { transform: translateY(-14px); opacity: 0; } 30% { opacity: 0.8; } to { transform: translateY(40px); opacity: 0; } }
@keyframes rf-mist { from { transform: translateX(-20px); } to { transform: translateX(20px); } }
@keyframes rf-soar { from { transform: translate(-30px, 4px); } to { transform: translate(30px, -4px); } }
@keyframes rf-swing { from { transform: rotate(-6deg); } to { transform: rotate(6deg); } }
@keyframes rf-hop { 0%, 70%, 100% { transform: translateY(0); } 85% { transform: translateY(-6px); } }
@keyframes rf-ring { to { stroke-dashoffset: -16; } }
@keyframes rf-mud { to { stroke-dashoffset: -20; } }
`;

/** A cut-away of the rainforest's layers, each with its own life; tap a layer to read about it. */
function Layers() {
  const { t } = useTranslation('learn');
  const [pick, setPick] = useState<BandId>('canopy');
  const band = BANDS.find((b) => b.id === pick)!;

  return (
    <section aria-labelledby="rf-layers" className="flex flex-col gap-2">
      <h3 id="rf-layers" className="font-display text-base font-extrabold">{t('visuals.jungle.layersTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.jungle.layersLead')}</p>
      <svg viewBox="0 0 360 256" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.jungle.layersTitle')}: ${t(`visuals.jungle.layers.${pick}.name`)}`}>
        <defs>
          <SvgTextures />
          <linearGradient id="rf-air" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fc9ee" />
            <stop offset="0.3" stopColor="#a7d7a9" />
            <stop offset="0.7" stopColor="#2f5f2c" />
            <stop offset="1" stopColor="#1a3317" />
          </linearGradient>
        </defs>
        <rect width="360" height="256" fill="url(#rf-air)" />
        <g stroke="#e0f2fe" strokeWidth="1" strokeLinecap="round" opacity="0.8">
          {Array.from({ length: 18 }, (_, i) => (
            <line key={i} x1={10 + i * 20} y1="4" x2={8.5 + i * 20} y2="10" className="rf-rain" style={{ animationDelay: `${-(i * 0.11) % 0.9}s` }} />
          ))}
        </g>
        {/* trunks first, so leaves cover them */}
        <g fill="#4a2c17">
          <rect x="66" y="62" width="9" height={FLOOR - 62} />
          <rect x="262" y="58" width="10" height={FLOOR - 58} />
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={14 + i * 37} y="122" width="5" height={FLOOR - 122} opacity="0.85" />
          ))}
        </g>
        {/* lianas hanging from the canopy */}
        <g fill="none" stroke="#5b3a1e" strokeWidth="1.6" opacity="0.85">
          <path d="M40 116 Q30 160 46 200 T40 250" />
          <path d="M150 118 Q170 150 156 190 T166 248" />
          <path d="M318 118 Q300 170 316 214" />
        </g>
        {/* floor: rotting leaves, mushrooms and a frog */}
        <rect x="0" y={FLOOR - 4} width="360" height="10" fill="url(#tex-soil)" />
        <g fill="#7c2d12" opacity="0.8">
          {[[20, 248], [96, 246], [180, 249], [240, 247], [330, 248]].map(([x, y]) => (
            <ellipse key={x} cx={x} cy={y} rx="6" ry="2" />
          ))}
        </g>
        <g>
          <path d="M120 248 L120 240 M128 248 L128 242" stroke="#f5f5f4" strokeWidth="2" />
          <ellipse cx="120" cy="240" rx="5" ry="3" fill="#dc2626" />
          <ellipse cx="128" cy="242" rx="4" ry="2.5" fill="#f97316" />
        </g>
        <g className="rf-hop">
          <ellipse cx="212" cy="244" rx="5" ry="3.5" fill="#2563eb" />
          <circle cx="216" cy="241" r="1.2" fill="#0f172a" />
        </g>
        {/* understory: young trees and a leopard on a branch */}
        {/* young trees stand on the forest floor and reach up into the understory */}
        {[[34, 66], [110, 58], [196, 70], [318, 62]].map(([x, s], i) => (
          <TreeSprite key={x} cell={[44, 49, 37, 17][i]} x={x} y={FLOOR} size={s} />
        ))}
        <path d="M232 168 L292 160" stroke="#4a2c17" strokeWidth="4" strokeLinecap="round" />
        <g>
          <ellipse cx="260" cy="160" rx="16" ry="6" fill="#d97706" />
          <circle cx="276" cy="156" r="5" fill="#d97706" />
          <path d="M244 160 Q236 170 240 178" stroke="#d97706" strokeWidth="2.5" fill="none" />
          {[[254, 158], [262, 161], [268, 157], [258, 163]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" fill="#3f2a1a" />
          ))}
        </g>
        {/* the canopy: a packed roof of crowns */}
        {/* each crown sits on top of its own trunk */}
        {Array.from({ length: 10 }, (_, i) => (
          <TreeSprite key={i} cell={[46, 38, 21, 47, 33, 48][i % 6]} x={16.5 + i * 37} y={126} size={68 + (i % 3) * 4} />
        ))}
        <g className="rf-mist">
          <rect x="-20" y="96" width="400" height="16" fill="#ffffff" opacity="0.25" filter="url(#tx-fluffy)" />
        </g>
        {/* a toucan and a monkey in the canopy */}
        <g>
          <ellipse cx="110" cy="90" rx="6" ry="8" fill="#0f172a" />
          <path d="M114 86 q10 0 12 4 q-6 2 -12 1 z" fill="#f97316" />
          <circle cx="113" cy="85" r="1" fill="#ffffff" />
        </g>
        <g className="rf-swing" style={{ transformOrigin: '204px 82px' }}>
          <line x1="204" y1="82" x2="204" y2="98" stroke="#5b3a1e" strokeWidth="1.5" />
          <circle cx="204" cy="102" r="6" fill="#92400e" />
          <circle cx="204" cy="94" r="4" fill="#a16207" />
          <path d="M209 104 q8 4 4 12" stroke="#92400e" strokeWidth="2" fill="none" />
        </g>
        {/* the emergent giants, and an eagle soaring above */}
        <TreeSprite cell={46} x={70} y={66} size={62} />
        <TreeSprite cell={21} x={267} y={62} size={66} />
        <g className="rf-soar">
          <path d="M168 26 q8 -8 16 0 q8 -8 16 0" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {/* layer bands to tap */}
        <rect x="2" y={band.y0} width="356" height={band.y1 - band.y0} fill="#facc15" opacity="0.12" pointerEvents="none" />
        <rect x="2" y={band.y0} width="356" height={band.y1 - band.y0} fill="none" stroke="#facc15" strokeWidth="2.5" strokeDasharray="6 4" className="rf-ring" pointerEvents="none" />
        {BANDS.map((b) => (
          <g key={b.id} onClick={() => setPick(b.id)} style={{ cursor: 'pointer' }}>
            <rect x="0" y={b.y0} width="360" height={b.y1 - b.y0} fill="transparent" />
            <text x="354" y={b.y0 + 13} fontSize="8.5" fontWeight="900" textAnchor="end" fill="#ffffff" paintOrder="stroke" stroke="#14532d" strokeWidth="2.6">
              {t(`visuals.jungle.layers.${b.id}.name`)}
            </text>
          </g>
        ))}
      </svg>
      <div className="grid grid-cols-4 gap-1" role="group" aria-label={t('visuals.jungle.layersTitle')}>
        {BANDS.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={pick === b.id}
            onClick={() => setPick(b.id)}
            className={`min-h-[40px] rounded-lg px-1 text-[11px] font-extrabold leading-tight ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${pick === b.id ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'}`}
          >
            {t(`visuals.jungle.layers.${b.id}.name`)}
          </button>
        ))}
      </div>
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <p className="font-display text-base font-extrabold" aria-live="polite">{t(`visuals.jungle.layers.${pick}.name`)}</p>
        <p className="text-sm leading-snug">{t(`visuals.jungle.layers.${pick}.text`)}</p>
      </GameWell>
    </section>
  );
}

/** Trees on the hillside, in the order they are cut (so clearing spreads from the river up). */
const HILL_TREES = [
  [300, 152], [272, 142], [246, 134], [318, 158], [222, 124], [196, 116], [288, 148], [170, 106], [260, 140],
  [146, 98], [234, 130], [120, 88], [208, 120], [96, 78], [182, 112], [72, 70], [158, 102], [48, 62],
] as const;
/** Ground height of the slope at x. */
const slopeY = (x: number) => 56 + (x - 30) * 0.34;

/** Cut down the forest on a slope and watch the soil, the river and the wildlife. */
function Clearing() {
  const { t } = useTranslation('learn');
  const [cut, setCut] = useState(0);
  const p = cut / 100;
  const standing = Math.round((1 - p) * HILL_TREES.length);
  const level = p < 0.3 ? 'low' : p < 0.7 ? 'mid' : 'high';
  const meters = { homes: 1 - p, soil: 1 - p * 0.8, carbon: 1 - p };
  const river = `rgb(${Math.round(59 + (146 - 59) * p)}, ${Math.round(130 + (64 - 130) * p)}, ${Math.round(246 + (14 - 246) * p)})`;

  return (
    <section aria-labelledby="rf-cut" className="flex flex-col gap-2">
      <h3 id="rf-cut" className="font-display text-base font-extrabold">{t('visuals.jungle.cutTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.jungle.cutLead')}</p>
      <svg viewBox="0 0 360 180" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.jungle.cutTitle')}: ${t(`visuals.jungle.cutTexts.${level}`)}`}>
        <defs>
          <SvgTextures />
          <linearGradient id="rf-sky2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#94a3b8" />
            <stop offset="1" stopColor="#e2e8f0" />
          </linearGradient>
        </defs>
        <rect width="360" height="180" fill="url(#rf-sky2)" />
        <g fill="#cbd5e1" filter="url(#tx-fluffy)">
          <ellipse cx="120" cy="20" rx="70" ry="12" />
          <ellipse cx="270" cy="16" rx="60" ry="10" />
        </g>
        <g stroke="#1d4ed8" strokeWidth="1.1" strokeLinecap="round">
          {Array.from({ length: 18 }, (_, i) => (
            <line key={i} x1={20 + i * 19} y1="30" x2={18.5 + i * 19} y2="37" className="rf-rain" style={{ animationDelay: `${-(i * 0.13) % 0.9}s` }} />
          ))}
        </g>
        {/* the slope down to the river */}
        <path d={`M0 180 L0 ${slopeY(0)} L330 ${slopeY(330)} L360 ${slopeY(330)} L360 180 Z`} fill="url(#tex-soil)" />
        <path d={`M0 ${slopeY(0)} L330 ${slopeY(330)}`} stroke="url(#tex-grass)" strokeWidth="6" opacity={1 - p * 0.7} />
        <rect x="320" y={slopeY(330) - 2} width="40" height={180 - slopeY(330)} fill={river} />
        {/* soil washing down the slope once the trees are gone */}
        {p > 0.15 && (
          <g stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" fill="none" opacity={Math.min(1, p * 1.4)}>
            {Array.from({ length: Math.round(p * 8) }, (_, i) => {
              const x = 40 + i * 34;
              return <path key={i} d={`M${x} ${slopeY(x) + 4} L${x + 26} ${slopeY(x + 26) + 6}`} strokeDasharray="4 6" className="rf-mud" />;
            })}
          </g>
        )}
        {/* stumps for the cut trees, crowns for the rest */}
        {HILL_TREES.map(([x], i) =>
          i < HILL_TREES.length - standing ? (
            <rect key={x} x={x - 2} y={slopeY(x) - 4} width="4" height="5" fill="#78350f" />
          ) : (
            <TreeSprite key={x} cell={[37, 44, 46, 33][i % 4]} x={x} y={slopeY(x) + 1} size={26 + (i % 3) * 4} />
          ),
        )}
      </svg>
      <label className="flex flex-col gap-1 text-xs font-black text-[#4a4f68]">
        {t('visuals.jungle.cut')}: {cut}%
        <input type="range" min={0} max={100} step={5} value={cut} onChange={(e) => setCut(Number(e.target.value))} className="w-full accent-[#92400e]" aria-valuetext={`${cut}%`} />
      </label>
      <GameWell className="flex flex-col gap-1.5 px-3 py-2">
        {(Object.keys(meters) as (keyof typeof meters)[]).map((k) => (
          <div key={k} className="grid grid-cols-[minmax(0,10rem)_1fr] items-center gap-2 text-xs font-bold">
            <span>{t(`visuals.jungle.meters.${k}`)}</span>
            <span className="h-3 overflow-hidden rounded-full bg-[#e2e8f0]">
              <span className="block h-full rounded-full bg-[#16a34a] transition-[width] duration-300" style={{ width: `${meters[k] * 100}%` }} />
            </span>
          </div>
        ))}
        <p className="text-sm leading-snug" aria-live="polite">{t(`visuals.jungle.cutTexts.${level}`)}</p>
      </GameWell>
    </section>
  );
}

/** Tropical rainforests: their layers of life, and what clearing them does. */
export default function RainforestLayers() {
  return (
    <div className="flex flex-col gap-4">
      <style>{motionCss(STYLE)}</style>
      <Layers />
      <Clearing />
    </div>
  );
}
