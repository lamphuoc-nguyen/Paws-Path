import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import type { TextureId } from './textures';
import { motionCss } from './motion';

/** The eastern side of the Andes in Peru: belts by height (m), drawn with these textures. */
const BELTS: { id: string; from: number; to: number; tex: TextureId; tint: [string, number] }[] = [
  { id: 'tropical', from: 0, to: 1000, tex: 'grass', tint: ['#052e16', 0.35] },
  { id: 'broadleaf', from: 1000, to: 1300, tex: 'grass', tint: ['#14532d', 0.15] },
  { id: 'conifer', from: 1300, to: 3000, tex: 'grass', tint: ['#1e3a2a', 0.3] },
  { id: 'grass', from: 3000, to: 4000, tex: 'grass', tint: ['#ca8a04', 0.35] },
  { id: 'meadow', from: 4000, to: 5000, tex: 'tundra', tint: ['#65a30d', 0.15] },
  { id: 'snow', from: 5000, to: 6600, tex: 'snow', tint: ['#ffffff', 0] },
];
const TOP = 6500;
const FOOT_TEMP = 26;
/** About 0.6 °C cooler for every 100 m higher. */
const LAPSE = 0.006;
const CLIMB_MS = 9000;

const BASE_Y = 238;
const PEAK_Y = 24;
const y = (h: number) => BASE_Y - (h / TOP) * (BASE_Y - PEAK_Y);
/** The slope's surface: gentle at the foot, steep near the top (like the textbook's drawing). */
const x = (h: number) => 22 + 278 * Math.pow(Math.min(h, TOP) / TOP, 0.55);

const SURFACE = Array.from({ length: 66 }, (_, i) => i * 100).map((h) => `${x(h).toFixed(1)},${y(h).toFixed(1)}`);
const MOUNTAIN = `M0,${BASE_Y} L${SURFACE.join(' L')} L322,${y(5700)} L340,${y(4900)} L340,250 L0,250 Z`;
const TRAIL = `M${SURFACE.join(' L')}`;

