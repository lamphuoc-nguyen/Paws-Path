import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures from './SvgTextures';
import { motionCss } from './motion';

// The orbit, seen at a slant as in the textbook's figure: 21 March at the back, 22 June on the left.
const OX = 180;
const OY = 96;
const RX = 118;
const RY = 52;
const TILT = 23.44;
const YEAR_MS = 14000;

/** Key dates as days of the year (1 January = 0). */
const KEY_DATES = [
  { id: 'mar21', day: 79 },
  { id: 'jun22', day: 172 },
  { id: 'sep23', day: 265 },
  { id: 'dec22', day: 355 },
] as const;

const PLACES = [
  { id: 'tromso', lat: 69.65 },
  { id: 'hanoi', lat: 21.03 },
  { id: 'singapore', lat: 1.35 },
  { id: 'sydney', lat: -33.87 },
] as const;

/** The Sun's latitude on a given day (a simple model that is close enough for daylight hours). */
const declination = (day: number) => TILT * Math.sin((2 * Math.PI * (day - 79)) / 365);

/** Hours from sunrise to sunset at a latitude on a given day. */
function daylight(lat: number, day: number) {
  const x = -Math.tan((lat * Math.PI) / 180) * Math.tan((declination(day) * Math.PI) / 180);
  if (x <= -1) return 24;
  if (x >= 1) return 0;
  return (2 * Math.acos(x) * 180) / Math.PI / 15;
}

