import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures from './SvgTextures';
import { motionCss } from './motion';

// The Earth seen from above the North Pole: the pole in the middle, the equator round the edge.
const CX = 226;
const CY = 112;
const R = 88;
const DAY_MS = 12000;

/**
 * Rough outlines of the northern continents as (longitude, latitude) points, drawn in a frame where
 * longitude 0 faces the Sun; the whole group then turns with the hour.
 */
const LANDS: [number, number][][] = [
  // Eurasia
  [[-10, 36], [-10, 58], [20, 70], [60, 75], [100, 77], [140, 72], [180, 68], [160, 60], [140, 50], [127, 36], [121, 23], [108, 11], [100, 14], [80, 8], [73, 20], [58, 25], [45, 14], [35, 30], [25, 38], [5, 43]],
  // Africa
  [[-17, 15], [-10, 35], [10, 37], [32, 31], [43, 12], [51, 10], [40, 1], [10, 1], [-8, 5]],
  // North America
  [[-165, 65], [-140, 70], [-95, 75], [-70, 70], [-56, 52], [-80, 26], [-97, 17], [-110, 23], [-124, 40], [-150, 58]],
  // the top of South America
  [[-80, 1], [-77, 8], [-62, 10], [-50, 3], [-60, 1]],
  // Greenland
  [[-52, 61], [-22, 70], [-28, 82], [-62, 79]],
];
const polar = (lon: number, lat: number) => {
  const r = (R * (90 - lat)) / 90;
  const a = (lon * Math.PI) / 180;
  return [CX - r * Math.cos(a), CY + r * Math.sin(a)];
};
const LAND_PATHS = LANDS.map((pts) => `M${pts.map(([lon, lat]) => polar(lon, lat).map((v) => v.toFixed(1)).join(' ')).join(' L')} Z`);

const CITIES = [
  { id: 'london', lon: 0, lat: 51.5, zone: 0 },
  { id: 'hanoi', lon: 105.85, lat: 21.03, zone: 7 },
] as const;

