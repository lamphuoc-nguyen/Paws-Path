import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

/** Ten-year averages at two delta weather stations, exactly as in the grade 9 textbook (Chủ đề 2, Bảng 1 and 2). */
const STATIONS = {
  thaiBinh: { temp: [23.2, 23.2, 23.3, 23.3, 23.6, 24.0], rain: [1803, 1950, 1589, 1403, 1571, 1680] },
  canTho: { temp: [26.5, 26.5, 26.6, 26.8, 27.1, 27.6], rain: [1816, 1520, 1585, 1720, 1556, 1730] },
} as const;
type StationId = keyof typeof STATIONS;
const IDS = Object.keys(STATIONS) as StationId[];
const DECADES = [1961, 1971, 1981, 1991, 2001, 2011];

// Stripes area inside the 360 × 150 drawing.
const X0 = 30;
const SW = 50;
const TOP = 14;
const MID = 74;
const BOTTOM = 126;

/** Cool blue → pale → warm red, like the "warming stripes" climate scientists use. */
function stripeColour(f: number) {
  const stops = [
    [37, 99, 235],
    [241, 245, 249],
    [220, 38, 38],
  ];
  const [a, b, k] = f < 0.5 ? [stops[0], stops[1], f / 0.5] : [stops[1], stops[2], (f - 0.5) / 0.5];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
}

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .dw-stripe { animation: dw-in 0.5s ease-out both; }
  .dw-line { stroke-dasharray: 1; animation: dw-draw 1.4s 0.4s ease-out both; }
  .dw-salt { transition: x 0.9s ease-in-out, width 0.9s ease-in-out; }
  .dw-tide { animation: dw-tide 3.2s ease-in-out infinite alternate; }
  .dw-flow { animation: dw-flow 1.6s linear infinite; }
  .dw-field { transition: opacity 0.8s ease; }
  .dw-gate { transition: transform 0.5s ease; }
}
@keyframes dw-in { from { opacity: 0; } }
@keyframes dw-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes dw-tide { from { transform: translateX(6px); } to { transform: translateX(-6px); } }
@keyframes dw-flow { to { stroke-dashoffset: -16; } }
`;

function useFmt() {
  const { i18n } = useTranslation('learn');
  return (n: number, digits = 1) => n.toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Ten-year temperature stripes and rain bars for one station; tap a decade to read it. */
function Stripes() {
  const { t } = useTranslation('learn');
  const fmt = useFmt();
  const [station, setStation] = useState<StationId>('canTho');
  const [pick, setPick] = useState(5);
  const s = STATIONS[station];
  const lo = Math.min(...s.temp);
  const hi = Math.max(...s.temp);
  const tempY = (c: number) => MID - 6 - ((c - lo) / (hi - lo)) * (MID - TOP - 14);
  const rainY = (mm: number) => BOTTOM - (mm / 2000) * (BOTTOM - MID - 8);
  const line = s.temp.map((c, i) => `${i ? 'L' : 'M'}${X0 + SW * (i + 0.5)} ${tempY(c).toFixed(1)}`).join(' ');
  const decade = (i: number) => t('visuals.warming.decade', { from: DECADES[i], to: DECADES[i] + 9 });
  const name = (id: StationId) => t(`visuals.warming.stations.${id}.name`);

  return (
    <section aria-labelledby="dw-title" className="flex flex-col gap-2">
      <h3 id="dw-title" className="font-display text-base font-extrabold">{t('visuals.warming.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.warming.lead')}</p>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="group">
        {IDS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={station === id}
            onClick={() => setStation(id)}
            className={`min-h-[40px] rounded-lg px-1 text-xs font-extrabold leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${station === id ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
          >
            {name(id)}
            <span className="block text-[10px] font-bold opacity-70">{t(`visuals.warming.stations.${id}.place`)}</span>
          </button>
        ))}
      </div>
      <svg viewBox="0 0 360 150" className="w-full rounded-xl bg-white ring-1 ring-[#2b2f45]/15" role="img" aria-label={`${t('visuals.warming.title')}: ${name(station)}`}>
        <g key={station}>
          {s.temp.map((c, i) => (
            <rect
              key={i}
              className="dw-stripe"
              style={{ animationDelay: `${i * 0.08}s` }}
              x={X0 + SW * i}
              y={TOP - 6}
              width={SW}
              height={BOTTOM - TOP + 6}
              fill={stripeColour((c - lo) / (hi - lo))}
            />
          ))}
          {/* rain bars along the bottom: up and down, no steady trend */}
          {s.rain.map((mm, i) => (
            <rect key={i} x={X0 + SW * i + 14} y={rainY(mm)} width={SW - 28} height={BOTTOM - rainY(mm)} rx="2" fill="#ffffff" fillOpacity="0.75" stroke="#0369a1" strokeOpacity="0.5" />
          ))}
          {/* the temperature line, drawn in each time the station changes */}
          <path d={line} pathLength={1} fill="none" stroke="#1f2937" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" opacity="0.35" className="dw-line" />
          <path d={line} pathLength={1} fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" className="dw-line" />
          {s.temp.map((c, i) => (
            <circle key={i} cx={X0 + SW * (i + 0.5)} cy={tempY(c)} r={pick === i ? 4.5 : 3} fill={pick === i ? '#facc15' : '#ffffff'} stroke="#1f2937" strokeWidth="1.2" />
          ))}
        </g>
        <rect x={X0 + SW * pick} y={TOP - 6} width={SW} height={BOTTOM - TOP + 6} fill="none" stroke="#facc15" strokeWidth="3" pointerEvents="none" />
        <g fontSize="7" fontWeight="800" fill="#4a4f68" textAnchor="middle">
          {DECADES.map((_, i) => (
            <text key={i} x={X0 + SW * (i + 0.5)} y={BOTTOM + 11}>{decade(i)}</text>
          ))}
        </g>
        <g fontSize="7.5" fontWeight="900" textAnchor="end">
          <text x={X0 - 4} y={TOP + 14} fill="#b91c1c">°C</text>
          <text x={X0 - 4} y={BOTTOM - 4} fill="#0369a1">mm</text>
        </g>
        {/* tap areas, one per decade */}
        {DECADES.map((_, i) => (
          <rect key={i} x={X0 + SW * i} y={TOP - 6} width={SW} height={BOTTOM - TOP + 18} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => setPick(i)} aria-hidden="true" />
        ))}
      </svg>
      <div className="flex flex-wrap gap-1" role="group" aria-label={t('visuals.warming.title')}>
        {DECADES.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={pick === i}
            onClick={() => setPick(i)}
            className={`min-h-[32px] rounded-md px-2 text-[11px] font-black ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${pick === i ? 'bg-[#2b2f45] text-white' : 'bg-white ring-[#c7cbd6]'}`}
          >
            {decade(i)}
          </button>
        ))}
      </div>
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <p className="font-display text-base font-extrabold" aria-live="polite">
          {name(station)} · {decade(pick)}
        </p>
        <dl className="grid grid-cols-2 gap-x-3 text-sm">
          <dt className="font-bold text-[#4a4f68]">{t('visuals.warming.temp')}</dt>
          <dd className="font-black">{fmt(s.temp[pick])} °C</dd>
          <dt className="font-bold text-[#4a4f68]">{t('visuals.warming.rain')}</dt>
          <dd className="font-black">{fmt(s.rain[pick], 0)} mm</dd>
          {pick > 0 && (
            <>
              <dt className="font-bold text-[#4a4f68]">{t('visuals.warming.change')}</dt>
              <dd className="font-black text-[#b91c1c]">+{fmt(s.temp[pick] - s.temp[0])} °C</dd>
            </>
          )}
        </dl>
        <p className="text-xs leading-snug">{t('visuals.warming.rainNote')}</p>
        <p className="text-[11px] text-[#4a4f68]">{t('visuals.warming.source')}</p>
      </GameWell>
    </section>
  );
}