/** Plants on the face of the mountain: [cell, height, step in from the slope, size]. */
const PLANTS: [number, number, number, number][] = [
  [46, 80, 10, 30], [33, 250, 4, 28], [38, 420, 14, 30], [21, 600, 6, 26], [47, 780, 16, 26], [48, 920, 4, 22],
  [17, 1080, 8, 20], [37, 1220, 14, 18],
  [68, 1450, 6, 20], [68, 1750, 14, 19], [68, 2050, 4, 18], [67, 2350, 12, 17], [68, 2650, 5, 16], [68, 2900, 14, 15],
  [55, 3300, 8, 9], [55, 3700, 14, 8],
  [63, 4300, 6, 7], [62, 4700, 12, 6],
];

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .mc-cloud { animation: mc-cloud 14s ease-in-out infinite alternate; }
  .mc-snow { animation: mc-snow 3.6s linear infinite; }
  .mc-bob { animation: mc-bob 0.5s ease-in-out infinite alternate; }
  .mc-rain { animation: mc-rain 1.1s linear infinite; }
}
@keyframes mc-cloud { from { transform: translateX(-18px); } to { transform: translateX(18px); } }
@keyframes mc-snow { from { transform: translate(5px, -30px); opacity: 0; } 20% { opacity: 1; } to { transform: translate(-5px, 30px); opacity: 0; } }
@keyframes mc-bob { from { transform: translateY(0); } to { transform: translateY(-1.5px); } }
@keyframes mc-rain { from { transform: translate(0, -12px); opacity: 0; } 30% { opacity: 0.8; } to { transform: translate(-4px, 34px); opacity: 0; } }
`;

const beltAt = (h: number) => BELTS.find((b) => h < b.to) ?? BELTS[BELTS.length - 1];

/** Climb the Andes and watch the air cool and the plants change; then compare young and old mountains. */
export default function MountainClimb() {
  const { t, i18n } = useTranslation('learn');
  const fmt = (n: number) => n.toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 1 }).replace('-', '−');
  const [height, setHeight] = useState(0);
  const [playing, setPlaying] = useState(false);
  const running = playing && height < TOP;
  const last = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    last.current = null;
    const tick = (now: number) => {
      const dt = last.current === null ? 0 : now - last.current;
      last.current = now;
      setHeight((h) => Math.min(TOP, h + (dt / CLIMB_MS) * TOP));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  const climb = () => {
    if (running) return setPlaying(false);
    if (height >= TOP) setHeight(0);
    setPlaying(true);
  };

  const h = Math.round(height / 10) * 10;
  const belt = beltAt(height);
  const temp = FOOT_TEMP - LAPSE * height;
  const cx = x(height);
  const cy = y(height);
  // How much of the trail is walked (the trail has one point per 100 m).
  const walked = height / TOP;

  return (
    <div className="flex flex-col gap-3">
      <style>{motionCss(STYLE)}</style>
      <section aria-labelledby="mc-title" className="flex flex-col gap-2">
        <h3 id="mc-title" className="font-display text-base font-extrabold">{t('visuals.mountain.title')}</h3>
        <p className="text-sm leading-snug">{t('visuals.mountain.lead')}</p>

        <svg viewBox="0 0 340 250" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.mountain.title')}: ${t(`visuals.mountain.belts.${belt.id}.name`)}`}>
          <defs>
            <linearGradient id="mc-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3b82c4" />
              <stop offset="0.6" stopColor="#9fd3f5" />
              <stop offset="1" stopColor="#e9f6ff" />
            </linearGradient>
            <linearGradient id="mc-shade" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.18" />
              <stop offset="1" stopColor="#000000" stopOpacity="0.2" />
            </linearGradient>
            <clipPath id="mc-clip">
              <path d={MOUNTAIN} />
            </clipPath>
            <filter id="mc-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
            <SvgTextures />
          </defs>

          <rect width="340" height="250" fill="url(#mc-sky)" />
          <circle cx="58" cy="40" r="20" fill="#fde68a" opacity="0.5" filter="url(#mc-glow)" />
          <circle cx="58" cy="40" r="11" fill="#fde047" />
          {/* the lowland rainforest stretches away to the east (left) */}
          <path d="M0 214 Q50 204 100 212 L100 250 L0 250 Z" fill="#2f6b45" opacity="0.6" />

          {/* the mountain, banded by belts */}
          <g clipPath="url(#mc-clip)">
            {BELTS.map((b) => {
              // the lowest belt runs on down to the bottom edge
              const bottom = b.from === 0 ? 250 : y(b.from) + 0.5;
              return (
                <g key={b.id}>
                  <rect x="0" y={y(b.to)} width="340" height={bottom - y(b.to)} fill={`url(#tex-${b.tex})`} />
                  <rect x="0" y={y(b.to)} width="340" height={bottom - y(b.to)} fill={b.tint[0]} opacity={b.tint[1]} />
                </g>
              );
            })}
            <rect x="268" y="0" width="80" height={y(5000)} fill="url(#tex-snow-rock)" opacity="0.55" />
            <rect x="0" y="0" width="340" height="250" fill="url(#mc-shade)" />
            {/* the current belt is outlined */}
            <g stroke="#fde047" strokeWidth="1.5" strokeDasharray="5 3" style={{ transition: 'all 0.5s' }}>
              <line x1="0" x2="340" y1={y(Math.min(belt.to, TOP))} y2={y(Math.min(belt.to, TOP))} />
              {belt.from > 0 && <line x1="0" x2="340" y1={y(belt.from)} y2={y(belt.from)} />}
            </g>
          </g>
          <path d={TRAIL} fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.2" strokeDasharray="3 3" />
          <path d={TRAIL} fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" pathLength={1} strokeDasharray={`${walked} 1`} />

          {PLANTS.map(([cell, ph, dx, size], i) => (
            <TreeSprite key={i} cell={cell} x={x(ph) + dx} y={y(ph) + 2} size={size} />
          ))}

          {/* cloud forest: a band of cloud clings to the slope around 2,000 m */}
          <g fill="#ffffff" opacity="0.75" filter="url(#tx-fluffy)" className="mc-cloud">
            <ellipse cx={x(2000) - 10} cy={y(2000)} rx="38" ry="8" />
            <ellipse cx={x(2300) + 30} cy={y(2250)} rx="30" ry="7" />
          </g>
          {/* rain on the forest below, snow on the summit */}
          <g stroke="#dbeafe" strokeWidth="1" strokeLinecap="round">
            {[30, 62, 94, 120].map((rx, i) => (
              <line key={rx} x1={rx} y1={y(800) - 20} x2={rx - 2} y2={y(800) - 14} className="mc-rain" style={{ animationDelay: `${i * 0.25}s` }} />
            ))}
          </g>
          <g fill="#ffffff">
            {[270, 286, 300, 314, 328].map((sx, i) => (
              <circle key={sx} cx={sx} cy={y(6300) + ((i * 23) % 50)} r="1.6" className="mc-snow" style={{ animationDelay: `${i * 0.7}s` }} />
            ))}
          </g>

          {/* height scale */}
          <g fontSize="8" fontWeight="800" fill="#1f2937">
            {[1000, 2000, 3000, 4000, 5000, 6000].map((m) => (
              <g key={m}>
                <line x1="0" x2="12" y1={y(m)} y2={y(m)} stroke="#1f2937" strokeOpacity="0.45" />
                <text x="14" y={y(m) + 3} stroke="#ffffff" strokeWidth="2.4" paintOrder="stroke">{fmt(m)} m</text>
              </g>
            ))}
          </g>

          {/* the climber */}
          <g transform={`translate(${cx} ${cy})`}>
            <g className={running ? 'mc-bob' : undefined}>
              <line x1="5" y1="-20" x2="5" y2="0" stroke="#4b5563" strokeWidth="1.2" />
              <path d="M5 -20 l9 3 l-9 3 z" fill="#ef4444" />
              <rect x="-4" y="-11" width="7" height="9" rx="2" fill="#f97316" stroke="#7c2d12" strokeWidth="0.8" />
              <rect x="-6.5" y="-10" width="3" height="6" rx="1" fill="#1d4ed8" />
              <circle cx="-0.5" cy="-14" r="3" fill="#fcd9b6" stroke="#7c2d12" strokeWidth="0.8" />
              <path d="M-3.5 -15 q3 -4 6 0" fill="#2563eb" />
              <path d="M-3 -2 l-1 3 M2 -2 l1 3" stroke="#1f2937" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          </g>
        </svg>

        <label className="flex flex-col gap-1 text-xs font-black text-[#4a4f68]">
          {t('visuals.mountain.slider')}
          <input
            type="range"
            min={0}
            max={TOP}
            step={100}
            value={h}
            onChange={(e) => {
              setPlaying(false);
              setHeight(Number(e.target.value));
            }}
            className="w-full accent-[#16a34a]"
            aria-valuetext={`${fmt(h)} m, ${fmt(temp)} °C, ${t(`visuals.mountain.belts.${belt.id}.name`)}`}
          />
        </label>

        <GameWell className="flex flex-col gap-1.5 px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <dl className="flex gap-4 text-xs font-bold">
              <div>
                <dt className="text-[#4a4f68]">{t('visuals.mountain.height')}</dt>
                <dd className="font-display text-lg font-extrabold">{fmt(h)} m</dd>
              </div>
              <div>
                <dt className="text-[#4a4f68]">{t('visuals.mountain.temp')}</dt>
                <dd className={`font-display text-lg font-extrabold ${temp < 0 ? 'text-sky-700' : temp > 18 ? 'text-orange-600' : ''}`}>{fmt(Math.round(temp * 10) / 10)} °C</dd>
              </div>
            </dl>
            <GameButton color={running ? 'grey' : 'green'} size="sm" onClick={climb}>
              {running ? t('visuals.mountain.stop') : t('visuals.mountain.climb')}
            </GameButton>
          </div>
          <p className="font-display text-base font-extrabold" aria-live="polite">{t(`visuals.mountain.belts.${belt.id}.name`)}</p>
          <p className="text-sm leading-snug">{t(`visuals.mountain.belts.${belt.id}.desc`)}</p>
          <p className="text-[11px] text-[#4a4f68]">{t('visuals.mountain.notToScale')}</p>
        </GameWell>
      </section>

      <YoungOld />
    </div>
  );
}

