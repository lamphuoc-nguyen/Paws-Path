import { useState } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

/** Eruption stages: 0 sleeping, 1 waking up, 2 erupting, 3 years later. */
const STAGES = [0, 1, 2, 3] as const;
type Stage = (typeof STAGES)[number];

/** Parts of the volcano, where to ring them on the drawing, and the stage they show up in. */
const PARTS = [
  { id: 'chamber', cx: 170, cy: 214, rx: 64, ry: 24 },
  { id: 'vent', cx: 170, cy: 140, rx: 15, ry: 62 },
  { id: 'crater', cx: 170, cy: 76, rx: 28, ry: 12 },
  { id: 'sideVent', cx: 226, cy: 108, rx: 18, ry: 14 },
  { id: 'lava', cx: 118, cy: 122, rx: 26, ry: 46, stage: 2 },
  { id: 'ash', cx: 170, cy: 34, rx: 72, ry: 28, stage: 2 },
] as const;
type PartId = (typeof PARTS)[number]['id'];

/** Sky (top, horizon) for each stage: clear, hazy, ash-dark with a red glow, clear again. */
const SKY = [
  ['#6cb8f0', '#dff2ff'],
  ['#9fb9cf', '#eef1f4'],
  ['#5b6270', '#f6a66a'],
  ['#6cb8f0', '#e3f8ea'],
] as const;

/** Where the magma has risen to in the vent, per stage. */
const MAGMA_TOP = [198, 150, 78, 198];