const PLANETS = [
  { id: 'mercury', r: 3, colour: '#a8a29e' },
  { id: 'venus', r: 5, colour: '#fcd34d' },
  { id: 'earth', r: 5.5, colour: '#3b82f6' },
  { id: 'mars', r: 4, colour: '#dc2626' },
  { id: 'jupiter', r: 11, colour: '#d6a36c' },
  { id: 'saturn', r: 9, colour: '#e9c46a' },
  { id: 'uranus', r: 7, colour: '#7dd3fc' },
  { id: 'neptune', r: 7, colour: '#2563eb' },
] as const;
type PlanetId = (typeof PLANETS)[number]['id'];
/** Each planet's x on the strip: in order, each one a little gap beyond the last. */
const PLACED = PLANETS.reduce<{ list: ((typeof PLANETS)[number] & { x: number })[]; x: number }>(
  (acc, p) => ({ list: [...acc.list, { ...p, x: acc.x + p.r + 14 }], x: acc.x + p.r * 2 + 18 }),
  { list: [], x: 24 },
).list;

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .es-rays { animation: es-spin 30s linear infinite; transform-box: fill-box; transform-origin: center; }
  .es-glow { animation: es-glow 2.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
  .es-beam { animation: es-beam 1.6s linear infinite; }
  .es-twinkle { animation: es-twinkle 2s ease-in-out infinite alternate; }
  .es-ring { animation: es-ring 1.4s linear infinite; }
  .es-orbit { animation: es-orbit 9s ease-in-out infinite alternate; transform-box: view-box; transform-origin: -60px 55px; }
}
@keyframes es-spin { to { transform: rotate(360deg); } }
@keyframes es-glow { from { transform: scale(0.92); opacity: 0.55; } to { transform: scale(1.1); opacity: 0.85; } }
@keyframes es-beam { to { stroke-dashoffset: -24; } }
@keyframes es-twinkle { from { opacity: 0.2; } to { opacity: 1; } }
@keyframes es-ring { to { stroke-dashoffset: -16; } }
@keyframes es-orbit { from { transform: rotate(-2.5deg); } to { transform: rotate(2.5deg); } }
`;

const clock = (h: number) => {
  const m = Math.round((((h % 24) + 24) % 24) * 60) % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/** Spin the Earth under the Sun: day and night, time zones and clocks in London and Hà Nội. */
function Spin() {
  const { t } = useTranslation('learn');
  const [hour, setHour] = useState(6);
  const [playing, setPlaying] = useState(false);
  const last = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    last.current = null;
    const tick = (now: number) => {
      const dt = last.current === null ? 0 : now - last.current;
      last.current = now;
      setHour((h) => (h + (dt / DAY_MS) * 24) % 24);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  // The longitude under the noon Sun; the drawing turns so it always faces left, toward the Sun.
  const subsolar = (12 - hour) * 15;
  const where = (lon: number, lat: number) => polar(lon - subsolar, lat);
  const isDay = (lon: number) => Math.cos(((lon - subsolar) * Math.PI) / 180) > 0;

  return (
    <section aria-labelledby="es-title" className="flex flex-col gap-2">
      <h3 id="es-title" className="font-display text-base font-extrabold">{t('visuals.spin.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.spin.lead')}</p>
      <svg viewBox="0 0 360 224" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.spin.title')}: ${t('visuals.spin.clock', { place: t('visuals.spin.hanoi'), time: clock(hour + 7) })}`}>
        <defs>
          <SvgTextures />
          <clipPath id="es-earth">
            <circle cx={CX} cy={CY} r={R} />
          </clipPath>
          <linearGradient id="es-night" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#0f172a" stopOpacity="0" />
            <stop offset="0.08" stopColor="#0f172a" stopOpacity="0.68" />
            <stop offset="1" stopColor="#0f172a" stopOpacity="0.78" />
          </linearGradient>
          <radialGradient id="es-halo" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.45" stopColor="#fde047" stopOpacity="0.9" />
            <stop offset="1" stopColor="#fde047" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="es-sun" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fef9c3" />
            <stop offset="0.6" stopColor="#fde047" />
            <stop offset="1" stopColor="#f59e0b" />
          </radialGradient>
        </defs>
        <rect width="360" height="224" fill="#0b1026" />
        {[[20, 20], [70, 200], [130, 30], [300, 18], [344, 200], [110, 180], [340, 100], [180, 12]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.1" fill="#ffffff" className="es-twinkle" style={{ animationDelay: `${-i * 0.5}s` }} />
        ))}
        {/* the Sun and its light */}
        <circle cx="22" cy={CY} r="58" fill="url(#es-halo)" className="es-glow" />
        <g className="es-rays" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return <line key={i} x1={22 + Math.cos(a) * 34} y1={CY + Math.sin(a) * 34} x2={22 + Math.cos(a) * 42} y2={CY + Math.sin(a) * 42} />;
          })}
        </g>
        <circle cx="22" cy={CY} r="28" fill="url(#es-sun)" />
        <g stroke="#fde68a" strokeWidth="1.4" strokeDasharray="8 16" opacity="0.65">
          {[-70, -40, -12, 12, 40, 70].map((dy) => (
            <line key={dy} x1="58" y1={CY + dy * 0.9} x2={CX - Math.sqrt(Math.max(0, R * R - dy * dy))} y2={CY + dy * 0.9} className="es-beam" />
          ))}
        </g>
        {/* the Earth: oceans, continents and time-zone slices turning together */}
        <g clipPath="url(#es-earth)">
          <circle cx={CX} cy={CY} r={R} fill="url(#tex-sea)" />
          <g transform={`rotate(${subsolar} ${CX} ${CY})`}>
            {LAND_PATHS.map((d, i) => (
              <g key={i}>
                <path d={d} fill="url(#tex-grass)" />
                <path d={d} fill="#84cc16" opacity="0.45" stroke="#ecfccb" strokeWidth="1.2" strokeLinejoin="round" />
              </g>
            ))}
            <circle cx={CX} cy={CY} r={R * 0.12} fill="url(#tex-ice)" opacity="0.75" />
            <g stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.7">
              {Array.from({ length: 24 }, (_, i) => {
                const a = ((i * 15 + 7.5) * Math.PI) / 180;
                return <line key={i} x1={CX} y1={CY} x2={CX - R * Math.cos(a)} y2={CY + R * Math.sin(a)} />;
              })}
            </g>
            {/* zone 0 (Greenwich) and zone 7 (Vietnam) */}
            {[0, 7].map((z) => {
              const a0 = ((z * 15 - 7.5) * Math.PI) / 180;
              const a1 = ((z * 15 + 7.5) * Math.PI) / 180;
              return (
                <path
                  key={z}
                  d={`M${CX} ${CY} L${CX - R * Math.cos(a0)} ${CY + R * Math.sin(a0)} A${R} ${R} 0 0 0 ${CX - R * Math.cos(a1)} ${CY + R * Math.sin(a1)} Z`}
                  fill={z ? '#facc15' : '#f472b6'}
                  opacity="0.18"
                />
              );
            })}
          </g>
          {/* night: the half turned away from the Sun */}
          <rect x={CX - 2} y={CY - R} width={R + 4} height={R * 2} fill="url(#es-night)" />
        </g>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#93c5fd" strokeWidth="2" opacity="0.6" />
        {/* the spin direction */}
        <path d={`M${CX + 36} ${CY - R - 8} A${R + 8} ${R + 8} 0 0 0 ${CX - 36} ${CY - R - 8}`} fill="none" stroke="#e2e8f0" strokeWidth="1.5" markerEnd="url(#es-arrow)" />
        <defs>
          <marker id="es-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="#e2e8f0" />
          </marker>
        </defs>
        {/* cities, with upright labels */}
        {CITIES.map((c) => {
          const [x, y] = where(c.lon, c.lat);
          return (
            <g key={c.id}>
              <circle cx={x} cy={y} r="4" fill={c.zone ? '#facc15' : '#f472b6'} stroke="#ffffff" strokeWidth="1.5" />
              <text x={x} y={y - 7} fontSize="8.5" fontWeight="900" textAnchor="middle" fill="#ffffff" paintOrder="stroke" stroke="#0f172a" strokeWidth="2.5">
                {t(`visuals.spin.${c.id}`)}
              </text>
            </g>
          );
        })}
        <g fontSize="8" fontWeight="900" textAnchor="middle">
          <text x={CX - R / 2} y={CY + R + 14} fill="#fde68a">{t('visuals.spin.day')}</text>
          <text x={CX + R / 2} y={CY + R + 14} fill="#94a3b8">{t('visuals.spin.night')}</text>
          <text x="22" y={CY + 58} fill="#fde68a">{t('visuals.spin.sun')}</text>
        </g>
      </svg>
      <div className="flex items-center gap-2">
        <label className="flex flex-1 flex-col gap-1 text-xs font-black text-[#4a4f68]">
          {t('visuals.spin.hour')}: {clock(hour)}
          <input
            type="range"
            min={0}
            max={23.99}
            step={0.05}
            value={hour}
            onChange={(e) => {
              setPlaying(false);
              setHour(Number(e.target.value));
            }}
            className="w-full accent-[#2563eb]"
            aria-valuetext={clock(hour)}
          />
        </label>
        <GameButton color={playing ? 'grey' : 'green'} size="sm" onClick={() => setPlaying((p) => !p)}>
          {playing ? t('visuals.spin.pause') : t('visuals.spin.play')}
        </GameButton>
      </div>
      <GameWell className="grid grid-cols-2 gap-2 px-3 py-2">
        {CITIES.map((c) => (
          <p key={c.id} className="flex flex-col text-sm leading-snug" aria-live="polite">
            <span className="font-display text-base font-extrabold">{t('visuals.spin.clock', { place: t(`visuals.spin.${c.id}`), time: clock(hour + c.zone) })}</span>
            <span className={`text-xs font-black ${isDay(c.lon) ? 'text-[#b45309]' : 'text-[#334155]'}`}>{isDay(c.lon) ? t('visuals.spin.isDay') : t('visuals.spin.isNight')}</span>
          </p>
        ))}
      </GameWell>
    </section>
  );
}