/** Height of the drawing's ground line and of 1,000 m, shared by both ranges (same scale). */
const YO_BASE = 104;
const YO_KM = 18;

/** The Alps (young) and the Urals (old) drawn side by side at the same height scale. */
function YoungOld() {
  const { t, i18n } = useTranslation('learn');
  const fmt = (n: number) => n.toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US');
  const peak = (km: number) => YO_BASE - km * YO_KM;
  const alps = `M4 ${YO_BASE} L26 ${peak(2.6)} L38 ${peak(1.9)} L56 ${peak(4.8)} L70 ${peak(3.2)} L84 ${peak(4.1)} L100 ${peak(2.2)} L118 ${peak(3.6)} L140 ${peak(1.4)} L160 ${YO_BASE} Z`;
  const urals = `M180 ${YO_BASE} C200 ${peak(0.9)} 214 ${peak(1.5)} 236 ${peak(1.9)} C256 ${peak(1.6)} 268 ${peak(1.1)} 284 ${peak(1.4)} C302 ${peak(1.6)} 318 ${peak(0.8)} 336 ${YO_BASE} Z`;
  return (
    <section aria-labelledby="mc-yo" className="flex flex-col gap-2">
      <h3 id="mc-yo" className="font-display text-base font-extrabold">{t('visuals.mountain.compareTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.mountain.compareLead')}</p>
      <svg viewBox="0 0 340 112" className="w-full rounded-xl" role="img" aria-label={t('visuals.mountain.compareTitle')}>
        <defs>
          <linearGradient id="yo-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7cc4f5" />
            <stop offset="1" stopColor="#eef8ff" />
          </linearGradient>
          <linearGradient id="yo-shade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.15" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.3" />
          </linearGradient>
          <clipPath id="yo-alps">
            <path d={alps} />
          </clipPath>
          <SvgTextures />
        </defs>
        <rect width="340" height="112" fill="url(#yo-sky)" />
        {/* 1,000 m lines so the two are easy to compare */}
        <g stroke="#1f2937" strokeOpacity="0.15" strokeDasharray="3 3">
          {[1, 2, 3, 4].map((km) => (
            <line key={km} x1="0" x2="340" y1={peak(km)} y2={peak(km)} />
          ))}
        </g>
        {/* young: sharp, high, snowy */}
        <path d={alps} fill="url(#tex-rock)" />
        <g clipPath="url(#yo-alps)">
          <rect x="0" y="0" width="170" height={peak(2.8)} fill="url(#tex-snow-rock)" />
          <rect x="0" y={peak(1)} width="170" height="40" fill="url(#tex-grass)" opacity="0.85" />
        </g>
        <path d={alps} fill="url(#yo-shade)" />
        {/* old: low and rounded, worn by rain and wind */}
        <path d={urals} fill="url(#tex-grass)" />
        <path d={urals} fill="#4d7c0f" opacity="0.25" />
        <path d={urals} fill="url(#yo-shade)" />
        <g stroke="#93c5fd" strokeWidth="1" strokeLinecap="round">
          {[214, 236, 258, 290].map((rx, i) => (
            <line key={rx} x1={rx} y1={peak(2.6)} x2={rx - 2} y2={peak(2.6) + 6} className="mc-rain" style={{ animationDelay: `${i * 0.3}s` }} />
          ))}
        </g>
        <rect x="0" y={YO_BASE} width="340" height="8" fill="url(#tex-soil)" />
        <g fontSize="9" fontWeight="900" fill="#1f2937">
          <text x="56" y={peak(4.8) - 4} textAnchor="middle" stroke="#ffffff" strokeWidth="2.4" paintOrder="stroke">≈ {fmt(4800)} m</text>
          <text x="236" y={peak(1.9) - 4} textAnchor="middle" stroke="#ffffff" strokeWidth="2.4" paintOrder="stroke">{fmt(1895)} m</text>
        </g>
      </svg>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {(['young', 'old'] as const).map((k) => (
          <GameWell key={k} className="px-3 py-2">
            <p className="font-display text-sm font-extrabold">{t(`visuals.mountain.${k}.name`)}</p>
            <p className="mt-1 text-sm leading-snug">{t(`visuals.mountain.${k}.text`)}</p>
          </GameWell>
        ))}
      </div>
    </section>
  );
}
