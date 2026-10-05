import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';

/** Beaufort scale speeds (km/h), level 0-12. */
const BEAUFORT_KMH = ['< 1', '1-5', '6-11', '12-19', '20-28', '29-38', '39-49', '50-61', '62-74', '75-88', '89-102', '103-117', '≥ 118'];

/** One air-flow arrow of the breeze loop. */
function Arrow({ d, color }: { d: string; color: string }) {
  return <path d={d} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" markerEnd="url(#wl-arrow)" className="motion-safe:animate-pulse" />;
}

/** Wind lab: a sea breeze / land breeze loop (day or night) and the Beaufort scale. */
export default function WindLab() {
  const { t } = useTranslation('learn');
  const [night, setNight] = useState(false);
  const [level, setLevel] = useState(3);
  const levels = t('visuals.wind.levels', { returnObjects: true }) as { name: string; see: string }[];
  // Day: low pressure over the warm land (right), air flows sea → land at the surface. Night: reversed.
  const lowX = night ? 90 : 250;
  const highX = night ? 250 : 90;
  const air = night ? '#93c5fd' : '#f97316';
  // The legend lines start with the letter used on the drawing (H/L in English, C/T in Vietnamese).
  const lowMark = t('visuals.wind.low').charAt(0);
  const highMark = t('visuals.wind.high').charAt(0);

  return (
    <div className="flex flex-col gap-3">
      <section aria-labelledby="wl-breeze" className="flex flex-col gap-2">
        <h3 id="wl-breeze" className="font-display text-base font-extrabold">{t('visuals.wind.breezeTitle')}</h3>
        <p className="text-sm leading-snug">{t('visuals.wind.breezeLead')}</p>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="group" aria-label={t('visuals.wind.breezeTitle')}>
          {[false, true].map((n) => (
            <button
              key={String(n)}
              type="button"
              aria-pressed={night === n}
              onClick={() => setNight(n)}
              className={`min-h-[40px] rounded-lg text-sm font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${night === n ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
            >
              {n ? `🌙 ${t('visuals.wind.night')}` : `☀️ ${t('visuals.wind.day')}`}
            </button>
          ))}
        </div>
        <svg viewBox="0 0 340 190" className="w-full rounded-xl" role="img" aria-label={night ? t('visuals.wind.nightText') : t('visuals.wind.dayText')}>
          <defs>
            <marker id="wl-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill={air} />
            </marker>
          </defs>
          <rect width="340" height="190" fill={night ? '#1e2a4a' : '#bfe3ff'} />
          <text x="300" y="30" fontSize="24" textAnchor="middle">{night ? '🌙' : '☀️'}</text>
          {/* sea on the left, land (a little higher) on the right */}
          <rect x="0" y="150" width="170" height="40" fill={night ? '#1d4ed8' : '#3b82f6'} />
          <path d="M170 150 L170 142 L340 142 L340 190 L170 190 Z" fill={night ? '#3f6212' : '#65a30d'} />
          <text x="85" y="176" fontSize="12" fontWeight="800" fill="#fff" textAnchor="middle">{t('visuals.wind.sea')}</text>
          <text x="255" y="172" fontSize="12" fontWeight="800" fill="#fff" textAnchor="middle">{t('visuals.wind.land')}</text>
          {/* the loop: rising over the warm side, sinking over the cool side */}
          <Arrow color={air} d={`M${lowX} 130 L${lowX} 70`} />
          <Arrow color={air} d={`M${lowX + (night ? 25 : -25)} 55 L${highX + (night ? -25 : 25)} 55`} />
          <Arrow color={air} d={`M${highX} 70 L${highX} 125`} />
          <Arrow color={air} d={`M${highX + (night ? -25 : 25)} 135 L${lowX + (night ? 25 : -25)} 135`} />
          <text x={lowX} y="105" dx={night ? 14 : -14} fontSize="16" fontWeight="900" fill="#dc2626" textAnchor="middle" stroke="#fff" strokeWidth="3" paintOrder="stroke">{lowMark}</text>
          <text x={highX} y="105" dx={night ? -14 : 14} fontSize="16" fontWeight="900" fill="#1d4ed8" textAnchor="middle" stroke="#fff" strokeWidth="3" paintOrder="stroke">{highMark}</text>
        </svg>
        <ul className="flex flex-col gap-0.5 text-xs font-bold">
          <li className="text-[#b91c1c]">{t('visuals.wind.low')}</li>
          <li className="text-[#1d4ed8]">{t('visuals.wind.high')}</li>
        </ul>
        <GameWell className="px-3 py-2 text-sm leading-snug">
          <p aria-live="polite">{night ? t('visuals.wind.nightText') : t('visuals.wind.dayText')}</p>
        </GameWell>
      </section>

      <section aria-labelledby="wl-beaufort" className="flex flex-col gap-2">
        <h3 id="wl-beaufort" className="font-display text-base font-extrabold">{t('visuals.wind.beaufortTitle')}</h3>
        <p className="text-sm leading-snug">{t('visuals.wind.beaufortLead')}</p>
        <input
          type="range"
          min={0}
          max={12}
          step={1}
          value={level}
          onChange={(e) => setLevel(Number(e.target.value))}
          aria-label={t('visuals.wind.beaufortTitle')}
          aria-valuetext={`${t('visuals.wind.level', { n: level })}: ${levels[level]?.name}`}
          className="min-h-[44px] w-full accent-[#0b4f8a]"
        />
        <GameWell className="flex items-center gap-3 px-3 py-2">
          <span aria-hidden="true" className="inline-block text-4xl transition-transform duration-300" style={{ transform: `rotate(${Math.min(level, 12) * 4}deg)` }}>
            🌳
          </span>
          <div className="min-w-0">
            <p className="font-display text-base font-extrabold">
              {t('visuals.wind.level', { n: level })} · {levels[level]?.name}
            </p>
            <p className="text-xs font-bold text-[#4a4f68]">{t('visuals.wind.speed', { range: BEAUFORT_KMH[level] })}</p>
            <p className="text-sm leading-snug" aria-live="polite">{levels[level]?.see}</p>
          </div>
        </GameWell>
        <p className="text-[11px] italic text-[#4a4f68]">{t('visuals.wind.note')}</p>
      </section>
    </div>
  );
}