function northSeason(day: number) {
  if (day >= 79 && day < 172) return 'spring';
  if (day >= 172 && day < 265) return 'summer';
  if (day >= 265 && day < 355) return 'autumn';
  return 'winter';
}
const OPPOSITE = { spring: 'autumn', summer: 'winter', autumn: 'spring', winter: 'summer' } as const;

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .os-rays { animation: os-spin 26s linear infinite; transform-box: fill-box; transform-origin: center; }
  .os-glow { animation: os-glow 2.2s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
  .os-bar { transition: width 0.3s ease; }
  .os-orbit { animation: os-dash 3s linear infinite; }
}
@keyframes os-spin { to { transform: rotate(360deg); } }
@keyframes os-glow { from { transform: scale(0.9); opacity: 0.5; } to { transform: scale(1.12); opacity: 0.85; } }
@keyframes os-dash { to { stroke-dashoffset: -20; } }
`;

/** The Earth going round the Sun on a tilted axis, with the seasons and hours of daylight it brings. */
export default function OrbitSeasons() {
  const { t, i18n } = useTranslation('learn');
  const [day, setDay] = useState(172);
  const [playing, setPlaying] = useState(false);
  const last = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    last.current = null;
    const tick = (now: number) => {
      const dt = last.current === null ? 0 : now - last.current;
      last.current = now;
      setDay((d) => (d + (dt / YEAR_MS) * 365) % 365);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const d = Math.floor(day);
  const psi = (2 * Math.PI * (day - 79)) / 365;
  const ex = OX - RX * Math.sin(psi);
  const ey = OY - RY * Math.cos(psi);
  // nearer (lower on the page) looks a little bigger
  const er = 20 + 6 * ((ey - (OY - RY)) / (2 * RY));
  // the lit half faces the Sun
  const toSun = (Math.atan2(OY - ey, OX - ex) * 180) / Math.PI;
  const ax = Math.sin((TILT * Math.PI) / 180);
  const ay = -Math.cos((TILT * Math.PI) / 180);
  const season = northSeason(d);
  const key = KEY_DATES.find((k) => Math.abs(k.day - d) <= 2);
  const dateLabel = new Date(2025, 0, 1 + d).toLocaleDateString(i18n.language === 'vi' ? 'vi-VN' : 'en-GB', { day: 'numeric', month: 'long' });
  const fmt = (h: number) => h.toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 1 });

  return (
    <section aria-labelledby="os-title" className="flex flex-col gap-2">
      <style>{motionCss(STYLE)}</style>
      <h3 id="os-title" className="font-display text-base font-extrabold">{t('visuals.orbit.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.orbit.lead')}</p>
      <svg viewBox="0 0 360 200" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.orbit.title')}: ${dateLabel}, ${t('visuals.orbit.north', { season: t(`visuals.orbit.seasons.${season}`) })}`}>
        <defs>
          <SvgTextures />
          <radialGradient id="os-sun" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fef9c3" />
            <stop offset="0.6" stopColor="#fde047" />
            <stop offset="1" stopColor="#f59e0b" />
          </radialGradient>
          <radialGradient id="os-halo" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.45" stopColor="#fde047" stopOpacity="0.9" />
            <stop offset="1" stopColor="#fde047" stopOpacity="0" />
          </radialGradient>
          <clipPath id="os-earth">
            <circle cx={ex} cy={ey} r={er} />
          </clipPath>
        </defs>
        <rect width="360" height="200" fill="#0b1026" />
        {[[16, 18], [60, 180], [120, 14], [250, 186], [340, 30], [330, 160], [24, 120], [200, 188]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1" fill="#ffffff" opacity="0.7" />
        ))}
        {/* the back half of the orbit, then the Sun, then the front half */}
        <path d={`M${OX - RX} ${OY} A${RX} ${RY} 0 0 1 ${OX + RX} ${OY}`} fill="none" stroke="#93c5fd" strokeOpacity="0.5" strokeWidth="1.4" strokeDasharray="6 4" className="os-orbit" />
        <circle cx={OX} cy={OY} r="44" fill="url(#os-halo)" className="os-glow" />
        <g className="os-rays" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return <line key={i} x1={OX + Math.cos(a) * 26} y1={OY + Math.sin(a) * 26} x2={OX + Math.cos(a) * 33} y2={OY + Math.sin(a) * 33} />;
          })}
        </g>
        <circle cx={OX} cy={OY} r="21" fill="url(#os-sun)" />
        <path d={`M${OX + RX} ${OY} A${RX} ${RY} 0 0 1 ${OX - RX} ${OY}`} fill="none" stroke="#93c5fd" strokeOpacity="0.7" strokeWidth="1.4" strokeDasharray="6 4" className="os-orbit" />
        {/* markers for the four key dates */}
        {KEY_DATES.map((k) => {
          const p = (2 * Math.PI * (k.day - 79)) / 365;
          const x = OX - RX * Math.sin(p);
          const y = OY - RY * Math.cos(p);
          return (
            <g key={k.id}>
              <circle cx={x} cy={y} r="3" fill={key?.id === k.id ? '#facc15' : '#cbd5e1'} />
              {/* outside the orbit, so the Earth never covers its own date */}
              <text x={x < OX - 10 ? 8 : x > OX + 10 ? 352 : x} y={y < OY - 10 ? y - 8 : y > OY + 10 ? y + 15 : y + 3} fontSize="7.5" fontWeight="800" fill="#e2e8f0" textAnchor={x < OX - 10 ? 'start' : x > OX + 10 ? 'end' : 'middle'}>
                {new Date(2025, 0, 1 + k.day).toLocaleDateString(i18n.language === 'vi' ? 'vi-VN' : 'en-GB', { day: 'numeric', month: 'short' })}
              </text>
            </g>
          );
        })}
        {/* the Earth: oceans and land, the dark half away from the Sun, the tilted axis */}
        <g clipPath="url(#os-earth)">
          <circle cx={ex} cy={ey} r={er} fill="url(#tex-sea)" />
          <path d={`M${ex - er * 0.6} ${ey - er * 0.35} q${er * 0.4} ${-er * 0.4} ${er * 0.8} ${-er * 0.1} q${er * 0.2} ${er * 0.4} ${-er * 0.3} ${er * 0.6} q${-er * 0.5} ${er * 0.1} ${-er * 0.5} ${-er * 0.5} z`} fill="url(#tex-grass)" />
          <path d={`M${ex + er * 0.1} ${ey + er * 0.2} q${er * 0.4} ${-er * 0.1} ${er * 0.5} ${er * 0.3} q${-er * 0.1} ${er * 0.4} ${-er * 0.4} ${er * 0.3} z`} fill="url(#tex-grass)" />
          <g transform={`rotate(${toSun} ${ex} ${ey})`}>
            <rect x={ex - er - 2} y={ey - er - 2} width={er + 2} height={er * 2 + 4} fill="#0f172a" opacity="0.62" />
          </g>
          {/* the equator, square to the axis */}
          <ellipse cx={ex} cy={ey} rx={er} ry={er * 0.22} fill="none" stroke="#fca5a5" strokeWidth="0.9" transform={`rotate(${TILT} ${ex} ${ey})`} />
        </g>
        <line x1={ex - ax * (er + 9)} y1={ey - ay * (er + 9)} x2={ex + ax * (er + 9)} y2={ey + ay * (er + 9)} stroke="#f8fafc" strokeWidth="1.6" />
        <text x={ex + ax * (er + 15)} y={ey + ay * (er + 15) + 3} fontSize="8" fontWeight="900" fill="#f8fafc" textAnchor="middle">N</text>
        <text x="8" y="194" fontSize="7" fontWeight="700" fill="#94a3b8">{t('visuals.orbit.notToScale')}</text>
      </svg>

      <div className="flex items-center gap-2">
        <label className="flex flex-1 flex-col gap-1 text-xs font-black text-[#4a4f68]">
          {t('visuals.orbit.month')}: {dateLabel}
          <input
            type="range"
            min={0}
            max={364}
            value={d}
            onChange={(e) => {
              setPlaying(false);
              setDay(Number(e.target.value));
            }}
            className="w-full accent-[#2563eb]"
            aria-valuetext={dateLabel}
          />
        </label>
        <GameButton color={playing ? 'grey' : 'green'} size="sm" onClick={() => setPlaying((p) => !p)}>
          {playing ? t('visuals.orbit.pause') : t('visuals.orbit.play')}
        </GameButton>
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('visuals.orbit.month')}>
        {KEY_DATES.map((k) => (
          <button
            key={k.id}
            type="button"
            aria-pressed={key?.id === k.id}
            onClick={() => {
              setPlaying(false);
              setDay(k.day);
            }}
            className={`min-h-[36px] rounded-full px-3 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${key?.id === k.id ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'}`}
          >
            {new Date(2025, 0, 1 + k.day).toLocaleDateString(i18n.language === 'vi' ? 'vi-VN' : 'en-GB', { day: 'numeric', month: 'short' })}
          </button>
        ))}
      </div>
      <GameWell className="flex flex-col gap-1.5 px-3 py-2">
        <p className="font-display text-base font-extrabold" aria-live="polite">{key ? t(`visuals.orbit.dates.${key.id}`) : dateLabel}</p>
        <p className="text-sm font-bold">
          {t('visuals.orbit.north', { season: t(`visuals.orbit.seasons.${season}`) })} · {t('visuals.orbit.south', { season: t(`visuals.orbit.seasons.${OPPOSITE[season]}`) })}
        </p>
        <p className="text-xs font-black uppercase tracking-wide text-[#4a4f68]">{t('visuals.orbit.dayTitle')}</p>
        <ul className="flex flex-col gap-1">
          {PLACES.map((p) => {
            const h = daylight(p.lat, day);
            return (
              <li key={p.id} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-2 text-xs font-bold">
                <span className="truncate">{t(`visuals.orbit.places.${p.id}`)}</span>
                <span className="h-3 overflow-hidden rounded-full bg-[#1e293b]">
                  <span className="os-bar block h-full rounded-full bg-[#facc15]" style={{ width: `${(h / 24) * 100}%` }} />
                </span>
                <span className="w-24 text-right font-black">{h >= 24 ? t('visuals.orbit.allDay') : h <= 0 ? t('visuals.orbit.allNight') : t('visuals.orbit.hours', { h: fmt(h) })}</span>
              </li>
            );
          })}
        </ul>
      </GameWell>
    </section>
  );
}