/** The eight planets in order from the Sun (sizes and gaps not to scale); tap one to read about it. */
function Planets() {
  const { t } = useTranslation('learn');
  const [pick, setPick] = useState<PlanetId>('earth');

  return (
    <section aria-labelledby="es-planets" className="flex flex-col gap-2">
      <h3 id="es-planets" className="font-display text-base font-extrabold">{t('visuals.spin.planetsTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.spin.planetsLead')}</p>
      <svg viewBox="0 0 360 110" className="w-full rounded-xl" role="img" aria-label={t('visuals.spin.planetsTitle')}>
        <rect width="360" height="110" fill="#0b1026" />
        <circle cx="-60" cy="55" r="78" fill="#fde047" />
        <circle cx="-60" cy="55" r="98" fill="#fde047" opacity="0.18" className="es-glow" />
        <g fill="none" stroke="#ffffff" strokeOpacity="0.15">
          {PLACED.map((p) => (
            <circle key={p.id} cx="-60" cy="55" r={p.x + 60} />
          ))}
        </g>
        {PLACED.map((p, i) => (
          <g key={p.id} className="es-orbit" style={{ animationDelay: `${-i * 1.3}s`, cursor: 'pointer' }} onClick={() => setPick(p.id)}>
            <circle cx={p.x} cy="55" r={p.r + 8} fill="transparent" />
            {p.id === 'saturn' && <ellipse cx={p.x} cy="55" rx={p.r + 6} ry="3" fill="none" stroke="#fde68a" strokeWidth="1.6" />}
            <circle cx={p.x} cy="55" r={p.r} fill={p.colour} />
            {p.id === 'earth' && <path d={`M${p.x - 3} 53 q2 -2 4 0 q1 2 -1 3 z`} fill="#22c55e" />}
            {pick === p.id && <circle cx={p.x} cy="55" r={p.r + 5} fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="4 3" className="es-ring" />}
          </g>
        ))}
      </svg>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('visuals.spin.planetsTitle')}>
        {PLANETS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={pick === p.id}
            onClick={() => setPick(p.id)}
            className={`flex min-h-[36px] items-center gap-1.5 rounded-full px-2.5 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${pick === p.id ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'}`}
          >
            <span className="h-3 w-3 rounded-full" style={{ background: p.colour }} aria-hidden="true" />
            {t(`visuals.spin.planets.${p.id}.name`)}
          </button>
        ))}
      </div>
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <p className="font-display text-base font-extrabold" aria-live="polite">{t(`visuals.spin.planets.${pick}.name`)}</p>
        <p className="text-sm leading-snug">{t(`visuals.spin.planets.${pick}.fact`)}</p>
      </GameWell>
    </section>
  );
}

/** Day and night on a spinning Earth, and the Earth's place in the Solar System. */
export default function EarthSpin() {
  return (
    <div className="flex flex-col gap-4">
      <style>{motionCss(STYLE)}</style>
      <Spin />
      <Planets />
    </div>
  );
}
