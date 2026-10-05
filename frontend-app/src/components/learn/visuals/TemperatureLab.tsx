import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';

const SEA_LEVEL_C = 30;
/** Average drop in air temperature with height (the figure used in Vietnamese grade 6 geography). */
const LAPSE_PER_100M = 0.6;
const MAX_ALT = 3200;
const ALT_PLACES = [
  { id: 'beach', alt: 0 },
  { id: 'dalat', alt: 1500 },
  { id: 'fansipan', alt: 3143 },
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
      <section aria-labelledby="tl-alt" className="flex flex-col gap-2">
        <h3 id="tl-alt" className="font-display text-base font-extrabold">{t('visuals.temp.altTitle')}</h3>
        <p className="text-sm leading-snug">{t('visuals.temp.altLead')}</p>
        <div className="flex items-stretch gap-2">
          <svg viewBox="0 0 300 200" className="min-w-0 flex-1 rounded-xl" role="img" aria-label={t('visuals.temp.altTitle')}>
            <rect width="300" height="200" fill="#d6ecff" />
            <rect y="180" width="300" height="20" fill="#3b82f6" />
            <path d={`M0 200 L${FOOT.x} ${FOOT.y} L${PEAK.x} ${PEAK.y} L300 120 L300 200 Z`} fill="#4d7c0f" />
            <path d={`M${PEAK.x - 26} ${PEAK.y + 16} L${PEAK.x} ${PEAK.y} L${PEAK.x + 18} ${PEAK.y + 10} L${PEAK.x + 6} ${PEAK.y + 10} L${PEAK.x} ${PEAK.y + 16} L${PEAK.x - 10} ${PEAK.y + 12} Z`} fill="#f8fafc" />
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
          <rect width="300" height="230" fill="#1e2a4a" />
          <text x="150" y="22" fontSize="20" textAnchor="middle">☀️</text>
          {/* the beam: same width every time, from the Sun straight down */}
          <polygon points={`${cx - half},30 ${cx + half},30 ${p2.x},${p2.y} ${p1.x},${p1.y}`} fill="#fde047" fillOpacity="0.55" />
          {/* the ground, tilted by the latitude */}
          <line x1={cx - groundDx} y1={cy + groundDy} x2={cx + groundDx} y2={cy - groundDy} stroke="#65a30d" strokeWidth="6" strokeLinecap="round" />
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
