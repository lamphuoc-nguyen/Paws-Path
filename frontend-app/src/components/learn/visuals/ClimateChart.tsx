import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import { motionCss } from './motion';

/**
 * Four weather stations from the grade 8 textbook (Hình 5). Monthly values are read off the
 * textbook's charts and rounded; T (°C) and P (mm) are the yearly figures it prints.
 */
const STATIONS = {
  lang: { T: 23.9, P: 1670, rainMax: 400, temp: [17.5, 17, 20, 24, 28, 29.5, 29.5, 29, 27.5, 25, 21.5, 18], rain: [20, 25, 45, 90, 185, 255, 280, 310, 228, 140, 65, 20] },
  tanSonHoa: { T: 28.1, P: 1964, rainMax: 400, temp: [27, 27.5, 28.5, 29.5, 29.5, 28.5, 28, 28, 28, 27.5, 27.5, 27], rain: [15, 5, 15, 70, 215, 250, 260, 270, 315, 305, 170, 45] },
  mongCai: { T: 22.6, P: 2661, rainMax: 600, temp: [15.5, 15.5, 18, 22, 26, 28, 28.5, 28, 27, 24.5, 20.5, 17], rain: [45, 42, 60, 120, 270, 450, 595, 470, 310, 180, 70, 35] },
  dienBien: { T: 22.2, P: 1560, rainMax: 400, temp: [16.5, 17.5, 20.5, 23.5, 25.5, 26, 26, 25.5, 25, 23, 19.5, 16.5], rain: [25, 25, 55, 110, 180, 250, 310, 315, 150, 60, 35, 25] },
} as const;
type StationId = keyof typeof STATIONS;
const IDS = Object.keys(STATIONS) as StationId[];

/** Average monthly temperature (°C) at Lạng Sơn and Cà Mau, exactly as in the textbook's table 4.1. */
const LANG_SON = [13.1, 14.7, 18.0, 22.3, 25.5, 26.9, 27.1, 26.6, 25.2, 22.3, 18.4, 14.6];
const CA_MAU = [25.6, 26.2, 27.3, 28.5, 28.2, 27.7, 27.4, 27.3, 27.2, 27.0, 26.8, 26.6];

