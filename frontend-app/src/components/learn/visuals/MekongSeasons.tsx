import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

/** Longitude and latitude to the map drawing (a plain equirectangular view of the delta). */
const xy = (lng: number, lat: number) => [(lng - 104.35) * 136, (11.1 - lat) * 136] as const;
const P = (lng: number, lat: number) => xy(lng, lat).map((v) => v.toFixed(1)).join(' ');
const path = (pts: [number, number][], close = true) => `M${pts.map(([lng, lat]) => P(lng, lat)).join(' L')}${close ? ' Z' : ''}`;

/** The Vietnamese part of the delta, simplified: the Cambodian border, then the coast round from Gò Công to Hà Tiên. */
const BORDER: [number, number][] = [
  [104.48, 10.38],
  [104.62, 10.47],
  [104.9, 10.6],
  [105.05, 10.66],
  [105.12, 10.8],
  [105.22, 10.93],
  [105.42, 10.97],
  [105.65, 10.98],
  [105.9, 10.9],
  [106.12, 10.98],
  [106.45, 10.82],
  [106.62, 10.55],
];
const COAST: [number, number][] = [
  [106.76, 10.38],
  [106.79, 10.28],
  [106.75, 10.14],
  [106.68, 10.0],
  [106.6, 9.86],
  [106.5, 9.75],
  [106.36, 9.56],
  [106.2, 9.46],
  [105.95, 9.3],
  [105.72, 9.2],
  [105.45, 9.0],
  [105.2, 8.76],
  [104.95, 8.62],
  [104.72, 8.58],
  [104.8, 8.8],
  [104.83, 9.06],
  [104.9, 9.35],
  [104.96, 9.62],
  [105.05, 9.86],
  [105.08, 10.0],
  [104.95, 10.15],
  [104.76, 10.25],
  [104.6, 10.32],
  [104.48, 10.38],
];
const DELTA = path([...BORDER, ...COAST]);
const COASTLINE = path(COAST, false);
/** Cambodia and the land east of the delta, so the delta sits in its place. */
const OTHER_LAND = path([[104.3, 11.15], [107, 11.15], [107, 10.42], [106.76, 10.38], ...[...BORDER].reverse(), [104.3, 10.42]]);

const TIEN = path([[105.2, 10.98], [105.24, 10.8], [105.45, 10.55], [105.65, 10.42], [105.95, 10.32], [106.36, 10.34], [106.78, 10.32]], false);
const HAM_LUONG = path([[106.1, 10.3], [106.4, 10.17], [106.69, 10.02]], false);
const CO_CHIEN = path([[105.98, 10.27], [106.2, 10.05], [106.4, 9.95], [106.57, 9.84]], false);
const HAU = path([[105.03, 10.97], [105.12, 10.72], [105.43, 10.38], [105.78, 10.03], [106.05, 9.76], [106.33, 9.56]], false);

