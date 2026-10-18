import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .tl-cloud { animation: tl-drift 16s ease-in-out infinite alternate; }
  .tl-rays { animation: tl-spin 22s linear infinite; transform-box: fill-box; transform-origin: center; }
  .tl-beam { animation: tl-beam 0.9s linear infinite; }
}
@keyframes tl-drift { from { transform: translateX(-10px); } to { transform: translateX(10px); } }
@keyframes tl-spin { to { transform: rotate(360deg); } }
@keyframes tl-beam { to { stroke-dashoffset: -18; } }
`;

/** Trees up the mountain: leafy at the foot, pines higher up, snowy near the top (k = share of the climb). */
const SLOPE_TREES = [
  { cell: 33, k: 0.05, size: 18 },
  { cell: 49, k: 0.14, size: 15 },
  { cell: 37, k: 0.24, size: 16 },
  { cell: 68, k: 0.42, size: 15 },
  { cell: 68, k: 0.54, size: 13 },
  { cell: 67, k: 0.68, size: 12 },
  { cell: 66, k: 0.8, size: 11 },
];

const SEA_LEVEL_C = 30;
/** Average drop in air temperature with height (the figure used in Vietnamese grade 6 geography). */
const LAPSE_PER_100M = 0.6;
const MAX_ALT = 3200;
const ALT_PLACES = [
  { id: 'beach', alt: 0 },
  { id: 'dalat', alt: 1500 },
  { id: 'fansipan', alt: 3147 },
] as const;

const SUN_PLACES = [
  { id: 'equator', lat: 0 },
  { id: 'hanoi', lat: 21 },
  { id: 'paris', lat: 49 },
  { id: 'arctic', lat: 66.5 },
] as const;
const MAX_LAT = 75;

/** Mountain outline: sea level at the left foot, the summit (MAX_ALT) at x=260. */
const FOOT = { x: 20, y: 180 };
const PEAK = { x: 260, y: 30 };

const chip = (active: boolean) =>
  `min-h-[36px] rounded-full px-2.5 text-[11px] font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${
    active ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'
  }`;

/** Temperature lab: climb a mountain (it gets colder), and see sunlight spread out away from the equator. */
export default function TemperatureLab() {
  const { t, i18n } = useTranslation('learn');
  const [alt, setAlt] = useState(0);
  const [lat, setLat] = useState(21);
  const fmt = (n: number, digits = 0) => n.toLocaleString(i18n.language, { maximumFractionDigits: digits, minimumFractionDigits: digits });

  const temp = SEA_LEVEL_C - (alt / 100) * LAPSE_PER_100M;
  const k = alt / MAX_ALT;
  const climber = { x: FOOT.x + (PEAK.x - FOOT.x) * k, y: FOOT.y + (PEAK.y - FOOT.y) * k };
  // Thermometer: 10 °C (empty) to 30 °C (full).
  const fill = Math.max(0, Math.min(1, (temp - 10) / 20));

  const rad = (Math.min(lat, MAX_LAT) * Math.PI) / 180;
  const spread = 1 / Math.cos(rad);
  const half = 25;
  const cx = 150;
  const cy = 120;
  const dy = half * Math.tan(rad);
  const p1 = { x: cx - half, y: cy + dy };
  const p2 = { x: cx + half, y: cy - dy };
  const groundDx = 120;
  const groundDy = groundDx * Math.tan(rad);

  return (
    <div className="flex flex-col gap-4">
      <style>{motionCss(STYLE)}</style>
      <section aria-labelledby="tl-alt" className="flex flex-col gap-2">
        <h3 id="tl-alt" className="font-display text-base font-extrabold">{t('visuals.temp.altTitle')}</h3>
        <p className="text-sm leading-snug">{t('visuals.temp.altLead')}</p>
        <div className="flex items-stretch gap-2">
          <svg viewBox="0 0 300 200" className="min-w-0 flex-1 rounded-xl" role="img" aria-label={t('visuals.temp.altTitle')}>
            <defs>
              <SvgTextures />
              <linearGradient id="tl-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#6cb8f0" />
                <stop offset="1" stopColor="#e0f2fe" />
              </linearGradient>
              <linearGradient id="tl-height" x1="0" y1="1" x2="0" y2="0">
                {/* grass at the foot fading to bare rock higher up */}
                <stop offset="0.45" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="0.75" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
              <mask id="tl-grass-mask">
                <rect width="300" height="200" fill="url(#tl-height)" />
              </mask>
              <clipPath id="tl-sea-clip">
                <rect y="180" width="300" height="20" />
              </clipPath>
            </defs>
            <rect width="300" height="200" fill="url(#tl-sky)" />
            <g fill="#ffffff" opacity="0.9" className="tl-cloud" filter="url(#tx-fluffy)">
              <ellipse cx="70" cy="40" rx="20" ry="6" />
              <ellipse cx="82" cy="35" rx="12" ry="7" />
              <ellipse cx="190" cy="70" rx="16" ry="5" />
            </g>
            <rect y="180" width="300" height="20" fill="url(#tex-sea)" />
            <path d={`M0 200 L${FOOT.x} ${FOOT.y} L${PEAK.x} ${PEAK.y} L300 120 L300 200 Z`} fill="url(#tex-rock)" />
            <path d={`M0 200 L${FOOT.x} ${FOOT.y} L${PEAK.x} ${PEAK.y} L300 120 L300 200 Z`} fill="url(#tex-grass)" mask="url(#tl-grass-mask)" />
            <path d={`M${PEAK.x - 26} ${PEAK.y + 16} L${PEAK.x} ${PEAK.y} L${PEAK.x + 18} ${PEAK.y + 10} L${PEAK.x + 6} ${PEAK.y + 10} L${PEAK.x} ${PEAK.y + 16} L${PEAK.x - 10} ${PEAK.y + 12} Z`} fill="#f8fafc" />
            {SLOPE_TREES.map((tr, i) => (
              <TreeSprite
                key={i}
                cell={tr.cell}
                x={FOOT.x + (PEAK.x - FOOT.x) * tr.k + 12}
                y={FOOT.y + (PEAK.y - FOOT.y) * tr.k + 9}
                size={tr.size}
              />
            ))}
            {ALT_PLACES.map((p) => {
              const kk = p.alt / MAX_ALT;
              const x = FOOT.x + (PEAK.x - FOOT.x) * kk;
              const y = FOOT.y + (PEAK.y - FOOT.y) * kk;
              return <circle key={p.id} cx={x} cy={y} r="3.5" fill="#fde68a" stroke="#2b2f45" strokeWidth="1.5" />;
            })}
            <g style={{ transform: `translate(${climber.x}px, ${climber.y}px)` }} className="transition-transform duration-300">
              <text y="-8" fontSize="20" textAnchor="middle">🧗</text>
            </g>
          </svg>
          {/* thermometer */}
          <div className="flex w-12 shrink-0 flex-col items-center gap-1" aria-hidden="true">
            <div className="relative h-full min-h-[120px] w-4 overflow-hidden rounded-full bg-white ring-2 ring-[#2b2f45]">
              <div className="absolute inset-x-0 bottom-0 rounded-full bg-gradient-to-t from-[#dc2626] to-[#f97316] transition-[height] duration-300" style={{ height: `${Math.max(6, fill * 100)}%` }} />
            </div>
            <span className="h-5 w-5 rounded-full bg-[#dc2626] ring-2 ring-[#2b2f45]" />
          </div>
        </div>
        <label className="flex flex-col gap-1 text-sm font-extrabold">
          <span>{t('visuals.temp.height')}: {fmt(alt)} m</span>
          <input
            type="range"
            min={0}
            max={MAX_ALT}
            step={50}
            value={alt}
            onChange={(e) => setAlt(Number(e.target.value))}
            aria-valuetext={`${fmt(alt)} m, ${fmt(temp, 1)} °C`}
            className="min-h-[44px] w-full accent-[#dc2626]"
          />
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('visuals.temp.height')}>
          {ALT_PLACES.map((p) => (
            <button key={p.id} type="button" aria-pressed={alt === p.alt} onClick={() => setAlt(p.alt)} className={chip(alt === p.alt)}>
              {t(`visuals.temp.places.${p.id}`)}
            </button>
          ))}
        </div>
        <GameWell className="grid grid-cols-2 gap-2 px-3 py-2">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wide text-[#4a4f68]">{t('visuals.temp.seaLevel')}</p>
            <p className="font-display text-xl font-extrabold">{fmt(SEA_LEVEL_C)} °C</p>
          </div>
          <div>
            <p className="text-[11px] font-black uppercase tracking-wide text-[#4a4f68]">{t('visuals.temp.temp')}</p>
            <p className="font-display text-xl font-extrabold text-[#b91c1c]" aria-live="polite">{fmt(temp, 1)} °C</p>
          </div>
        </GameWell>
        <p className="text-[11px] italic text-[#4a4f68]">{t('visuals.temp.altNote')}</p>
      </section>

      <section aria-labelledby="tl-sun" className="flex flex-col gap-2">
        <h3 id="tl-sun" className="font-display text-base font-extrabold">{t('visuals.temp.sunTitle')}</h3>
        <p className="text-sm leading-snug">{t('visuals.temp.sunLead')}</p>
        <svg viewBox="0 0 300 230" className="w-full max-w-[360px] self-center rounded-xl" role="img" aria-label={t('visuals.temp.spread', { x: fmt(spread, 2) })}>
          <defs>
            <SvgTextures />
            <filter id="tl-blur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
            <clipPath id="tl-beam-clip">
              <polygon points={`${cx - half},30 ${cx + half},30 ${p2.x},${p2.y} ${p1.x},${p1.y}`} />
            </clipPath>
          </defs>
          <rect width="300" height="230" fill="#1e2a4a" />
          {[[30, 40], [70, 190], [250, 60], [270, 200], [40, 140], [230, 150]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.2" fill="#ffffff" className="motion-safe:animate-pulse" />
          ))}
          {/* the Sun, with slowly turning rays */}
          <circle cx="150" cy="16" r="18" fill="#fde68a" opacity="0.5" filter="url(#tl-blur)" />
          <g className="tl-rays" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round">
            {Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2;
              return <line key={i} x1={150 + Math.cos(a) * 13} y1={16 + Math.sin(a) * 13} x2={150 + Math.cos(a) * 18} y2={16 + Math.sin(a) * 18} />;
            })}
          </g>
          <circle cx="150" cy="16" r="10" fill="#fde047" stroke="#f59e0b" strokeWidth="1.5" />
          {/* the beam: same width every time, from the Sun straight down; light streams along it */}
          <polygon points={`${cx - half},30 ${cx + half},30 ${p2.x},${p2.y} ${p1.x},${p1.y}`} fill="#fde047" fillOpacity="0.5" />
          <g clipPath="url(#tl-beam-clip)" stroke="#fffbeb" strokeWidth="2" strokeOpacity="0.8" strokeDasharray="6 12" strokeLinecap="round">
            {[-16, -6, 4, 14].map((dx) => (
              <line key={dx} x1={cx + dx} y1="30" x2={cx + dx} y2="220" className="tl-beam" />
            ))}
          </g>
          {/* the ground, tilted by the latitude */}
          <line x1={cx - groundDx} y1={cy + groundDy} x2={cx + groundDx} y2={cy - groundDy} stroke="url(#tex-grass)" strokeWidth="9" strokeLinecap="round" />
          <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#f97316" strokeWidth="8" strokeLinecap="round" />
        </svg>
        <label className="flex flex-col gap-1 text-sm font-extrabold">
          <span>{t('visuals.temp.latitude')}: {fmt(lat, lat % 1 ? 1 : 0)}°</span>
          <input
            type="range"
            min={0}
            max={MAX_LAT}
            step={0.5}
            value={lat}
            onChange={(e) => setLat(Number(e.target.value))}
            aria-valuetext={`${fmt(lat, 1)}°: ${t('visuals.temp.spread', { x: fmt(spread, 2) })}`}
            className="min-h-[44px] w-full accent-[#f59e0b]"
          />
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('visuals.temp.latitude')}>
          {SUN_PLACES.map((p) => (
            <button key={p.id} type="button" aria-pressed={lat === p.lat} onClick={() => setLat(p.lat)} className={chip(lat === p.lat)}>
              {t(`visuals.temp.sunPlaces.${p.id}`)}
            </button>
          ))}
        </div>
        <GameWell className="px-3 py-2">
          <p className="text-sm font-bold" aria-live="polite">{t('visuals.temp.spread', { x: fmt(spread, 2) })}</p>
        </GameWell>
        <p className="text-[11px] italic text-[#4a4f68]">{t('visuals.temp.sunNote')}</p>
      </section>
    </div>
  );
}