const RAINY = 100;
const T_MAX = 40;
// Chart area inside the 360 × 220 drawing.
const X0 = 34;
const X1 = 326;
const Y0 = 186;
const Y1 = 20;
const colW = (X1 - X0) / 12;
const tempY = (c: number) => Y0 - (c / T_MAX) * (Y0 - Y1);

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .cc-bar { transition: height 0.6s cubic-bezier(0.3, 1.2, 0.4, 1), y 0.6s cubic-bezier(0.3, 1.2, 0.4, 1); }
  .cc-line { stroke-dasharray: 1; animation: cc-draw 1.2s ease-out both; }
  .cc-dot { animation: cc-pop 0.4s ease-out both; }
}
@keyframes cc-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes cc-pop { from { r: 0; } }
`;

function useFmt() {
  const { i18n } = useTranslation('learn');
  return (n: number, digits = 1) => n.toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: digits });
}

/** One station's climate chart: rain bars, temperature line, rainy months shaded. */
function Chart({ id, month, onMonth, label }: { id: StationId; month: number | null; onMonth?: (m: number) => void; label: string }) {
  const { t } = useTranslation('learn');
  const fmt = useFmt();
  const s = STATIONS[id];
  const rainY = (mm: number) => Y0 - (mm / s.rainMax) * (Y0 - Y1);
  const line = s.temp.map((c, i) => `${i ? 'L' : 'M'}${(X0 + colW * (i + 0.5)).toFixed(1)} ${tempY(c).toFixed(1)}`).join(' ');
  const rainTicks = s.rainMax === 600 ? [0, 200, 400, 600] : [0, 100, 200, 300, 400];

  return (
    <svg viewBox="0 0 360 220" className="w-full rounded-xl bg-white ring-1 ring-[#2b2f45]/15" role="img" aria-label={label}>
      {/* grid and axes: temperature on the left, rain on the right */}
      <g stroke="#2b2f45" strokeOpacity="0.1">
        {[0, 10, 20, 30, 40].map((c) => (
          <line key={c} x1={X0} x2={X1} y1={tempY(c)} y2={tempY(c)} />
        ))}
      </g>
      <g fontSize="8" fontWeight="800" fill="#b91c1c" textAnchor="end">
        {[0, 10, 20, 30, 40].map((c) => (
          <text key={c} x={X0 - 4} y={tempY(c) + 3}>{c}</text>
        ))}
        <text x={X0 - 4} y="12">°C</text>
      </g>
      <g fontSize="8" fontWeight="800" fill="#0369a1">
        {rainTicks.map((mm) => (
          <text key={mm} x={X1 + 4} y={rainY(mm) + 3}>{mm}</text>
        ))}
        <text x={X1 + 4} y="12">mm</text>
      </g>
      {/* rain bars, darker in the rainy season */}
      {s.rain.map((mm, i) => (
        <rect
          key={i}
          className="cc-bar"
          x={X0 + colW * i + 2}
          y={rainY(mm)}
          width={colW - 4}
          height={Y0 - rainY(mm)}
          rx="1.5"
          fill={mm > RAINY ? '#0284c7' : '#7dd3fc'}
          stroke={month === i ? '#facc15' : 'none'}
          strokeWidth="2.5"
          onClick={onMonth ? () => onMonth(i) : undefined}
          style={onMonth ? { cursor: 'pointer' } : undefined}
        />
      ))}
      {/* the temperature line, drawn in each time the station changes */}
      <path key={id} d={line} pathLength={1} fill="none" stroke="#dc2626" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="cc-line" />
      {month !== null && <circle key={`${id}-${month}`} cx={X0 + colW * (month + 0.5)} cy={tempY(s.temp[month])} r="4" fill="#dc2626" stroke="#ffffff" strokeWidth="1.5" className="cc-dot" />}
      <g fontSize="8" fontWeight="800" fill="#4a4f68" textAnchor="middle">
        {s.rain.map((_, i) => (
          <text key={i} x={X0 + colW * (i + 0.5)} y={Y0 + 12}>{i + 1}</text>
        ))}
      </g>
      <text x={X0 + 6} y={Y1 + 10} fontSize="9" fontWeight="900" fill="#1f2937">
        T = {fmt(s.T)} °C · P = {fmt(s.P, 0)} mm
      </text>
      {month !== null && (
        <text x={X1 - 4} y={Y1 + 10} fontSize="9" fontWeight="900" fill="#1f2937" textAnchor="end">
          {t('visuals.climate.month', { n: month + 1 })}: {fmt(s.rain[month], 0)} mm · {fmt(s.temp[month])} °C
        </text>
      )}
      <line x1={X0} x2={X1} y1={Y0} y2={Y0} stroke="#2b2f45" strokeOpacity="0.5" />
    </svg>
  );
}

/** Read real climate charts, guess the station, and compare the north and the south in January. */
export default function ClimateChart() {
  const { t } = useTranslation('learn');
  const fmt = useFmt();
  const [station, setStation] = useState<StationId>('lang');
  const [month, setMonth] = useState<number | null>(7);
  const s = STATIONS[station];
  const name = (id: StationId) => `${t(`visuals.climate.stations.${id}.name`)} (${t(`visuals.climate.stations.${id}.place`)})`;

  return (
    <div className="flex flex-col gap-3">
      <style>{motionCss(STYLE)}</style>
      <section aria-labelledby="cc-title" className="flex flex-col gap-2">
        <h3 id="cc-title" className="font-display text-base font-extrabold">{t('visuals.climate.title')}</h3>
        <p className="text-sm leading-snug">{t('visuals.climate.lead')}</p>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#2b2f45]/10 p-1 sm:grid-cols-4" role="group">
          {IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={station === id}
              onClick={() => setStation(id)}
              className={`min-h-[40px] rounded-lg px-1 text-xs font-extrabold leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${station === id ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
            >
              {t(`visuals.climate.stations.${id}.name`)}
              <span className="block text-[10px] font-bold opacity-70">{t(`visuals.climate.stations.${id}.place`)}</span>
            </button>
          ))}
        </div>
        <Chart id={station} month={month} onMonth={setMonth} label={`${t('visuals.climate.title')}: ${name(station)}`} />
        <div className="flex flex-wrap gap-1" role="group" aria-label={t('visuals.climate.title')}>
          {s.rain.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={month === i}
              aria-label={t('visuals.climate.month', { n: i + 1 })}
              onClick={() => setMonth(i)}
              className={`h-8 w-8 rounded-md text-xs font-black ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${month === i ? 'bg-[#2b2f45] text-white' : 'bg-white ring-[#c7cbd6]'}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <GameWell className="flex flex-col gap-1 px-3 py-2">
          <p className="font-display text-base font-extrabold" aria-live="polite">{name(station)}</p>
          <dl className="grid grid-cols-2 gap-x-3 text-sm">
            <dt className="font-bold text-[#4a4f68]">{t('visuals.climate.yearAvg')}</dt>
            <dd className="font-black">{fmt(s.T)} °C</dd>
            <dt className="font-bold text-[#4a4f68]">{t('visuals.climate.yearTotal')}</dt>
            <dd className="font-black">{fmt(s.P, 0)} mm</dd>
            {month !== null && (
              <>
                <dt className="font-bold text-[#4a4f68]">{t('visuals.climate.month', { n: month + 1 })}</dt>
                <dd className="font-black">{fmt(s.rain[month], 0)} mm · {fmt(s.temp[month])} °C</dd>
              </>
            )}
          </dl>
          <p className="flex items-center gap-1.5 text-xs font-bold">
            <span className="h-3 w-3 rounded-sm bg-[#0284c7]" aria-hidden="true" />
            {t('visuals.climate.rainy')}
          </p>
          <p className="text-[11px] text-[#4a4f68]">{t('visuals.climate.source')}</p>
        </GameWell>
      </section>

      <GuessStation />

      <section aria-labelledby="cc-compare" className="flex flex-col gap-2">
        <h3 id="cc-compare" className="font-display text-base font-extrabold">{t('visuals.climate.compareTitle')}</h3>
        <p className="text-sm leading-snug">{t('visuals.climate.compareLead')}</p>
        <svg viewBox="0 0 360 150" className="w-full rounded-xl bg-white ring-1 ring-[#2b2f45]/15" role="img" aria-label={t('visuals.climate.compareTitle')}>
          {[10, 20, 30].map((c) => (
            <g key={c}>
              <line x1="30" x2="330" y1={140 - c * 4} y2={140 - c * 4} stroke="#2b2f45" strokeOpacity="0.1" />
              <text x="26" y={143 - c * 4} fontSize="8" fontWeight="800" fill="#4a4f68" textAnchor="end">{c}</text>
            </g>
          ))}
          {/* January, where the gap is biggest */}
          <rect x="30" y="10" width="25" height="130" fill="#facc15" opacity="0.2" />
          {[
            { data: LANG_SON, color: '#2563eb', label: t('visuals.climate.north'), dy: 14 },
            { data: CA_MAU, color: '#ea580c', label: t('visuals.climate.south'), dy: -22 },
          ].map((l) => (
            <g key={l.color}>
              <path
                d={l.data.map((c, i) => `${i ? 'L' : 'M'}${42.5 + i * 25} ${140 - c * 4}`).join(' ')}
                pathLength={1}
                fill="none"
                stroke={l.color}
                strokeWidth="2.5"
                strokeLinejoin="round"
                className="cc-line"
              />
              <circle cx="42.5" cy={140 - l.data[0] * 4} r="3.5" fill={l.color} />
              {/* north sits below its line and south above, so neither label sits on a line */}
              <text x="48" y={140 - l.data[0] * 4 + l.dy} fontSize="9" fontWeight="900" fill={l.color} stroke="#ffffff" strokeWidth="3" paintOrder="stroke">

                {l.label}: {fmt(l.data[0])} °C
              </text>
            </g>
          ))}
          {LANG_SON.map((_, i) => (
            <text key={i} x={42.5 + i * 25} y="149" fontSize="7" fontWeight="800" fill="#4a4f68" textAnchor="middle">{i + 1}</text>
          ))}
        </svg>
      </section>
    </div>
  );
}

/** A chart with its name hidden: which station drew it? */
function GuessStation() {
  const { t } = useTranslation('learn');
  const [target, setTarget] = useState<StationId>('mongCai');
  const [answer, setAnswer] = useState<StationId | null>(null);
  const right = answer === target;

  const next = () => {
    const others = IDS.filter((id) => id !== target);
    setTarget(others[Math.floor(Math.random() * others.length)]);
    setAnswer(null);
  };

  return (
    <section aria-labelledby="cc-guess" className="flex flex-col gap-2">
      <h3 id="cc-guess" className="font-display text-base font-extrabold">{t('visuals.climate.guessTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.climate.guessLead')}</p>
      <Chart id={target} month={null} label={t('visuals.climate.guessTitle')} />
      <div className="grid grid-cols-2 gap-1.5">
        {IDS.map((id) => {
          const picked = answer === id;
          const tone = picked ? (right ? 'bg-green-600 text-white ring-green-700' : 'bg-amber-100 ring-amber-500') : 'bg-white ring-[#c7cbd6]';
          return (
            <button
              key={id}
              type="button"
              disabled={right}
              aria-pressed={picked}
              onClick={() => setAnswer(id)}
              className={`min-h-[40px] rounded-lg px-2 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${tone}`}
            >
              {t(`visuals.climate.stations.${id}.name`)} ({t(`visuals.climate.stations.${id}.place`)})
            </button>
          );
        })}
      </div>
      {answer && (
        <GameWell className="flex items-center justify-between gap-2 px-3 py-2">
          <p className={`text-sm font-bold ${right ? 'text-green-700' : 'text-amber-700'}`} role="status">
            {right ? t('visuals.climate.right') : t('visuals.climate.wrong')}
          </p>
          {right && (
            <GameButton color="green" size="sm" onClick={next}>
              {t('visuals.climate.next')}
            </GameButton>
          )}
        </GameWell>
      )}
    </section>
  );
}
