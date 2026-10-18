import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures from './SvgTextures';
import { motionCss } from './motion';

/** Parts to tap, and where to ring them on the drawing. */
const PARTS = [
  { id: 'sheet', cx: 92, cy: 104, rx: 64, ry: 26 },
  { id: 'rock', cx: 100, cy: 204, rx: 76, ry: 16 },
  { id: 'shelf', cx: 252, cy: 148, rx: 34, ry: 11 },
  { id: 'iceberg', cx: 310, cy: 156, rx: 22, ry: 24 },
  { id: 'wind', cx: 140, cy: 72, rx: 44, ry: 14 },
  { id: 'life', cx: 214, cy: 132, rx: 16, ry: 8 },
] as const;
type PartId = (typeof PARTS)[number]['id'];

const SEA_Y = 152;
/** The ice sheet: high in the middle (left), thinning to the coast, then floating out as a shelf. */
const SHEET = 'M0 52 C60 50 120 64 168 96 C190 112 206 130 222 142 L286 144 L286 160 L222 162 C214 170 200 176 180 178 L0 178 Z';
const SHEET_WARM = 'M0 54 C60 52 120 68 166 100 C188 116 204 132 220 144 L270 146 L270 160 L220 163 C212 170 198 176 180 178 L0 178 Z';
const ROCK = 'M0 176 C40 182 90 174 140 180 C170 184 196 180 222 166 L232 240 L0 240 Z';

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .il-aurora { animation: il-aurora 7s ease-in-out infinite alternate; }
  .il-snow { animation: il-snow 4s linear infinite; }
  .il-wind { animation: il-wind 2.2s linear infinite; }
  .il-flow { animation: il-flow 3s linear infinite; }
  .il-bob { animation: il-bob 3.4s ease-in-out infinite alternate; }
  .il-calve { animation: il-calve 3.2s ease-in-out both; }
  .il-ring { animation: il-ring 1.5s linear infinite; }
  .il-waddle { animation: il-waddle 0.6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center bottom; }
  .il-sea { transition: transform 1.4s ease; }
}
@keyframes il-aurora { from { transform: translateX(-10px) skewX(-4deg); opacity: 0.45; } to { transform: translateX(10px) skewX(4deg); opacity: 0.85; } }
@keyframes il-snow { from { transform: translate(0, -10px); opacity: 0; } 20% { opacity: 1; } to { transform: translate(18px, 60px); opacity: 0; } }
@keyframes il-wind { from { stroke-dashoffset: 0; opacity: 0; } 20% { opacity: 0.9; } to { stroke-dashoffset: -60; opacity: 0; } }
@keyframes il-flow { to { stroke-dashoffset: -16; } }
@keyframes il-bob { from { transform: translateY(-1.5px); } to { transform: translateY(1.5px); } }
@keyframes il-calve { 0% { transform: translate(0, 0) rotate(0deg); } 35% { transform: translate(3px, 3px) rotate(6deg); } 100% { transform: translate(26px, 6px) rotate(2deg); } }
@keyframes il-ring { to { stroke-dashoffset: -20; } }
@keyframes il-waddle { from { transform: rotate(-6deg); } to { transform: rotate(6deg); } }
`;

const FLAKES = Array.from({ length: 12 }, (_, i) => ({ x: 6 + i * 13, delay: ((i * 7) % 12) / 3 }));
const PENGUINS = [204, 210, 216, 222];

/** One small pixel-style penguin standing with its feet at (x, y). */
function Penguin({ x, y, delay }: { x: number; y: number; delay: number }) {
  return (
    <g className="il-waddle" style={{ animationDelay: `${delay}s` }}>
      <ellipse cx={x} cy={y - 3.6} rx="2.3" ry="3.6" fill="#111827" />
      <ellipse cx={x + 0.6} cy={y - 3} rx="1.3" ry="2.6" fill="#f8fafc" />
      <circle cx={x} cy={y - 6.6} r="1.5" fill="#111827" />
      <path d={`M${x + 1.2} ${y - 6.8} l1.6 0.5 l-1.6 0.4 z`} fill="#f59e0b" />
    </g>
  );
}

/** A slice through Antarctica: tap its parts, then compare today with a warmer world. */
export default function IceLab() {
  const { t } = useTranslation('learn');
  const [part, setPart] = useState<PartId>('sheet');
  const [warm, setWarm] = useState(false);
  const ring = PARTS.find((p) => p.id === part) ?? PARTS[0];
  const stage = warm ? 'warmer' : 'today';

  return (
    <div className="flex flex-col gap-3">
      <style>{motionCss(STYLE)}</style>
      <section aria-labelledby="il-title" className="flex flex-col gap-2">
        <h3 id="il-title" className="font-display text-base font-extrabold">{t('visuals.ice.title')}</h3>
        <p className="text-sm leading-snug">{t('visuals.ice.lead')}</p>

        <svg viewBox="0 0 340 240" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.ice.title')}: ${t(`visuals.ice.${stage}.name`)}`}>
          <defs>
            <linearGradient id="il-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0b1a3a" />
              <stop offset="0.55" stopColor="#3d5a8a" />
              <stop offset="1" stopColor="#c8d9ee" />
            </linearGradient>
            <linearGradient id="il-ice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.5" />
              <stop offset="0.5" stopColor="#7dd3fc" stopOpacity="0.25" />
              <stop offset="1" stopColor="#1e40af" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="il-deep" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0c4a6e" stopOpacity="0.1" />
              <stop offset="1" stopColor="#0c1f3a" stopOpacity="0.75" />
            </linearGradient>
            <linearGradient id="il-aurora-g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a7f3d0" stopOpacity="0" />
              <stop offset="0.5" stopColor="#34d399" stopOpacity="0.7" />
              <stop offset="1" stopColor="#34d399" stopOpacity="0" />
            </linearGradient>
            <filter id="il-soft" x="-10%" y="-50%" width="120%" height="200%">
              <feGaussianBlur stdDeviation="3.5" />
            </filter>
            <clipPath id="il-sheet-clip">
              <path d={warm ? SHEET_WARM : SHEET} />
            </clipPath>
            <SvgTextures />
          </defs>

          {/* polar sky with the southern lights */}
          <rect width="340" height="240" fill="url(#il-sky)" />
          <g className="il-aurora" filter="url(#il-soft)" opacity="0.7">
            <path d="M20 34 C80 8 140 38 200 14 S300 24 330 6 L330 26 C300 42 250 26 200 36 S80 32 20 50 Z" fill="url(#il-aurora-g)" />
          </g>
          <g fill="#ffffff" opacity="0.8">
            {[[300, 70], [270, 30], [180, 36], [40, 22], [120, 14]].map(([sx, sy]) => (
              <circle key={sx} cx={sx} cy={sy} r="0.9" />
            ))}
          </g>

          {/* the sea, with its level rising a little in a warmer world */}
          <g className="il-sea" style={{ transform: `translateY(${warm ? -4 : 0}px)` }}>
            <rect x="180" y={SEA_Y} width="160" height={240 - SEA_Y + 6} fill="url(#tex-sea)" />
            <rect x="180" y={SEA_Y} width="160" height={240 - SEA_Y + 6} fill="url(#il-deep)" />
            <line x1="180" x2="340" y1={SEA_Y} y2={SEA_Y} stroke="#e0f2fe" strokeWidth="1" strokeDasharray="4 3" />
            <text x="336" y={SEA_Y + 9} textAnchor="end" fontSize="7" fontWeight="900" fill="#e0f2fe" stroke="#0c4a6e" strokeWidth="2" paintOrder="stroke">
              {t('visuals.ice.sea')}{warm ? ' ↑' : ''}
            </text>
          </g>

          {/* bedrock, pushed down by the weight of the ice */}
          <path d={ROCK} fill="url(#tex-rock)" />
          <path d={ROCK} fill="#1f2937" opacity="0.45" />

          {/* the ice sheet and shelf, with yearly layers and the slow flow towards the sea */}
          <path d={warm ? SHEET_WARM : SHEET} fill="url(#tex-ice)" />
          <path d={warm ? SHEET_WARM : SHEET} fill="url(#il-ice)" />
          <g clipPath="url(#il-sheet-clip)">
            <g fill="none" stroke="#1e3a8a" strokeOpacity="0.18" strokeWidth="1">
              <path d="M0 80 C70 80 130 92 180 120 L300 152" />
              <path d="M0 110 C70 110 140 118 190 138 L300 156" />
              <path d="M0 145 C80 145 150 150 200 158" />
            </g>
            <g fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.2" strokeDasharray="4 4" strokeLinecap="round" className="il-flow">
              <path d="M20 96 C80 98 130 108 176 128" />
              <path d="M40 132 C100 134 150 140 200 152" />
            </g>
            <rect x="0" y="40" width="340" height="18" fill="url(#tex-snow)" opacity="0.9" />
          </g>

          {/* warmer: meltwater ponds and a crack, and a new iceberg breaking away */}
          {warm && (
            <g>
              <ellipse cx="246" cy="146.5" rx="8" ry="1.6" fill="#38bdf8" opacity="0.85" />
              <ellipse cx="214" cy="140" rx="6" ry="1.4" fill="#38bdf8" opacity="0.85" />
              <path d="M262 145 l-3 5 l3 4 l-2 6" fill="none" stroke="#1e3a8a" strokeWidth="1.2" />
              {/* resting where the animation ends, so the still frame shows it drifting away */}
              <g className="il-calve" style={{ transformBox: 'view-box', transformOrigin: '272px 160px', transform: 'translate(26px, 6px) rotate(2deg)' }}>
                <g className="il-bob">
                  <path d="M270 144 L286 144 L286 160 L270 160 Z" fill="url(#tex-ice)" />
                  <path d="M270 144 L286 144 L286 160 L270 160 Z" fill="url(#il-ice)" />
                </g>
              </g>
            </g>
          )}

          {/* an iceberg: only a small part shows above the water */}
          <g className="il-bob">
            <path d="M298 142 L308 134 L318 138 L324 150 L294 150 Z" fill="url(#tex-ice)" />
            <path d="M298 142 L308 134 L318 138 L324 150 L294 150 Z" fill="url(#il-ice)" />
            <path d="M296 152 L322 152 L326 172 L314 186 L302 184 L292 168 Z" fill="#bae6fd" opacity="0.45" />
          </g>

          {/* snow falling on the high middle; wind pouring down the slope */}
          <g fill="#ffffff">
            {FLAKES.map((f, i) => (
              <circle key={i} cx={f.x} cy={26 + ((i * 17) % 34)} r="1.2" className="il-snow" style={{ animationDelay: `${-f.delay}s` }} />
            ))}
          </g>
          <g fill="none" stroke="#e0f2fe" strokeWidth="1.3" strokeLinecap="round" strokeDasharray="14 46">
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${70 + i * 10} ${54 + i * 6} C120 ${58 + i * 6} 160 ${76 + i * 6} 200 ${110 + i * 6}`} className="il-wind" style={{ animationDelay: `${i * 0.7}s` }} />
            ))}
          </g>

          {/* a research station on the ice */}
          <g transform="translate(58 47)">
            <rect x="0" y="-6" width="16" height="6" rx="1" fill="#dc2626" stroke="#7f1d1d" strokeWidth="0.8" />
            <circle cx="21" cy="-3" r="3.4" fill="#dc2626" stroke="#7f1d1d" strokeWidth="0.8" />
            <rect x="2" y="-4.5" width="2.5" height="2" fill="#bfdbfe" />
            <rect x="7" y="-4.5" width="2.5" height="2" fill="#bfdbfe" />
            <line x1="28" y1="0" x2="28" y2="-12" stroke="#374151" strokeWidth="0.8" />
            <path d="M28 -12 l5 1.5 l-5 1.5 z" fill="#facc15" />
          </g>

          {/* penguins on the coast */}
          {PENGUINS.map((px, i) => (
            <Penguin key={px} x={px} y={140 + (i % 2) * 1.5} delay={i * 0.15} />
          ))}

          {/* the selected part */}
          <ellipse cx={ring.cx} cy={ring.cy} rx={ring.rx} ry={ring.ry} fill="none" stroke="#facc15" strokeWidth="2.5" strokeDasharray="6 4" pointerEvents="none" className="il-ring" />
        </svg>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('visuals.ice.partsTitle')}>
          {PARTS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={part === p.id}
              onClick={() => setPart(p.id)}
              className={`min-h-[40px] rounded-full px-3 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${
                part === p.id ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'
              }`}
            >
              {t(`visuals.ice.parts.${p.id}.name`)}
            </button>
          ))}
        </div>
        <GameWell className="px-3 py-2">
          <p className="font-display text-base font-extrabold">{t(`visuals.ice.parts.${part}.name`)}</p>
          <p className="mt-1 text-sm leading-snug" aria-live="polite">{t(`visuals.ice.parts.${part}.desc`)}</p>
        </GameWell>
      </section>

      <section aria-labelledby="il-warm" className="flex flex-col gap-2">
        <h3 id="il-warm" className="font-display text-base font-extrabold">{t('visuals.ice.warmTitle')}</h3>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#2b2f45]/10 p-1">
          {(['today', 'warmer'] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={stage === s}
              onClick={() => setWarm(s === 'warmer')}
              className={`min-h-[40px] w-full rounded-lg px-1 text-sm font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${stage === s ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
            >
              {t(`visuals.ice.${s}.name`)}
            </button>
          ))}
        </div>
        <GameWell className="px-3 py-2">
          <p className="text-sm leading-snug" aria-live="polite">{t(`visuals.ice.${stage}.text`)}</p>
        </GameWell>
        <dl className="grid grid-cols-3 gap-1.5 text-center">
          {(['cold', 'ice', 'water'] as const).map((k) => (
            <div key={k} className="flex flex-col-reverse rounded-lg bg-[#e0f2fe] px-1.5 py-2 ring-1 ring-[#7dd3fc]">
              <dt className="text-[11px] font-bold leading-tight text-[#334155]">{t(`visuals.ice.facts.${k}Label`)}</dt>
              <dd className="font-display text-base font-extrabold text-[#0c4a6e]">{t(`visuals.ice.facts.${k}`)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