/** The cone's outline; also the clip for its rock layers and plants. */
const CONE = 'M28 172 C80 162 118 122 144 80 Q149 71 156 75 L163 81 Q170 84 177 81 L184 75 Q191 71 196 80 C222 122 260 162 312 172 Z';
const LAVA_LEFT = 'M157 80 C144 98 130 112 120 128 C110 144 98 158 88 170';
const LAVA_RIGHT = 'M183 80 C194 92 202 100 210 106';
const LAVA_SIDE = 'M228 108 C238 126 248 146 258 168';
/** Birds that take off from the trees when the volcano wakes: start point, flight vector, delay. */
const BIRDS = [
  { x: 14, y: 150, bx: -40, by: -110, delay: 0 },
  { x: 30, y: 154, bx: -20, by: -120, delay: 0.5 },
  { x: 22, y: 146, bx: -55, by: -95, delay: 1.1 },
  { x: 316, y: 150, bx: 40, by: -115, delay: 0.3 },
  { x: 330, y: 154, bx: 25, by: -110, delay: 0.9 },
];
const CHAMBER ='M108 214 Q112 196 140 198 Q170 190 200 197 Q230 196 232 214 Q228 232 196 231 Q170 236 142 231 Q110 232 108 214 Z';

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .vl-cloud { animation: vl-cloud 16s ease-in-out infinite alternate; }
  .vl-pulse { animation: vl-pulse 1.6s ease-in-out infinite alternate; }
  .vl-steam { animation: vl-steam 3s ease-out infinite; transform-box: fill-box; transform-origin: center; }
  .vl-billow { animation: vl-billow 2.6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center bottom; }
  .vl-spurt { animation: vl-spurt 1.3s ease-out infinite; }
  .vl-fall { animation: vl-fall 2.2s linear infinite; }
  .vl-lava { animation: vl-lava 1.2s linear infinite; }
  .vl-ring { animation: vl-ring 1.5s linear infinite; }
  .vl-tremble { animation: vl-tremble 0.5s ease-in-out infinite alternate; }
  .vl-reveal { stroke-dasharray: 1; animation: vl-reveal 2.6s ease-out both; }
  .vl-cool { animation: vl-cool 3.5s ease-out both; }
  .vl-bird { animation: vl-bird 3.2s ease-in infinite; }
  .vl-flap { animation: vl-flap 0.3s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
  .vl-bolt { animation: vl-bolt 3.1s linear infinite; }
}
/* Without motion: lightning and the cooling glow stay hidden. */
.vl-bolt, .vl-cool { opacity: 0; }
@keyframes vl-reveal { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes vl-cool { from { opacity: 0.9; } to { opacity: 0; } }
@keyframes vl-bird { 0% { transform: translate(0, 0); opacity: 0; } 12% { opacity: 1; } 100% { transform: translate(var(--bx), var(--by)); opacity: 0; } }
@keyframes vl-flap { from { transform: scaleY(1); } to { transform: scaleY(-0.4); } }
@keyframes vl-bolt { 0%, 30%, 34%, 37%, 100% { opacity: 0; } 31%, 33%, 35.5% { opacity: 1; } }
@keyframes vl-cloud { from { transform: translateX(-14px); } to { transform: translateX(14px); } }
@keyframes vl-pulse { from { opacity: 0.45; } to { opacity: 1; } }
@keyframes vl-steam { 0% { transform: translateY(0) scale(0.5); opacity: 0.9; } 100% { transform: translateY(-34px) scale(1.7); opacity: 0; } }
@keyframes vl-billow { from { transform: scale(0.94); } to { transform: scale(1.06); } }
@keyframes vl-spurt { 0% { transform: translate(0, 0); opacity: 1; } 55% { transform: translate(var(--dx), -30px); opacity: 1; } 100% { transform: translate(calc(var(--dx) * 2), 4px); opacity: 0; } }
@keyframes vl-fall { from { transform: translateY(-10px); opacity: 0; } 20% { opacity: 0.8; } to { transform: translateY(70px); opacity: 0; } }
@keyframes vl-lava { to { stroke-dashoffset: -22; } }
@keyframes vl-ring { to { stroke-dashoffset: -20; } }
@keyframes vl-tremble { from { transform: translateX(-1.5px); } to { transform: translateX(1.5px); } }
`;

/** Inside a volcano: tap its parts, then step it from sleeping to erupting to the farmland that follows. */
export default function VolcanoLab() {
  const { t } = useTranslation('learn');
  const [stage, setStage] = useState<Stage>(0);
  const [part, setPart] = useState<PartId>('chamber');
  const stages = t('visuals.volcano.stages', { returnObjects: true }) as { name: string; text: string; tip: string }[];
  const ring = PARTS.find((p) => p.id === part) ?? PARTS[0];
  const erupting = stage === 2;
  const later = stage === 3;
  const calm = stage === 0 || later;
  // A wash over the grass: grey under ash while erupting, a little brighter years later.
  const slopeTint = erupting ? { fill: '#6b7280', opacity: 0.8 } : later ? { fill: '#a3e635', opacity: 0.15 } : { fill: '#000000', opacity: 0 };

  const pickPart = (p: (typeof PARTS)[number]) => {
    setPart(p.id);
    if ('stage' in p) setStage(p.stage);
  };

  return (
    <div className="flex flex-col gap-3">
      <style>{motionCss(STYLE)}</style>
      <section aria-labelledby="vl-parts" className="flex flex-col gap-2">
        <h3 id="vl-parts" className="font-display text-base font-extrabold">{t('visuals.volcano.title')}</h3>
        <p className="text-sm leading-snug">{t('visuals.volcano.lead')}</p>

        <svg viewBox="0 0 340 240" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.volcano.title')}: ${stages[stage]?.name}`}>
          <defs>
            <linearGradient id="vl-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={SKY[stage][0]} style={{ transition: 'stop-color 0.7s' }} />
              <stop offset="1" stopColor={SKY[stage][1]} style={{ transition: 'stop-color 0.7s' }} />
            </linearGradient>
            <linearGradient id="vl-cone" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#b4876a" />
              <stop offset="0.55" stopColor="#7d5539" />
              <stop offset="1" stopColor="#4e3423" />
            </linearGradient>
            <radialGradient id="vl-magma" cx="0.5" cy="0.4" r="0.65">
              <stop offset="0" stopColor="#fef08a" />
              <stop offset="0.5" stopColor="#f97316" />
              <stop offset="1" stopColor="#b91c1c" />
            </radialGradient>
            <linearGradient id="vl-vent" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fde047" />
              <stop offset="0.4" stopColor="#f97316" />
              <stop offset="1" stopColor="#dc2626" />
            </linearGradient>
            <radialGradient id="vl-ash" cx="0.4" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#6b7280" />
              <stop offset="1" stopColor="#1f2937" />
            </radialGradient>
            <filter id="vl-blur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
            <SvgTextures />
            <clipPath id="vl-cone-clip">
              <path d={CONE} />
            </clipPath>
            <clipPath id="vl-vent-clip">
              <polygon points="162,202 178,202 174,80 166,80" />
            </clipPath>
          </defs>

          {/* sky, sun and clouds */}
          <rect width="340" height="240" fill="url(#vl-sky)" />
          {calm && (
            <g>
              <circle cx="292" cy="38" r="20" fill="#fde68a" opacity="0.45" filter="url(#vl-blur)" />
              <circle cx="292" cy="38" r="12" fill="#fde047" />
            </g>
          )}
          {!erupting && (
            <g fill="#ffffff" opacity="0.95" className="vl-cloud" filter="url(#tx-fluffy)">
              <ellipse cx="58" cy="40" rx="22" ry="7" />
              <ellipse cx="72" cy="34" rx="14" ry="9" />
              <ellipse cx="236" cy="22" rx="18" ry="6" />
              <ellipse cx="248" cy="18" rx="10" ry="6" />
            </g>
          )}
          {/* far hills */}
          <path d="M0 160 Q40 132 80 150 T170 140 T260 146 T340 136 L340 172 L0 172 Z" fill="#7aa6c8" opacity="0.35" />

          {/* underground: soil, getting darker with depth */}
          <rect x="0" y="170" width="340" height="70" fill="url(#tex-soil)" />
          <path d="M0 192 Q85 186 170 192 T340 190 L340 240 L0 240 Z" fill="#1c0f05" opacity="0.18" />
          <path d="M0 218 Q85 212 170 218 T340 216 L340 240 L0 240 Z" fill="#1c0f05" opacity="0.22" />
          {/* the ground surface on both sides */}
          <rect x="0" y="165" width="340" height="7" fill="url(#tex-grass)" />
          <rect x="0" y="165" width="340" height="7" fill={slopeTint.fill} opacity={slopeTint.opacity} className="transition-opacity duration-700" />

          {/* the cone, with layers of old lava and ash, and plants on its lower slopes */}
          <path d={CONE} fill="url(#tex-volcano-rock)" />
          <path d={CONE} fill="url(#vl-cone)" opacity="0.45" />
          <g clipPath="url(#vl-cone-clip)">
            <g fill="none" stroke="#3b2618" strokeOpacity="0.3" strokeWidth="1.2">
              <path d="M40 166 Q170 120 300 166" />
              <path d="M70 150 Q170 104 270 150" />
              <path d="M100 132 Q170 92 240 132" />
            </g>
            {(() => {
              const d = later ? 'M0 172 L0 128 Q90 112 170 132 T340 120 L340 172 Z' : 'M0 172 L0 150 Q90 140 170 156 T340 146 L340 172 Z';
              return (
                <>
                  <path d={d} fill="url(#tex-grass)" />
                  <path d={d} fill={slopeTint.fill} opacity={slopeTint.opacity} className="transition-opacity duration-700" />
                </>
              );
            })()}
            {later && <path d={LAVA_LEFT} fill="none" stroke="url(#tex-basalt)" strokeWidth="7" strokeLinecap="round" />}
            {later && <path d={LAVA_SIDE} fill="none" stroke="url(#tex-basalt)" strokeWidth="6" strokeLinecap="round" />}
            {/* the last of the heat fading out of the cooled lava */}
            {later && (
              <g fill="none" stroke="#f97316" strokeLinecap="round" className="vl-cool">
                <path d={LAVA_LEFT} strokeWidth="5" />
                <path d={LAVA_SIDE} strokeWidth="4" />
              </g>
            )}
          </g>

          {/* trees and fields */}
          {!erupting && (
            <g>
              <TreeSprite cell={33} x={12} y={170} size={24} />
              <TreeSprite cell={49} x={30} y={171} size={18} />
              <TreeSprite cell={22} x={314} y={170} size={24} />
              <TreeSprite cell={44} x={332} y={171} size={18} />
              {/* years later the forest grows back, up the fertile slopes */}
              {later && (
                <>
                  <TreeSprite cell={51} x={48} y={170} size={16} grow delay={0.6} />
                  <TreeSprite cell={37} x={70} y={163} size={18} grow delay={1} />
                  <TreeSprite cell={17} x={95} y={152} size={15} grow delay={1.4} />
                  <TreeSprite cell={39} x={246} y={152} size={15} grow delay={1.6} />
                  <TreeSprite cell={33} x={270} y={162} size={18} grow delay={1.2} />
                  <TreeSprite cell={49} x={293} y={170} size={16} grow delay={0.8} />
                </>
              )}
            </g>
          )}

          {/* magma chamber: a glowing pool that pulses */}
          <ellipse cx="170" cy="214" rx="66" ry="24" fill="#f97316" opacity={later ? 0.25 : 0.6} filter="url(#vl-blur)" className="vl-pulse" />
          <g opacity={later ? 0.6 : 1}>
            <path d={CHAMBER} fill="url(#tex-lava)" />
            <path d={CHAMBER} fill="url(#vl-magma)" opacity="0.2" />
          </g>

          {/* main vent, with magma rising inside it, and the side vent */}
          <polygon points="162,202 178,202 174,80 166,80" fill="#3f2a1a" />
          <g clipPath="url(#vl-vent-clip)">
            <g style={{ transform: `translateY(${MAGMA_TOP[stage] - 78}px)`, transition: 'transform 0.7s ease' }}>
              <rect x="160" y="78" width="20" height="126" fill="url(#tex-lava)" />
              <rect x="160" y="78" width="20" height="126" fill="url(#vl-vent)" opacity="0.25" />
            </g>
          </g>
          <path d="M170 150 L228 107" stroke="#3f2a1a" strokeWidth="7" strokeLinecap="round" />
          {erupting && <path d="M170 150 L228 107" stroke="url(#tex-lava)" strokeWidth="4" strokeLinecap="round" />}

          {/* waking up: steam and a trembling ground */}
          {stage === 1 && (
            <g>
              <g fill="#ffffff">
                {[0, 1, 2].map((i) => (
                  <circle key={i} cx={164 + i * 6} cy="68" r="6" className="vl-steam" style={{ animationDelay: `${i}s` }} />
                ))}
              </g>
              <g stroke="#2b2f45" strokeWidth="2" fill="none" strokeLinecap="round" className="vl-tremble">
                <path d="M34 184 l5 -4 l5 4 l5 -4 l5 4" />
                <path d="M286 184 l5 -4 l5 4 l5 -4 l5 4" />
              </g>
              {/* animals sense it first: birds take off from the trees and fly away */}
              <g fill="none" stroke="#1f2937" strokeWidth="1.3" strokeLinecap="round">
                {BIRDS.map((b, i) => (
                  <g
                    key={i}
                    className="vl-bird"
                    style={{ '--bx': `${b.bx}px`, '--by': `${b.by}px`, animationDelay: `${b.delay}s` } as CSSProperties}
                  >
                    <path d={`M${b.x - 4} ${b.y} q2 -3 4 0 q2 -3 4 0`} className="vl-flap" />
                  </g>
                ))}
              </g>
            </g>
          )}

          {/* erupting: ash cloud, falling ash, a lava fountain and glowing flows */}
          {erupting && (
            <g>
              <ellipse cx="170" cy="78" rx="34" ry="14" fill="#fb923c" opacity="0.8" filter="url(#vl-blur)" className="vl-pulse" />
              <g className="vl-billow" filter="url(#tx-fluffy)">
                <circle cx="146" cy="40" r="20" fill="url(#vl-ash)" />
                <circle cx="172" cy="26" r="26" fill="url(#vl-ash)" />
                <circle cx="200" cy="38" r="21" fill="url(#vl-ash)" />
                <circle cx="122" cy="48" r="14" fill="url(#vl-ash)" />
                <circle cx="224" cy="50" r="14" fill="url(#vl-ash)" />
                <circle cx="170" cy="56" r="14" fill="url(#vl-ash)" />
              </g>
              {/* volcanic lightning flickering inside the ash cloud */}
              <g fill="none" stroke="#fef08a" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
                <path d="M150 30 l5 9 l-5 2 l7 12 l-3 1 l5 7" className="vl-bolt" />
                <path d="M196 26 l-4 9 l5 2 l-6 11" className="vl-bolt" style={{ animationDelay: '1.4s' }} />
              </g>
              <g fill="#4b5563">
                {[110, 136, 205, 232, 250].map((x, i) => (
                  <circle key={x} cx={x} cy="66" r="1.6" className="vl-fall" style={{ animationDelay: `${i * 0.4}s` }} />
                ))}
              </g>
              <g fill="#fde047">
                {[-9, -4, 0, 4, 9].map((dx, i) => (
                  <circle key={dx} cx="170" cy="76" r="2.6" className="vl-spurt" style={{ '--dx': `${dx}px`, animationDelay: `${i * 0.22}s` } as CSSProperties} />
                ))}
              </g>
              {/* the lava creeps down the slopes from the moment the eruption starts (the side vent a little later) */}
              <mask id="vl-flow-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="340" height="240">
                <g fill="none" stroke="#ffffff" strokeWidth="14" strokeLinecap="round">
                  <path d={LAVA_LEFT} pathLength={1} className="vl-reveal" />
                  <path d={LAVA_RIGHT} pathLength={1} className="vl-reveal" />
                  <path d={LAVA_SIDE} pathLength={1} className="vl-reveal" style={{ animationDelay: '0.7s' }} />
                </g>
              </mask>
              <g fill="none" strokeLinecap="round" mask="url(#vl-flow-mask)">
                {[LAVA_LEFT, LAVA_RIGHT, LAVA_SIDE].map((d) => (
                  <g key={d}>
                    <path d={d} stroke="#9a3412" strokeWidth="8" />
                    <path d={d} stroke="url(#tex-lava)" strokeWidth="6" />
                    <path d={d} stroke="#fde047" strokeWidth="2" strokeDasharray="6 16" className="vl-lava" />
                  </g>
                ))}
              </g>
            </g>
          )}

          {/* the selected part */}
          <ellipse
            cx={ring.cx}
            cy={ring.cy}
            rx={ring.rx}
            ry={ring.ry}
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeDasharray="6 4"
            pointerEvents="none"
            className="vl-ring"
          />
        </svg>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('visuals.volcano.partsTitle')}>
          {PARTS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={part === p.id}
              onClick={() => pickPart(p)}
              className={`min-h-[40px] rounded-full px-3 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${
                part === p.id ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'
              }`}
            >
              {t(`visuals.volcano.parts.${p.id}.name`)}
            </button>
          ))}
        </div>
        <GameWell className="px-3 py-2">
          <p className="font-display text-base font-extrabold">{t(`visuals.volcano.parts.${part}.name`)}</p>
          <p className="mt-1 text-sm leading-snug" aria-live="polite">{t(`visuals.volcano.parts.${part}.desc`)}</p>
        </GameWell>
      </section>

      <section aria-labelledby="vl-stages" className="flex flex-col gap-2">
        <h3 id="vl-stages" className="font-display text-base font-extrabold">{t('visuals.volcano.stagesTitle')}</h3>
        <ol className="grid grid-cols-2 gap-1 rounded-xl bg-[#2b2f45]/10 p-1 sm:grid-cols-4">
          {STAGES.map((s) => (
            <li key={s}>
              <button
                type="button"
                aria-pressed={stage === s}
                onClick={() => setStage(s)}
                className={`min-h-[40px] w-full rounded-lg px-1 text-xs font-extrabold leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] sm:text-sm ${stage === s ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
              >
                {s + 1}. {stages[s]?.name}
              </button>
            </li>
          ))}
        </ol>
        <GameWell className="px-3 py-2">
          <p className="font-display text-base font-extrabold">{stages[stage]?.name}</p>
          <p className="mt-1 text-sm leading-snug" aria-live="polite">{stages[stage]?.text}</p>
          <p className="mt-2 rounded-lg bg-[#fff7e0] px-2 py-1 text-sm leading-snug ring-1 ring-[#f2b705]">
            <span className="font-black">{t('visuals.volcano.tip')}: </span>
            {stages[stage]?.tip}
          </p>
        </GameWell>
      </section>
    </div>
  );
}