/** Where each soil lies (simplified from the textbook's map, Hình 19.1). */
const SOILS = {
  alluvial: { colour: '#84cc16' },
  acid: { colour: '#a78bfa' },
  saline: { colour: '#38bdf8' },
} as const;
type SoilId = keyof typeof SOILS;
const SOIL_IDS = Object.keys(SOILS) as SoilId[];
const ACID = [
  path([[105.45, 10.95], [106.1, 11.0], [106.5, 10.8], [106.4, 10.5], [105.85, 10.48], [105.5, 10.6]]),
  path([[104.58, 10.4], [105.05, 10.68], [105.35, 10.45], [105.1, 10.05], [104.8, 10.18]]),
  path([[104.95, 9.75], [105.35, 9.62], [105.42, 9.22], [105.05, 9.05], [104.92, 9.35]]),
];

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .ms-pick { animation: ms-pulse 1.4s ease-in-out infinite alternate; }
  .ms-flow { animation: ms-flow 2s linear infinite; }
  .ms-bob { animation: ms-bob 2.4s ease-in-out infinite alternate; }
  .ms-fish { animation: ms-fish 1.8s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
  .ms-rain { animation: ms-rain 0.9s linear infinite; }
}
@keyframes ms-pulse { from { opacity: 0.55; } to { opacity: 0.95; } }
@keyframes ms-flow { to { stroke-dashoffset: -18; } }
@keyframes ms-bob { from { transform: translateY(-1.5px) rotate(-2deg); } to { transform: translateY(1px) rotate(2deg); } }
@keyframes ms-fish { from { transform: translateX(-4px) scaleX(1); } to { transform: translateX(4px) scaleX(1); } }
@keyframes ms-rain { from { transform: translateY(-14px); opacity: 0; } 30% { opacity: 1; } to { transform: translateY(18px); opacity: 0; } }
`;

/** The delta's three soils on a simplified map; tap one to see where it is and what grows on it. */
function SoilMap() {
  const { t } = useTranslation('learn');
  const [pick, setPick] = useState<SoilId>('alluvial');
  const base = `visuals.mekong.soils.${pick}`;
  const op = (id: SoilId) => (pick === id ? 0.85 : 0.35);

  return (
    <section aria-labelledby="ms-map" className="flex flex-col gap-2">
      <h3 id="ms-map" className="font-display text-base font-extrabold">{t('visuals.mekong.mapTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.mekong.mapLead')}</p>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="group">
        {SOIL_IDS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={pick === id}
            onClick={() => setPick(id)}
            className={`flex min-h-[44px] items-center justify-center gap-1 rounded-lg px-1 text-xs font-extrabold leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${pick === id ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
          >
            <span className="h-3 w-3 shrink-0 rounded-sm ring-1 ring-black/30" style={{ background: SOILS[id].colour }} aria-hidden="true" />
            {t(`visuals.mekong.soils.${id}.name`)}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 360 340" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.mekong.mapTitle')}: ${t(`${base}.name`)}`}>
        <defs>
          <SvgTextures />
          <clipPath id="ms-delta">
            <path d={DELTA} />
          </clipPath>
        </defs>
        <rect width="360" height="340" fill="url(#tex-sea)" />
        <path d={OTHER_LAND} fill="url(#tex-grass)" />
        <path d={OTHER_LAND} fill="#e7e5e4" opacity="0.55" />
        {/* the delta: soil texture, tinted by soil type */}
        <path d={DELTA} fill="url(#tex-soil)" />
        <g clipPath="url(#ms-delta)">
          <path d={DELTA} fill={SOILS.alluvial.colour} opacity={op('alluvial')} className={pick === 'alluvial' ? 'ms-pick' : undefined} />
          <g fill={SOILS.acid.colour} opacity={op('acid')} className={pick === 'acid' ? 'ms-pick' : undefined}>
            {ACID.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
          <path d={COASTLINE} fill="none" stroke={SOILS.saline.colour} strokeWidth="26" strokeLinejoin="round" opacity={op('saline')} className={pick === 'saline' ? 'ms-pick' : undefined} />
        </g>
        <path d={DELTA} fill="none" stroke="#3f3f46" strokeWidth="1.2" strokeOpacity="0.6" />
        {/* the Mekong's two branches, flowing to the sea */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {[TIEN, HAU, HAM_LUONG, CO_CHIEN].map((d, i) => (
            <path key={i} d={d} stroke="#2f6fa3" strokeWidth={i < 2 ? 5.5 : 4} />
          ))}
          {[TIEN, HAU, HAM_LUONG, CO_CHIEN].map((d, i) => (
            <path key={`w${i}`} d={d} stroke="#5fa8dc" strokeWidth={i < 2 ? 3.5 : 2.2} />
          ))}
          {[TIEN, HAU, HAM_LUONG, CO_CHIEN].map((d, i) => (
            <path key={`f${i}`} d={d} stroke="#cfe8f7" strokeWidth="0.9" strokeDasharray="2 12" opacity="0.8" className="ms-flow" style={{ animationDelay: `${-i * 0.5}s` }} />
          ))}
        </g>
        {/* mangroves on the coast, cajeput in the U Minh lowland */}
        <TreeSprite cell={44} x={xy(104.78, 8.72)[0]} y={xy(104.78, 8.72)[1]} size={14} />
        <TreeSprite cell={37} x={xy(106.62, 9.98)[0]} y={xy(106.62, 9.98)[1]} size={13} />
        <TreeSprite cell={36} x={xy(105.08, 9.42)[0]} y={xy(105.08, 9.42)[1]} size={14} />
        <TreeSprite cell={36} x={xy(105.75, 10.7)[0]} y={xy(105.75, 10.7)[1]} size={13} />
        <g fontSize="8.5" fontWeight="900" paintOrder="stroke" stroke="#ffffff" strokeWidth="2.6" strokeLinejoin="round">
          <text x={xy(105.55, 11.04)[0]} y={xy(105.55, 11.04)[1]} textAnchor="middle" fill="#57534e">{t('visuals.mekong.labels.cambodia')}</text>
          <text x={xy(106.3, 9.05)[0]} y={xy(106.3, 9.05)[1]} textAnchor="middle" fill="#075985">{t('visuals.mekong.labels.sea')}</text>
          <text x={xy(104.6, 9.3)[0]} y={xy(104.6, 9.3)[1]} textAnchor="middle" fill="#075985">{t('visuals.mekong.labels.gulf')}</text>
          <text x={xy(105.35, 10.68)[0]} y={xy(105.35, 10.68)[1]} fill="#78350f">{t('visuals.mekong.labels.tien')}</text>
          <text x={xy(105.5, 10.2)[0]} y={xy(105.5, 10.2)[1]} fill="#78350f">{t('visuals.mekong.labels.hau')}</text>
        </g>
        <text x="6" y="334" fontSize="7" fontWeight="700" fill="#ffffff" paintOrder="stroke" stroke="#1f2937" strokeWidth="2">{t('visuals.mekong.notToScale')}</text>
      </svg>
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <p className="font-display text-base font-extrabold" aria-live="polite">{t(`${base}.name`)}</p>
        <p className="text-sm leading-snug"><span className="font-black">{t('visuals.mekong.where')}: </span>{t(`${base}.where`)}</p>
        <p className="text-sm leading-snug"><span className="font-black">{t('visuals.mekong.grows')}: </span>{t(`${base}.grows`)}</p>
      </GameWell>
    </section>
  );
}

/** Relative river level through the year (January to December): low in the dry season, highest in September and October. */
const LEVEL = [0.35, 0.22, 0.15, 0.12, 0.14, 0.25, 0.45, 0.7, 0.92, 1, 0.75, 0.5];
const YEAR_MS = 12000;
const FIELD = 110;

/** Smoothly read the level at a fractional month (0 = start of January, 12 = end of December). */
function levelAt(m: number) {
  const i = Math.floor(m) % 12;
  const f = m - Math.floor(m);
  return LEVEL[i] + (LEVEL[(i + 1) % 12] - LEVEL[i]) * f;
}

function phaseOf(month: number) {
  if (month <= 3) return 'dry';
  if (month <= 6) return 'rising';
  if (month <= 9) return 'flood';
  return 'falling';
}

/** One year on a delta river: slide or play through the months and watch the flood come and go. */
function RiverYear() {
  const { t } = useTranslation('learn');
  const [time, setTime] = useState(0.5);
  const [playing, setPlaying] = useState(false);
  const running = playing && time < 11.99;
  const last = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    last.current = null;
    const tick = (now: number) => {
      const dt = last.current === null ? 0 : now - last.current;
      last.current = now;
      setTime((v) => Math.min(11.99, v + (dt / YEAR_MS) * 12));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  const play = () => {
    if (running) return setPlaying(false);
    if (time >= 11.9) setTime(0);
    setPlaying(true);
  };

  const month = Math.floor(time);
  const phase = phaseOf(month);
  const level = levelAt(time);
  const waterY = 168 - level * 78;
  const flooded = waterY < FIELD;
  const rainy = month >= 4 && month <= 9;
  // Rice is sown as the flood drains (November–December) and harvested in March–April.
  const rice = time >= 10.5 ? (time - 10.5) / 4.5 : time < 3.5 ? (time + 1.5) / 4.5 : 0;
  const silt = time >= 9.5 && time < 12 ? Math.min(1, (time - 9.5) / 1) : time < 2 ? 1 - time / 2 : 0;

  return (
    <section aria-labelledby="ms-year" className="flex flex-col gap-2">
      <h3 id="ms-year" className="font-display text-base font-extrabold">{t('visuals.mekong.yearTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.mekong.yearLead')}</p>
      <svg viewBox="0 0 360 180" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.mekong.yearTitle')}: ${t(`visuals.mekong.phases.${phase}.name`)}`}>
        <defs>
          <SvgTextures />
          <linearGradient id="ms-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={rainy ? '#94a3b8' : '#7cc4f5'} />
            <stop offset="1" stopColor={rainy ? '#e2e8f0' : '#eef8ff'} />
          </linearGradient>
        </defs>
        <rect width="360" height="180" fill="url(#ms-sky)" />
        {/* sun in the dry season, rain clouds in the wet */}
        {rainy ? (
          <g>
            <g fill="#94a3b8" filter="url(#tx-fluffy)">
              <ellipse cx="110" cy="18" rx="56" ry="11" />
              <ellipse cx="250" cy="16" rx="60" ry="10" />
            </g>
            <g stroke="#dbeafe" strokeWidth="1.1" strokeLinecap="round">
              {Array.from({ length: 16 }, (_, i) => (
                <line key={i} x1={60 + i * 16} y1={32 + ((i * 7) % 10)} x2={58.5 + i * 16} y2={38 + ((i * 7) % 10)} className="ms-rain" style={{ animationDelay: `${-(i * 0.13) % 0.9}s` }} />
              ))}
            </g>
          </g>
        ) : (
          <circle cx="318" cy="26" r="12" fill="#fde047" stroke="#facc15" strokeWidth="3" />
        )}
        {/* the water: river channel, rising over the fields in the flood */}
        <rect x="0" y={waterY} width="360" height={180 - waterY} fill="url(#tex-sea)" />
        <rect x="0" y={waterY} width="360" height={180 - waterY} fill="#b08447" opacity="0.32" />
        <line x1="0" x2="360" y1={waterY} y2={waterY} stroke="#e0f2fe" strokeWidth="1.4" strokeDasharray="6 10" className="ms-flow" />
        {/* banks and fields: everything above the river bed */}
        <path d={`M0 ${FIELD} L132 ${FIELD} Q150 ${FIELD + 4} 156 176 L208 176 Q214 ${FIELD + 4} 232 ${FIELD} L360 ${FIELD} L360 180 L0 180 Z`} fill="url(#tex-soil)" />
        <path d={`M0 ${FIELD} L132 ${FIELD} M232 ${FIELD} L360 ${FIELD}`} stroke="url(#tex-grass)" strokeWidth="6" />
        {/* the water over the fields during the flood (drawn over the banks) */}
        {flooded && (
          <g>
            <rect x="0" y={waterY} width="360" height={FIELD + 3 - waterY} fill="url(#tex-sea)" opacity="0.92" />
            <rect x="0" y={waterY} width="360" height={FIELD + 3 - waterY} fill="#b08447" opacity="0.32" />
          </g>
        )}
        {/* a fresh layer of silt left behind by the flood */}
        <rect x="0" y={FIELD - 3} width="132" height="4" fill="#92400e" opacity={silt * 0.75} />
        <rect x="232" y={FIELD - 3} width="128" height="4" fill="#92400e" opacity={silt * 0.75} />
        {/* rice: sown after the flood, golden by harvest */}
        {rice > 0 && !flooded && (
          <g stroke={rice > 0.8 ? '#ca8a04' : '#65a30d'} strokeWidth="1.4" strokeLinecap="round">
            {Array.from({ length: 14 }, (_, i) => {
              const x = i < 7 ? 12 + i * 16 : 244 + (i - 7) * 13;
              const h = 3 + rice * 11;
              return (
                <g key={i}>
                  <line x1={x} y1={FIELD - 3} x2={x - 2} y2={FIELD - 3 - h} />
                  <line x1={x} y1={FIELD - 3} x2={x + 2} y2={FIELD - 3 - h} />
                  <line x1={x} y1={FIELD - 3} x2={x} y2={FIELD - 4 - h} />
                </g>
              );
            })}
          </g>
        )}
        {/* fish swim into the flooded fields */}
        {level > 0.82 && (
          <g fill="#475569">
            {[40, 84, 270, 318].map((x, i) => (
              <path key={x} d={`M${x} ${FIELD - 6} q5 -4 10 0 l4 -3 v6 l-4 -3 q-5 4 -10 0 z`} className="ms-fish" style={{ animationDelay: `${i * 0.4}s` }} />
            ))}
          </g>
        )}
        {/* a house on stilts stays above the flood */}
        <g>
          <g stroke="#78350f" strokeWidth="2.5">
            <line x1="292" y1={FIELD} x2="292" y2="76" />
            <line x1="326" y1={FIELD} x2="326" y2="76" />
          </g>
          <rect x="284" y="62" width="50" height="16" fill="url(#tex-stucco)" stroke="#57534e" />
          <path d="M280 63 L309 46 L338 63 Z" fill="url(#tex-roof)" stroke="#57534e" />
          <rect x="304" y="66" width="8" height="12" fill="url(#tex-door)" />
        </g>
        <TreeSprite cell={49} x={250} y={FIELD - 2} size={20} />
        <TreeSprite cell={36} x={104} y={FIELD - 2} size={22} />
        {/* a boat on the water */}
        <g transform={`translate(176 ${waterY})`}>
          <g className="ms-bob">
            <path d="M-16 -3 L16 -3 L11 4 L-11 4 Z" fill="#7c2d12" />
            <path d="M-6 -3 L-6 -10 L6 -10 L6 -3" fill="#fef3c7" stroke="#78350f" strokeWidth="1" />
          </g>
        </g>
        {/* water level gauge */}
        <g>
          <rect x="8" y="34" width="10" height="70" rx="2" fill="#ffffff" stroke="#1f2937" strokeWidth="1" />
          <rect x="9" y={34 + 69 * (1 - level)} width="8" height={69 * level} rx="1.5" fill="#0284c7" />
          <text x="22" y="40" fontSize="7" fontWeight="900" fill="#1f2937" paintOrder="stroke" stroke="#ffffff" strokeWidth="2">{t('visuals.mekong.high')}</text>
          <text x="22" y="104" fontSize="7" fontWeight="900" fill="#1f2937" paintOrder="stroke" stroke="#ffffff" strokeWidth="2">{t('visuals.mekong.low')}</text>
        </g>
      </svg>
      <div className="flex items-center gap-2">
        <label className="flex flex-1 flex-col gap-1 text-xs font-black text-[#4a4f68]">
          {t('visuals.mekong.month', { n: month + 1 })}
          <input
            type="range"
            min={0}
            max={11.99}
            step={0.01}
            value={time}
            onChange={(e) => {
              setPlaying(false);
              setTime(Number(e.target.value));
            }}
            className="w-full accent-[#0284c7]"
            aria-valuetext={`${t('visuals.mekong.month', { n: month + 1 })}: ${t(`visuals.mekong.phases.${phase}.name`)}`}
          />
          <span className="flex justify-between font-bold">
            <span>1</span>
            <span>12</span>
          </span>
        </label>
        <GameButton color={running ? 'grey' : 'green'} size="sm" onClick={play}>
          {running ? t('visuals.mekong.pause') : t('visuals.mekong.play')}
        </GameButton>
      </div>
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <p className="font-display text-base font-extrabold" aria-live="polite">
          {t('visuals.mekong.month', { n: month + 1 })} · {t(`visuals.mekong.phases.${phase}.name`)}
        </p>
        <p className="text-sm leading-snug">{t(`visuals.mekong.phases.${phase}.text`)}</p>
      </GameWell>
    </section>
  );
}

/** Living with the Mekong Delta: its three soils on a map, and a year of the river rising and falling. */
export default function MekongSeasons() {
  return (
    <div className="flex flex-col gap-4">
      <style>{motionCss(STYLE)}</style>
      <SoilMap />
      <RiverYear />
    </div>
  );
}
