import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import { playSfx } from '../../../utils/uiSound';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

const STAGES = ['evaporation', 'condensation', 'precipitation', 'collection'] as const;
type Stage = (typeof STAGES)[number];

/** The land's surface, from the coast up the mountain to the right edge. */
const SURFACE = 'M150 220 L160 172 L215 150 L268 78 L300 112 L340 128';
const LAND = `${SURFACE} L340 220 Z`;
const RIVER = 'M262 112 C 240 140, 220 150, 200 160 S 168 172, 150 180';
const GROUNDWATER = 'M290 150 C 260 190, 220 200, 175 205';

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .wc-rays { animation: wc-spin 24s linear infinite; transform-box: fill-box; transform-origin: center; }
  .wc-cloud { animation: wc-drift 18s ease-in-out infinite alternate; }
  .wc-waves { animation: wc-waves 2.5s linear infinite; }
  .wc-rise { stroke-dasharray: 6 5; animation: wc-flow 1s linear infinite; }
  .wc-flow { animation: wc-flow 0.9s linear infinite; }
  .wc-seep { animation: wc-seep 2.2s linear infinite; }
  .wc-swell { animation: wc-swell 2.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
  .wc-drop { animation: wc-drop 0.9s linear infinite; }
  .wc-vapour { animation: wc-vapour 2.6s ease-in infinite; }
  .wc-glow { animation: wc-glow 2.2s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
  .wc-ray-pulse { animation: wc-ray-pulse 1.6s ease-in-out infinite alternate; }
  .wc-bob { animation: wc-bob 3.2s ease-in-out infinite alternate; }
}
@keyframes wc-spin { to { transform: rotate(360deg); } }
@keyframes wc-drift { from { transform: translateX(-12px); } to { transform: translateX(12px); } }
@keyframes wc-waves { from { transform: translateX(0); } to { transform: translateX(-20px); } }
@keyframes wc-flow { to { stroke-dashoffset: -22; } }
@keyframes wc-seep { to { stroke-dashoffset: -18; } }
@keyframes wc-swell { from { transform: scale(0.96); } to { transform: scale(1.05); } }
@keyframes wc-vapour { 0% { transform: translateY(10px); opacity: 0; } 25% { opacity: 1; } 80% { opacity: 1; } 100% { transform: translateY(-8px); opacity: 0; } }
@keyframes wc-glow { from { transform: scale(0.9); opacity: 0.45; } to { transform: scale(1.15); opacity: 0.8; } }
@keyframes wc-ray-pulse { from { stroke-width: 2; opacity: 0.75; } to { stroke-width: 3.2; opacity: 1; } }
@keyframes wc-bob { from { transform: translateY(-2px); } to { transform: translateY(2px); } }
@keyframes wc-drop { from { transform: translateY(-14px); opacity: 0; } 20% { opacity: 1; } to { transform: translateY(26px); opacity: 0; } }
`;

/** The water cycle: a sea-to-mountain scene where each stage lights up (and moves) in turn. */
export default function WaterCycle() {
  const { t } = useTranslation('learn');
  const [stage, setStage] = useState<Stage>('evaporation');
  const on = (s: Stage) => (s === stage ? 1 : 0.2);
  const raining = stage === 'precipitation';
  const next = () => {
    playSfx('swipe', 0.3);
    setStage(STAGES[(STAGES.indexOf(stage) + 1) % STAGES.length]);
  };
  let waves = 'M-20 175';
  for (let i = 0; i < 10; i++) waves += ' q5 -3 10 0 t10 0';

  return (
    <div className="flex flex-col gap-2">
      <style>{motionCss(STYLE)}</style>
      <h3 className="font-display text-base font-extrabold">{t('visuals.water.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.water.lead')}</p>
      <svg viewBox="0 0 340 220" className="w-full rounded-xl" role="img" aria-label={t(`visuals.water.stages.${stage}.name`)}>
        <defs>
          <SvgTextures />
          <marker id="wc-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="#0b4f8a" />
          </marker>
          <linearGradient id="wc-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={raining ? '#94a3b8' : '#6cb8f0'} style={{ transition: 'stop-color 0.6s' }} />
            <stop offset="1" stopColor="#e0f2fe" />
          </linearGradient>
          <linearGradient id="wc-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#38bdf8" />
            <stop offset="1" stopColor="#1e40af" />
          </linearGradient>
          <linearGradient id="wc-shade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.15" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.25" />
          </linearGradient>
          <filter id="wc-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <clipPath id="wc-land">
            <path d={LAND} />
          </clipPath>
          <clipPath id="wc-sea-clip">
            <rect x="0" y="172" width="160" height="48" />
          </clipPath>
        </defs>

        {/* sky and sun */}
        <rect width="340" height="220" fill="url(#wc-sky)" />
        <g opacity={raining ? 0.4 : 1} className="transition-opacity duration-500">
          <circle cx="38" cy="34" r="24" fill="#fde68a" opacity="0.6" filter="url(#wc-blur)" className="wc-glow" />
          <g className="wc-rays" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round">
          <g className="wc-ray-pulse">
            {Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2;
              return <line key={i} x1={38 + Math.cos(a) * 20} y1={34 + Math.sin(a) * 20} x2={38 + Math.cos(a) * 27} y2={34 + Math.sin(a) * 27} />;
            })}
          </g>
          </g>
          <circle cx="38" cy="34" r="15" fill="#fde047" stroke="#f59e0b" strokeWidth="2" />
        </g>
        <g fill="#ffffff" opacity="0.85" className="wc-cloud" filter="url(#tx-fluffy)">
          <ellipse cx="96" cy="26" rx="18" ry="6" />
          <ellipse cx="108" cy="21" rx="11" ry="7" />
          <ellipse cx="300" cy="30" rx="16" ry="5" />
        </g>

        {/* the sea, with rolling waves */}
        <rect x="0" y="172" width="160" height="48" fill="url(#tex-sea)" />
        <rect x="0" y="172" width="160" height="48" fill="url(#wc-sea)" opacity="0.35" />
        <g clipPath="url(#wc-sea-clip)">
          <path d={waves} fill="none" stroke="#e0f2fe" strokeOpacity="0.85" strokeWidth="1.5" className="wc-waves" />
        </g>

        {/* the land: soil underneath, grass on top, bare rock and snow up the mountain */}
        <path d={LAND} fill="url(#tex-soil)" />
        <g clipPath="url(#wc-land)">
          <path d={SURFACE} fill="none" stroke="url(#tex-grass)" strokeWidth="36" />
          <path d="M228 140 L268 70 L312 118 L290 126 L268 110 L248 132 Z" fill="url(#tex-rock)" />
          <rect x="140" y="70" width="200" height="150" fill="url(#wc-shade)" />
        </g>
        <path d="M255 96 L268 78 L281 96 L274 92 L268 98 L262 92 Z" fill="#f8fafc" />
        {/* feet on SURFACE: a coastal wood below the mountain, pines on the far slope */}
        <TreeSprite cell={37} x={170} y={168} size={15} />
        <TreeSprite cell={33} x={184} y={163} size={20} />
        <TreeSprite cell={49} x={200} y={157} size={16} />
        <TreeSprite cell={44} x={213} y={152} size={14} />
        <TreeSprite cell={68} x={322} y={121} size={17} />
        <TreeSprite cell={68} x={334} y={126} size={14} />

        {/* 1. evaporation: wavy arrows of vapour rising from the sea */}
        <g opacity={on('evaporation')} className="transition-opacity duration-500">
          {[40, 80, 120].map((x, i) => (
            <g key={x} className="wc-vapour" style={{ animationDelay: `${-i * 0.85}s` }}>
            <path
              d={`M${x} 166 q-6 -12 0 -24 q6 -12 0 -24 q-6 -12 0 -24`}
              fill="none"
              stroke="#0b4f8a"
              strokeWidth="3"
              strokeLinecap="round"
              markerEnd="url(#wc-arrow)"
              className="wc-rise"
            />
            </g>
          ))}
        </g>
        {/* 2. condensation: the cloud, swelling as the vapour cools into droplets */}
        <g opacity={on('condensation') === 1 || raining ? 1 : 0.35} className="transition-opacity duration-500">
          <g className="wc-bob">
          <g className={stage === 'condensation' ? 'wc-swell' : undefined} filter="url(#tx-fluffy)">
            {[[180, 50, 18], [202, 40, 22], [226, 48, 18], [205, 58, 18]].map(([cx, cy, r]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={raining ? '#cbd5e1' : '#ffffff'} className="transition-[fill] duration-500" />
            ))}
          </g>
          </g>
          <path d="M140 70 L168 58" fill="none" stroke="#0b4f8a" strokeWidth="3" strokeLinecap="round" markerEnd="url(#wc-arrow)" opacity={on('condensation')} />
        </g>
        {/* 3. precipitation: rain falling over the mountain */}
        <g opacity={on('precipitation')} className="transition-opacity duration-500">
          {[188, 196, 204, 212, 220, 228, 236].map((x, i) => (
            <line
              key={x}
              x1={x}
              y1={80 + (i % 2) * 6}
              x2={x - 4}
              y2={96 + (i % 2) * 6}
              stroke="#1d4ed8"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="wc-drop"
              style={{ animationDelay: `${(i * 0.13) % 0.9}s` }}
            />
          ))}
        </g>
        {/* 4. collection: a river back to the sea, and water soaking into the ground */}
        <g opacity={on('collection')} className="transition-opacity duration-500">
          <path d={RIVER} fill="none" stroke="url(#tex-sea)" strokeWidth="6" strokeLinecap="round" />
          <path
            d={RIVER}
            fill="none"
            stroke="#bfdbfe"
            strokeWidth="1.6"
            strokeDasharray="6 16"
            strokeLinecap="round"
            markerEnd="url(#wc-arrow)"
            className={stage === 'collection' ? 'wc-flow' : undefined}
          />
          <path
            d={GROUNDWATER}
            fill="none"
            stroke="#93c5fd"
            strokeWidth="2.5"
            strokeDasharray="5 4"
            markerEnd="url(#wc-arrow)"
            className={stage === 'collection' ? 'wc-seep' : undefined}
          />
        </g>
      </svg>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label={t('visuals.water.title')}>
        {STAGES.map((s, i) => (
          <button
            key={s}
            type="button"
            aria-pressed={s === stage}
            onClick={() => setStage(s)}
            className={`min-h-[40px] rounded-lg px-2 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${
              s === stage ? 'bg-[#0b4f8a] text-white ring-[#0b4f8a]' : 'bg-white ring-[#c7cbd6]'
            }`}
          >
            {i + 1}. {t(`visuals.water.stages.${s}.name`)}
          </button>
        ))}
      </div>
      <GameWell className="px-3 py-2">
        <p className="font-display text-base font-extrabold">{t(`visuals.water.stages.${stage}.name`)}</p>
        <p className="text-sm leading-snug" aria-live="polite">{t(`visuals.water.stages.${stage}.text`)}</p>
      </GameWell>
      <GameButton size="sm" color="green" sound={false} className="self-start" onClick={next}>
        {t('visuals.water.next')} →
      </GameButton>
    </div>
  );
}
