import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { CSSProperties } from 'react';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

/** Beaufort scale speeds (km/h), level 0-12. */
const BEAUFORT_KMH = ['< 1', '1-5', '6-11', '12-19', '20-28', '29-38', '39-49', '50-61', '62-74', '75-88', '89-102', '103-117', '≥ 118'];

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .wl-flow { stroke-dasharray: 10 6; animation: wl-flow 0.8s linear infinite; }
  .wl-waves { animation: wl-waves 2.5s linear infinite; }
  .wl-gust { animation: wl-gust var(--gust-s) ease-in-out infinite alternate; }
}
@keyframes wl-flow { to { stroke-dashoffset: -16; } }
@keyframes wl-waves { from { transform: translateX(0); } to { transform: translateX(-20px); } }
@keyframes wl-gust { from { transform: rotate(calc(var(--lean) - var(--sway))); } to { transform: rotate(calc(var(--lean) + var(--sway))); } }
`;

/** One air-flow arrow of the breeze loop; the dashes travel the way the air moves. */
function Arrow({ d, color }: { d: string; color: string }) {
  return <path d={d} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" markerEnd="url(#wl-arrow)" className="wl-flow" />;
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

  let waves = 'M-20 153';
  for (let i = 0; i < 10; i++) waves += ' q5 -3 10 0 t10 0';
  // Beaufort tree: leans further and whips faster as the wind gets stronger.
  const gust = {
    '--lean': `${level * 4}deg`,
    '--sway': `${level === 0 ? 0 : 1 + level * 0.9}deg`,
    '--gust-s': `${Math.max(0.25, 2.2 - level * 0.16)}s`,
    transform: `rotate(${level * 4}deg)`,
    transformBox: 'view-box',
    transformOrigin: '22px 44px',
  } as CSSProperties;

  return (
    <div className="flex flex-col gap-3">
      <style>{motionCss(STYLE)}</style>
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
            <SvgTextures />
            <marker id="wl-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill={air} />
            </marker>
            <linearGradient id="wl-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={night ? '#0f172a' : '#6cb8f0'} style={{ transition: 'stop-color 0.6s' }} />
              <stop offset="1" stopColor={night ? '#334155' : '#e0f2fe'} style={{ transition: 'stop-color 0.6s' }} />
            </linearGradient>
            <filter id="wl-blur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
            <clipPath id="wl-sea-clip">
              <rect x="0" y="150" width="170" height="40" />
            </clipPath>
          </defs>
          <rect width="340" height="190" fill="url(#wl-sky)" />
          {night ? (
            <g>
              {[[40, 20], [120, 34], [200, 16], [250, 42], [160, 60]].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="1.2" fill="#ffffff" className="motion-safe:animate-pulse" />
              ))}
              <circle cx="300" cy="28" r="14" fill="#f1f5f9" opacity="0.35" filter="url(#wl-blur)" />
              <circle cx="300" cy="28" r="10" fill="#f1f5f9" />
              <circle cx="305" cy="24" r="9" fill="#0f172a" />
            </g>
          ) : (
            <g>
              <circle cx="300" cy="28" r="20" fill="#fde68a" opacity="0.55" filter="url(#wl-blur)" />
              <circle cx="300" cy="28" r="12" fill="#fde047" stroke="#f59e0b" strokeWidth="2" />
            </g>
          )}
          {/* sea on the left, land (a little higher) on the right */}
          <rect x="0" y="150" width="170" height="40" fill="url(#tex-sea)" />
          <g clipPath="url(#wl-sea-clip)">
            <path d={waves} fill="none" stroke="#e0f2fe" strokeOpacity="0.8" strokeWidth="1.5" className="wl-waves" />
          </g>
          <path d="M170 150 L170 142 L340 142 L340 190 L170 190 Z" fill="url(#tex-soil)" />
          <rect x="170" y="140" width="170" height="8" fill="url(#tex-grass)" />
          {/* east of the rising/sinking arrow at x 250, clear of the low arrow at y 135 */}
          <TreeSprite cell={49} x={272} y={145} size={16} />
          <TreeSprite cell={33} x={294} y={144} size={22} />
          <TreeSprite cell={37} x={322} y={144} size={24} />
          {/* night darkens the ground and sea */}
          <rect x="0" y="140" width="340" height="50" fill="#0f172a" opacity={night ? 0.45 : 0} className="transition-opacity duration-500" />
          <text x="85" y="176" fontSize="12" fontWeight="800" fill="#fff" textAnchor="middle" stroke="#1e3a8a" strokeWidth="2.5" paintOrder="stroke">{t('visuals.wind.sea')}</text>
          <text x="255" y="172" fontSize="12" fontWeight="800" fill="#fff" textAnchor="middle" stroke="#422006" strokeWidth="2.5" paintOrder="stroke">{t('visuals.wind.land')}</text>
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
          <svg viewBox="0 0 44 46" className="h-14 w-14 shrink-0 overflow-visible" aria-hidden="true">
            <ellipse cx="22" cy="44" rx="14" ry="2" fill="#2b2f45" opacity="0.15" />
            <g className="wl-gust" style={gust}>
              <TreeSprite cell={37} x={22} y={44} size={42} />
            </g>
          </svg>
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
