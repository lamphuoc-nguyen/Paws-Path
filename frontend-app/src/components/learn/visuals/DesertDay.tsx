import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

const ITEMS = ['cactus', 'camel', 'fennec', 'oasis'] as const;
type Item = (typeof ITEMS)[number];
const GROUND = 150;

/** A simple model of a desert day: hottest mid-afternoon, coldest before dawn (°C). */
const tempAt = (h: number) => 22 + 20 * Math.sin(((h - 9) / 24) * 2 * Math.PI);
/** 0 at night, rising to 1 at noon. */
const daylight = (h: number) => Math.max(0, Math.sin(((h - 6) / 12) * Math.PI));
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .dd-walk { animation: dd-walk 14s linear infinite alternate; }
  .dd-step { animation: dd-step 0.6s ease-in-out infinite alternate; }
  .dd-shimmer { animation: dd-shimmer 1.2s ease-in-out infinite alternate; }
  .dd-twinkle { animation: dd-twinkle 2s ease-in-out infinite alternate; }
  .dd-rain { animation: dd-rain 0.7s linear infinite; }
  .dd-ring { animation: dd-ring 1.4s linear infinite; }
  .dd-swell { transition: transform 1.2s cubic-bezier(0.3, 1.4, 0.5, 1); }
}
@keyframes dd-walk { from { transform: translateX(0); } to { transform: translateX(70px); } }
@keyframes dd-step { from { transform: translateY(0); } to { transform: translateY(-1.5px); } }
@keyframes dd-shimmer { from { opacity: 0.15; transform: translateX(-3px); } to { opacity: 0.5; transform: translateX(3px); } }
@keyframes dd-twinkle { from { opacity: 0.2; } to { opacity: 1; } }
@keyframes dd-rain { from { transform: translateY(-10px); opacity: 0; } 30% { opacity: 1; } to { transform: translateY(60px); opacity: 0; } }
@keyframes dd-ring { to { stroke-dashoffset: -16; } }
`;

/** A day in the desert: heat and cold through 24 hours, and how life copes. */
export default function DesertDay() {
  const { t, i18n } = useTranslation('learn');
  const [hour, setHour] = useState(14);
  const [pick, setPick] = useState<Item>('cactus');
  const [rain, setRain] = useState(0);
  const [swollen, setSwollen] = useState(false);

  // a shower lasts a few seconds; the cactus keeps the water it stored
  useEffect(() => {
    if (!rain) return;
    const id = window.setTimeout(() => setRain(0), 2600);
    return () => window.clearTimeout(id);
  }, [rain]);

  const d = daylight(hour);
  const dusk = d > 0 && d < 0.35 ? 1 - d / 0.35 : 0;
  const sky = mix([11, 16, 38], [124, 196, 245], d);
  const temp = tempAt(hour);
  const sunA = ((hour - 6) / 12) * Math.PI;
  const moonA = (((hour + 6) % 24) / 12) * Math.PI;
  const sun = { x: 180 - Math.cos(sunA) * 150, y: 140 - Math.sin(sunA) * 120 };
  const moon = { x: 180 - Math.cos(moonA) * 150, y: 140 - Math.sin(moonA) * 110 };
  const fmt = (n: number) => n.toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 0 });
  const time = `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.round((hour % 1) * 60) % 60).padStart(2, '0')}`;
  const ring = { cactus: [70, 116, 26], camel: [176, 126, 34], fennec: [262, 140, 20], oasis: [318, 140, 30] }[pick];

  return (
    <section aria-labelledby="dd-title" className="flex flex-col gap-2">
      <style>{motionCss(STYLE)}</style>
      <h3 id="dd-title" className="font-display text-base font-extrabold">{t('visuals.desert.dayTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.desert.dayLead')}</p>
      <svg viewBox="0 0 360 200" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.desert.dayTitle')}: ${time}, ${fmt(temp)} °C`}>
        <defs>
          <SvgTextures />
          <linearGradient id="dd-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky} />
            <stop offset="1" stopColor={mix([30, 41, 59], [254, 240, 200], d)} />
          </linearGradient>
        </defs>
        <rect width="360" height="200" fill="url(#dd-sky)" />
        <rect width="360" height="200" fill="#f97316" opacity={dusk * 0.35} />
        {/* stars and Moon at night, the Sun by day */}
        {d === 0 && (
          <g fill="#ffffff">
            {[[30, 20], [80, 44], [130, 16], [210, 30], [260, 12], [310, 40], [340, 18], [160, 60], [50, 70]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="1.1" className="dd-twinkle" style={{ animationDelay: `${-i * 0.4}s` }} />
            ))}
          </g>
        )}
        {moon.y < GROUND && d < 0.2 && <circle cx={moon.x} cy={moon.y} r="10" fill="#f1f5f9" />}
        {sun.y < GROUND && (
          <g>
            <circle cx={sun.x} cy={sun.y} r="22" fill="#fde047" opacity="0.35" />
            <circle cx={sun.x} cy={sun.y} r="13" fill="#fde047" />
          </g>
        )}
        {rain > 0 && (
          <g>
            <g fill="#64748b" filter="url(#tx-fluffy)">
              <ellipse cx="90" cy="34" rx="60" ry="12" />
              <ellipse cx="200" cy="30" rx="56" ry="11" />
            </g>
            <g stroke="#bfdbfe" strokeWidth="1.2" strokeLinecap="round">
              {Array.from({ length: 16 }, (_, i) => (
                <line key={i} x1={40 + i * 14} y1="46" x2={38.5 + i * 14} y2="53" className="dd-rain" style={{ animationDelay: `${-(i * 0.09) % 0.7}s` }} />
              ))}
            </g>
          </g>
        )}
        {/* dunes */}
        <path d="M0 132 Q60 104 120 128 T240 120 T360 126 L360 200 L0 200 Z" fill="url(#tex-sand)" opacity="0.85" />
        <path d={`M0 ${GROUND} Q90 134 180 ${GROUND - 4} T360 ${GROUND} L360 200 L0 200 Z`} fill="url(#tex-sand)" />
        {/* heat shimmer in the hot afternoon */}
        {temp > 34 && (
          <g stroke="#ffffff" strokeWidth="1" fill="none" className="dd-shimmer">
            <path d="M110 140 q6 -3 12 0 t12 0 M200 136 q6 -3 12 0 t12 0" />
          </g>
        )}
        {/* the oasis */}
        <ellipse cx="318" cy="156" rx="34" ry="8" fill="url(#tex-sea)" />
        <TreeSprite cell={49} x={296} y={154} size={30} />
        <TreeSprite cell={17} x={338} y={154} size={26} />
        {/* a cactus that swells after rain */}
        <g className="dd-swell" style={{ transform: `scaleX(${swollen ? 1.28 : 1})`, transformOrigin: '70px 150px' }}>
          <path d="M64 150 L64 96 Q70 86 76 96 L76 150 Z" fill="#3f7d3a" stroke="#1f4d1c" strokeWidth="1.2" />
          <path d="M64 124 L52 124 L52 106 Q56 100 60 106 L60 118 L64 118" fill="#3f7d3a" stroke="#1f4d1c" strokeWidth="1.2" />
          <path d="M76 118 L88 118 L88 100 Q84 94 80 100 L80 112 L76 112" fill="#3f7d3a" stroke="#1f4d1c" strokeWidth="1.2" />
          <path d="M70 98 L70 148" stroke="#2f6a2b" strokeWidth="1" />
        </g>
        {/* a camel walking in the day */}
        {d > 0.15 && (
          <g className="dd-walk">
            <g className="dd-step">
              <path d="M150 128 Q158 112 170 120 Q178 110 188 120 L196 116 Q202 110 206 114 L206 120 L200 122 L196 132 L194 146 L190 146 L190 134 L160 134 L158 146 L154 146 L154 132 Z" fill="#b7793f" stroke="#7c4a1e" strokeWidth="1" />
              <circle cx="203" cy="115" r="1" fill="#1f2937" />
            </g>
          </g>
        )}
        {/* a fennec fox: in its burrow by day, out hunting at night */}
        <ellipse cx="262" cy="150" rx="12" ry="4" fill="#3f2a1a" opacity="0.7" />
        {d < 0.2 && (
          <g>
            <path d="M252 146 Q256 136 266 138 L272 136 L274 128 L278 136 L282 128 L282 138 Q286 142 280 146 Z" fill="#e8c38a" stroke="#92400e" strokeWidth="1" />
            <path d="M252 146 Q244 142 240 136" stroke="#e8c38a" strokeWidth="3" fill="none" strokeLinecap="round" />
            <circle cx="279" cy="140" r="0.9" fill="#1f2937" />
          </g>
        )}
        {/* night shade over everything on the ground */}
        <rect y="96" width="360" height="104" fill="#0b1026" opacity={(1 - d) * 0.45} pointerEvents="none" />
        {/* the chosen thing */}
        <circle cx={ring[0]} cy={ring[1]} r={ring[2]} fill="none" stroke="#facc15" strokeWidth="2.5" strokeDasharray="6 4" className="dd-ring" pointerEvents="none" />
        {/* thermometer */}
        <g>
          <rect x="342" y="20" width="10" height="90" rx="5" fill="#ffffff" stroke="#1f2937" />
          <rect x="344" y={20 + 88 * (1 - Math.max(0, Math.min(1, temp / 50)))} width="6" height={88 * Math.max(0, Math.min(1, temp / 50))} rx="3" fill={temp > 30 ? '#dc2626' : temp < 12 ? '#3b82f6' : '#f59e0b'} />
          <circle cx="347" cy="114" r="7" fill={temp > 30 ? '#dc2626' : temp < 12 ? '#3b82f6' : '#f59e0b'} stroke="#1f2937" />
          <text x="336" y="20" fontSize="9" fontWeight="900" textAnchor="end" fill={d > 0.3 ? '#1f2937' : '#f8fafc'} paintOrder="stroke" stroke={d > 0.3 ? '#ffffff' : '#0b1026'} strokeWidth="2">
            {fmt(temp)} °C
          </text>
        </g>
        {/* tap targets */}
        {ITEMS.map((id) => {
          const [x, y, r] = { cactus: [70, 116, 26], camel: [176, 126, 34], fennec: [262, 140, 20], oasis: [318, 140, 30] }[id];
          return <circle key={id} cx={x} cy={y} r={r} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => setPick(id)} />;
        })}
      </svg>
      <label className="flex flex-col gap-1 text-xs font-black text-[#4a4f68]">
        {t('visuals.desert.hour')}: {time} · {d > 0 ? t('visuals.desert.day') : t('visuals.desert.night')} · {t('visuals.desert.temp')}: {fmt(temp)} °C
        <input type="range" min={0} max={23.5} step={0.5} value={hour} onChange={(e) => setHour(Number(e.target.value))} className="w-full accent-[#d97706]" aria-valuetext={`${time}, ${fmt(temp)} °C`} />
      </label>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('visuals.desert.dayTitle')}>
        {ITEMS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={pick === id}
            onClick={() => setPick(id)}
            className={`min-h-[38px] rounded-full px-3 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${pick === id ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'}`}
          >
            {t(`visuals.desert.items.${id}.name`)}
          </button>
        ))}
        <GameButton
          color="blue"
          size="sm"
          onClick={() => {
            setRain((r) => r + 1);
            setSwollen(true);
            setPick('cactus');
          }}
        >
          {t('visuals.desert.rain')}
        </GameButton>
      </div>
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <p className="font-display text-base font-extrabold" aria-live="polite">{t(`visuals.desert.items.${pick}.name`)}</p>
        <p className="text-sm leading-snug">{t(`visuals.desert.items.${pick}.text`)}</p>
        {pick === 'cactus' && swollen && <p className="text-xs font-bold text-[#166534]">{t('visuals.desert.afterRain')}</p>}
      </GameWell>
    </section>
  );
}