// The river runs from upstream (left) to the sea (right); a canal leads off it to the rice fields.
const MOUTH = 300;
const CANAL_X = 119;
const RIVER_TOP = 70;
const RIVER_BOTTOM = 96;

/** How far salt water pushes upriver from the mouth, in drawing units (illustrative, not measured). */
const saltReach = (dry: boolean, sea: number) => (dry ? 110 + sea * 1.1 : 30 + sea * 0.4);

/** Salt water creeping up a delta river: the dry season and a higher sea push it further; a gate saves the fields. */
function SaltRiver() {
  const { t } = useTranslation('learn');
  const [dry, setDry] = useState(true);
  const [sea, setSea] = useState(0);
  const [gateClosed, setGateClosed] = useState(false);
  const front = MOUTH - saltReach(dry, sea);
  const pastCanal = front < CANAL_X + 6;
  const salty = pastCanal && !gateClosed;
  const status = front > 250 ? 'mouth' : !pastCanal ? 'upriver' : gateClosed ? 'protected' : 'fields';

  return (
    <section aria-labelledby="dw-salt" className="flex flex-col gap-2">
      <h3 id="dw-salt" className="font-display text-base font-extrabold">{t('visuals.warming.saltTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.warming.saltLead')}</p>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="group">
        {[false, true].map((d) => (
          <button
            key={String(d)}
            type="button"
            aria-pressed={dry === d}
            onClick={() => setDry(d)}
            className={`min-h-[40px] rounded-lg px-1 text-xs font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${dry === d ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
          >
            {t(d ? 'visuals.warming.dry' : 'visuals.warming.rainy')}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 360 170" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.warming.saltTitle')}: ${t(`visuals.warming.status.${status}`)}`}>
        <defs>
          <SvgTextures />
          <linearGradient id="dw-saltgrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#0e7490" stopOpacity="0" />
            <stop offset="0.12" stopColor="#0e7490" stopOpacity="0.85" />
            <stop offset="1" stopColor="#0e7490" stopOpacity="0.9" />
          </linearGradient>
          <clipPath id="dw-river">
            <path d={`M0 ${RIVER_TOP + 4} Q120 ${RIVER_TOP - 4} 220 ${RIVER_TOP + 2} T${MOUTH} ${RIVER_TOP - 6} L360 ${RIVER_TOP - 20} L360 ${RIVER_BOTTOM + 24} L${MOUTH} ${RIVER_BOTTOM + 6} Q220 ${RIVER_BOTTOM + 4} 120 ${RIVER_BOTTOM - 2} T0 ${RIVER_BOTTOM} Z`} />
          </clipPath>
        </defs>
        {/* fields and banks */}
        <rect width="360" height="170" fill="url(#tex-grass)" />
        <rect width="360" height="170" fill="#365314" opacity="0.15" />
        {/* rice paddies, which turn brown when salt water reaches them */}
        {[
          { x: 14, y: 10 },
          { x: 64, y: 10 },
          { x: 128, y: 10 },
          { x: 18, y: 112 },
          { x: 70, y: 112 },
        ].map((p, i) => (
          <g key={i}>
            <rect x={p.x} y={p.y} width="46" height="44" rx="2" fill="#84cc16" stroke="#3f6212" strokeWidth="1.5" />
            <g stroke="#4d7c0f" strokeWidth="1" strokeDasharray="1.5 3">
              {[8, 16, 24, 32, 40].map((dy) => (
                <line key={dy} x1={p.x + 4} x2={p.x + 42} y1={p.y + dy} y2={p.y + dy} />
              ))}
            </g>
            <rect x={p.x} y={p.y} width="46" height="44" rx="2" fill="#a16207" className="dw-field" opacity={salty && p.y < 60 ? 0.55 : 0} />
          </g>
        ))}
        {/* the canal from the river up to the fields */}
        <path d={`M${CANAL_X} ${RIVER_TOP} L${CANAL_X} 8`} fill="none" stroke="#6b4f2a" strokeWidth="9" />
        <path d={`M${CANAL_X} ${RIVER_TOP} L${CANAL_X} 8`} fill="none" stroke={salty ? '#0e7490' : '#9a7a4c'} strokeWidth="6" style={{ transition: 'stroke 0.8s' }} />
        {/* the sea, and the river: brown fresh water carrying silt */}
        <rect x={MOUTH} y="0" width="60" height="170" fill="url(#tex-sea)" />
        <g clipPath="url(#dw-river)">
          <rect x="0" y="40" width="360" height="90" fill="url(#tex-sea)" />
          <rect x="0" y="40" width={MOUTH + 10} height="90" fill="#9a7440" opacity="0.55" />
          {/* fresh water flowing to the sea: soft ripples, not a road */}
          <g stroke="#f1e2c4" strokeWidth="1" strokeDasharray="3 13" strokeLinecap="round" opacity="0.55">
            <line x1="0" x2={MOUTH} y1="76" y2="74" className="dw-flow" />
            <line x1="6" x2={MOUTH} y1="83" y2="81" className="dw-flow" style={{ animationDelay: '-0.5s' }} />
            <line x1="0" x2={MOUTH} y1="90" y2="88" className="dw-flow" style={{ animationDelay: '-1.1s' }} />
          </g>
          {/* the salt wedge pushing in from the sea, rocking with the tide */}
          <g className="dw-tide">
            <rect className="dw-salt" x={front} y="40" width={360 - front + 10} height="90" fill="url(#dw-saltgrad)" />
          </g>
        </g>
        {/* the salt gate where the canal leaves the river */}
        <g className="dw-gate" style={{ transform: gateClosed ? 'translateY(0)' : 'translateY(-9px)' }}>
          <rect x={CANAL_X - 7} y={RIVER_TOP - 14} width="14" height="7" rx="1" fill="#6b7280" stroke="#1f2937" strokeWidth="1" />
        </g>
        <rect x={CANAL_X - 9} y={RIVER_TOP - 24} width="3" height="18" fill="#374151" />
        <rect x={CANAL_X + 6} y={RIVER_TOP - 24} width="3" height="18" fill="#374151" />
        {/* mangroves at the mouth, trees on the banks */}
        <TreeSprite cell={37} x={292} y={64} size={14} />
        <TreeSprite cell={44} x={284} y={124} size={14} />
        <TreeSprite cell={22} x={196} y={60} size={13} />
        <TreeSprite cell={17} x={232} y={128} size={13} />
        <TreeSprite cell={51} x={128} y={130} size={12} />
        {/* labels */}
        <g fontSize="8" fontWeight="900" paintOrder="stroke" stroke="#ffffff" strokeWidth="2.5" strokeLinejoin="round">
          <text x="330" y="16" textAnchor="middle" fill="#075985">{t('visuals.warming.sea')}</text>
          <text x="12" y="108" fill="#78350f">{t('visuals.warming.river')}</text>
          <text x={Math.min(Math.max(front + 34, 214), 300)} y="62" fill="#0e7490" textAnchor="middle">{t('visuals.warming.salt')}</text>
          <text x="178" y="28" fill="#3f6212">{t('visuals.warming.fields')}</text>
          <text x={CANAL_X + 12} y={RIVER_TOP - 6} fill="#374151">{t('visuals.warming.gate')}</text>
        </g>
        <text x="6" y="164" fontSize="7" fontWeight="700" fill="#ffffff" paintOrder="stroke" stroke="#1f2937" strokeWidth="2">{t('visuals.warming.notToScale')}</text>
      </svg>
      <label className="flex flex-col gap-1 text-xs font-black text-[#4a4f68]">
        {t('visuals.warming.seaLevel')}
        <input
          type="range"
          min={0}
          max={100}
          value={sea}
          onChange={(e) => setSea(Number(e.target.value))}
          className="w-full accent-[#0e7490]"
          aria-valuetext={sea < 5 ? t('visuals.warming.today') : `${t('visuals.warming.higher')} ${sea}%`}
        />
        <span className="flex justify-between font-bold">
          <span>{t('visuals.warming.today')}</span>
          <span>{t('visuals.warming.higher')}</span>
        </span>
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <GameButton color={gateClosed ? 'grey' : 'green'} size="sm" onClick={() => setGateClosed((g) => !g)}>
          {gateClosed ? t('visuals.warming.openGate') : t('visuals.warming.closeGate')}
        </GameButton>
      </div>
      <GameWell className="px-3 py-2">
        <p className={`text-sm font-extrabold leading-snug ${status === 'fields' ? 'text-[#b45309]' : ''}`} aria-live="polite">
          {t(`visuals.warming.status.${status}`)}
        </p>
      </GameWell>
    </section>
  );
}

/** Climate change in the deltas: decade-by-decade warming at two stations, and salt water moving upriver. */
export default function DeltaWarming() {
  return (
    <div className="flex flex-col gap-4">
      <style>{motionCss(STYLE)}</style>
      <Stripes />
      <SaltRiver />
    </div>
  );
}
