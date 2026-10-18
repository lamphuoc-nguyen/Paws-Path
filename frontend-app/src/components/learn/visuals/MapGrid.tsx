import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

/** The map frame: longitude 100–112°E across, latitude 16–8°N down, 25 drawing units per degree. */
const X = (lon: number) => 34 + (lon - 100) * 25;
const Y = (lat: number) => 20 + (16 - lat) * 25;
const pt = (lon: number, lat: number) => `${X(lon).toFixed(1)} ${Y(lat).toFixed(1)}`;

const ISLAND: [number, number][] = [
  [101.4, 12.0], [102.2, 13.6], [103.6, 14.6], [105.4, 15.0], [107.2, 14.7], [108.8, 13.9], [110.4, 12.9],
  [110.8, 11.6], [110.0, 10.2], [108.4, 9.4], [106.4, 9.0], [104.4, 9.3], [102.6, 10.0], [101.6, 10.9],
];
/** A smooth closed outline through the points. */
function smooth(points: [number, number][], k = 1) {
  const c = points.map(([lon, lat]) => [X(lon), Y(lat)]);
  const cx = c.reduce((s, p) => s + p[0], 0) / c.length;
  const cy = c.reduce((s, p) => s + p[1], 0) / c.length;
  const q = c.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
  const mid = (a: number[], b: number[]) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  return `M${mid(q[q.length - 1], q[0])} ${q.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, q[(i + 1) % q.length])}`).join(' ')} Z`;
}
const COAST = smooth(ISLAND);
const INLAND = smooth(ISLAND, 0.86);

/** The places on the island, on whole degrees so they can be read from the grid. */
const PLACES = [
  { id: 'village', lon: 104, lat: 12 },
  { id: 'peak', lon: 106, lat: 14 },
  { id: 'lighthouse', lon: 110, lat: 12 },
  { id: 'port', lon: 104, lat: 10 },
  { id: 'volcano', lon: 102, lat: 12 },
  { id: 'forest', lon: 108, lat: 10 },
] as const;
type PlaceId = (typeof PLACES)[number]['id'];
const VILLAGE = PLACES[0];

/** Great-circle distance in km. */
function km(a: { lon: number; lat: number }, b: { lon: number; lat: number }) {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Compass direction from the village, in eight points. */
function dirFrom(p: { lon: number; lat: number }) {
  const a = (Math.atan2(p.lon - VILLAGE.lon, p.lat - VILLAGE.lat) * 180) / Math.PI;
  return ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'][Math.round(((a + 360) % 360) / 45) % 8];
}

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .mg-beam { animation: mg-beam 2.4s ease-in-out infinite; }
  .mg-surf { animation: mg-surf 3s linear infinite; }
  .mg-ring { animation: mg-ring 1.4s linear infinite; }
  .mg-bob { animation: mg-bob 2.6s ease-in-out infinite alternate; }
  .mg-pop { animation: mg-pop 0.35s ease-out both; transform-box: fill-box; transform-origin: center; }
}
@keyframes mg-beam { 0%, 100% { opacity: 0.15; } 50% { opacity: 0.75; } }
@keyframes mg-surf { to { stroke-dashoffset: -24; } }
@keyframes mg-ring { to { stroke-dashoffset: -16; } }
@keyframes mg-bob { from { transform: translateY(-1.2px) rotate(-3deg); } to { transform: translateY(1.2px) rotate(3deg); } }
@keyframes mg-pop { from { transform: scale(0); } to { transform: scale(1); } }
`;

/** The map symbol for each place, drawn at (x, y). */
function Symbol({ id, x, y }: { id: PlaceId; x: number; y: number }) {
  switch (id) {
    case 'village':
      return <rect x={x - 5} y={y - 5} width="10" height="10" fill="#f8fafc" stroke="#1f2937" strokeWidth="2" />;
    case 'peak':
      return (
        <g>
          <path d={`M${x - 6} ${y + 5} L${x} ${y - 6} L${x + 6} ${y + 5} Z`} fill="#1f2937" />
          <text x={x + 8} y={y + 4} fontSize="8" fontWeight="900" fill="#1f2937" paintOrder="stroke" stroke="#ffffff" strokeWidth="2.2">1240</text>
        </g>
      );
    case 'lighthouse':
      return (
        <g>
          <path d={`M${x} ${y} L${x + 40} ${y - 14} L${x + 40} ${y + 14} Z`} fill="#fef08a" className="mg-beam" />
          <path d={`M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y - 2} L${x + 3} ${y + 1.5} L${x + 4.5} ${y + 7} L${x} ${y + 4} L${x - 4.5} ${y + 7} L${x - 3} ${y + 1.5} L${x - 7} ${y - 2} L${x - 2} ${y - 2} Z`} fill="#facc15" stroke="#92400e" strokeWidth="1" />
        </g>
      );
    case 'port':
      return (
        <g fill="none" stroke="#1e3a8a" strokeWidth="2" strokeLinecap="round">
          <circle cx={x} cy={y - 5} r="2" />
          <path d={`M${x} ${y - 3} L${x} ${y + 6} M${x - 5} ${y + 2} Q${x - 4} ${y + 7} ${x} ${y + 6} Q${x + 4} ${y + 7} ${x + 5} ${y + 2} M${x - 3} ${y - 1} L${x + 3} ${y - 1}`} />
        </g>
      );
    case 'volcano':
      return <path d={`M${x - 7} ${y + 6} L${x} ${y - 6} L${x + 7} ${y + 6} Z`} fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.2" />;
    case 'forest':
      return <TreeSprite cell={37} x={x} y={y + 7} size={16} />;
  }
}

/** Read a map: the grid of latitude and longitude, symbols, directions and the scale bar. */
export default function MapGrid() {
  const { t } = useTranslation('learn');
  const [mode, setMode] = useState<'explore' | 'find' | 'measure'>('explore');
  const [pick, setPick] = useState<PlaceId | null>('village');
  const [target, setTarget] = useState(1);
  const [answer, setAnswer] = useState<PlaceId | null>(null);
  const [pair, setPair] = useState<PlaceId[]>([]);
  const place = (id: PlaceId) => PLACES.find((p) => p.id === id)!;
  const name = (id: PlaceId) => t(`visuals.mapgrid.places.${id}.name`);
  const goal = PLACES[target];

  const tap = (id: PlaceId) => {
    if (mode === 'explore') setPick(id);
    else if (mode === 'find') setAnswer(id);
    else setPair((p) => (p.length >= 2 ? [id] : p.includes(id) ? p : [...p, id]));
  };
  const nextTarget = () => {
    setAnswer(null);
    setTarget((i) => (i % (PLACES.length - 1)) + 1);
  };
  const chosen = mode === 'explore' ? pick : mode === 'find' ? answer : null;
  const a = pair[0] ? place(pair[0]) : null;
  const b = pair[1] ? place(pair[1]) : null;

  return (
    <section aria-labelledby="mg-title" className="flex flex-col gap-2">
      <style>{motionCss(STYLE)}</style>
      <h3 id="mg-title" className="font-display text-base font-extrabold">{t('visuals.mapgrid.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.mapgrid.lead')}</p>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="group">
        {(['explore', 'find', 'measure'] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => {
              setMode(m);
              setAnswer(null);
              setPair([]);
            }}
            className={`min-h-[40px] rounded-lg px-1 text-xs font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${mode === m ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
          >
            {t(`visuals.mapgrid.modes.${m}`)}
          </button>
        ))}
      </div>
      <p className="text-sm font-bold leading-snug" aria-live="polite">
        {mode === 'explore' && t('visuals.mapgrid.exploreLead')}
        {mode === 'find' && t('visuals.mapgrid.findPrompt', { lat: goal.lat, lon: goal.lon })}
        {mode === 'measure' && t('visuals.mapgrid.measureLead')}
      </p>

      <svg viewBox="0 0 360 262" className="w-full rounded-xl" role="img" aria-label={t('visuals.mapgrid.title')}>
        <defs>
          <SvgTextures />
          <clipPath id="mg-frame">
            <rect x={X(100)} y={Y(16)} width={X(112) - X(100)} height={Y(8) - Y(16)} />
          </clipPath>
        </defs>
        <rect width="360" height="262" fill="#f1f5f9" />
        <g clipPath="url(#mg-frame)">
          <rect x="0" y="0" width="360" height="262" fill="url(#tex-sea)" />
          <rect x="0" y="0" width="360" height="262" fill="#bae6fd" opacity="0.35" />
          {/* surf around the coast */}
          <path d={smooth(ISLAND, 1.06)} fill="none" stroke="#e0f2fe" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.8" className="mg-surf" />
          {/* the island: a sandy beach, then green land, a rocky highland and a river */}
          <path d={COAST} fill="url(#tex-sand)" />
          <path d={INLAND} fill="url(#tex-grass)" />
          <ellipse cx={X(106)} cy={Y(14) + 4} rx="38" ry="18" fill="url(#tex-rock)" opacity="0.9" />
          <path d={`M${pt(106, 14)} Q${pt(105.4, 12.6)} ${pt(104.6, 11.4)} T${pt(104, 9.6)}`} fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          <path d={`M${pt(104, 12)} L${pt(104, 10.3)}`} stroke="#78350f" strokeWidth="1.6" strokeDasharray="3 2" />
          {/* forest around the forest symbol */}
          {[
            [107.3, 10.6, 13], [108.6, 10.7, 12], [107.6, 9.7, 12], [108.9, 9.8, 11], [108.2, 11.0, 11],
          ].map(([lon, lat, size]) => (
            <TreeSprite key={`${lon}-${lat}`} cell={44} x={X(lon)} y={Y(lat)} size={size} />
          ))}
          {/* a boat near the port */}
          <g transform={`translate(${X(103.3)} ${Y(9.2)})`}>
            <g className="mg-bob">
              <path d="M-7 0 L7 0 L4.5 4 L-4.5 4 Z" fill="#7c2d12" />
              <path d="M0 0 L0 -10 L6 -2 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="0.6" />
            </g>
          </g>
          {/* the grid: a line every degree, thicker every two */}
          <g stroke="#0f172a" strokeOpacity="0.25">
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`lon${i}`} x1={X(100 + i)} x2={X(100 + i)} y1={Y(16)} y2={Y(8)} strokeWidth={i % 2 ? 0.5 : 1.1} />
            ))}
            {Array.from({ length: 9 }, (_, i) => (
              <line key={`lat${i}`} x1={X(100)} x2={X(112)} y1={Y(8 + i)} y2={Y(8 + i)} strokeWidth={i % 2 ? 0.5 : 1.1} />
            ))}
          </g>
        </g>
        <rect x={X(100)} y={Y(16)} width={X(112) - X(100)} height={Y(8) - Y(16)} fill="none" stroke="#1f2937" strokeWidth="1.5" />
        {/* grid labels */}
        <g fontSize="7.5" fontWeight="800" fill="#334155">
          {Array.from({ length: 7 }, (_, i) => (
            <text key={`lx${i}`} x={X(100 + i * 2)} y={Y(8) + 10} textAnchor="middle">{100 + i * 2}°E</text>
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <text key={`ly${i}`} x={X(100) - 3} y={Y(8 + i * 2) + 3} textAnchor="end">{8 + i * 2}°N</text>
          ))}
        </g>
        {/* compass and scale bar */}
        <g transform={`translate(${X(111.2)} ${Y(15.1)})`}>
          <circle r="11" fill="#ffffff" fillOpacity="0.85" stroke="#1f2937" strokeWidth="1" />
          <path d="M0 -9 L3 0 L0 9 L-3 0 Z" fill="#1f2937" />
          <path d="M0 -9 L3 0 L-3 0 Z" fill="#dc2626" />
          <text y="-13" fontSize="8" fontWeight="900" textAnchor="middle" fill="#1f2937">{t('visuals.mapgrid.north')}</text>
        </g>
        <g transform={`translate(${X(100.4)} ${Y(8.5)})`}>
          <rect x="-3" y="-11" width="58" height="16" rx="2" fill="#ffffff" fillOpacity="0.85" />
          {/* 200 km at 12°N is about 1.84° of longitude */}
          <rect x="0" y="-3" width="23" height="4" fill="#1f2937" />
          <rect x="23" y="-3" width="23" height="4" fill="#ffffff" stroke="#1f2937" strokeWidth="0.8" />
          <text x="0" y="-5" fontSize="6" fontWeight="800" fill="#1f2937">0</text>
          <text x="23" y="-5" fontSize="6" fontWeight="800" fill="#1f2937" textAnchor="middle">100</text>
          <text x="46" y="-5" fontSize="6" fontWeight="800" fill="#1f2937" textAnchor="middle">200 km</text>
        </g>
        {/* a measuring line between two places */}
        {a && b && <line x1={X(a.lon)} y1={Y(a.lat)} x2={X(b.lon)} y2={Y(b.lat)} stroke="#facc15" strokeWidth="2.5" strokeDasharray="6 4" className="mg-ring" />}
        {/* the places, each a tap target */}
        {PLACES.map((p) => {
          const on = chosen === p.id || pair.includes(p.id);
          const right = mode === 'find' && answer === p.id && p.id === goal.id;
          return (
            <g key={p.id} onClick={() => tap(p.id)} style={{ cursor: 'pointer' }}>
              <circle cx={X(p.lon)} cy={Y(p.lat)} r="13" fill="transparent" />
              <Symbol id={p.id} x={X(p.lon)} y={Y(p.lat)} />
              {on && <circle cx={X(p.lon)} cy={Y(p.lat)} r="11" fill="none" stroke={mode === 'find' ? (right ? '#16a34a' : '#dc2626') : '#facc15'} strokeWidth="2.5" strokeDasharray="5 3" className="mg-ring" />}
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('visuals.mapgrid.legend')}>
        {PLACES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => tap(p.id)}
            aria-pressed={chosen === p.id || pair.includes(p.id)}
            className={`flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${chosen === p.id || pair.includes(p.id) ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'}`}
          >
            <svg viewBox="-9 -9 18 18" className="h-4 w-4" aria-hidden="true">
              <Symbol id={p.id} x={0} y={0} />
            </svg>
            {name(p.id)}
          </button>
        ))}
      </div>

      <GameWell className="flex flex-col gap-1 px-3 py-2">
        {mode === 'explore' && pick && (
          <>
            <p className="font-display text-base font-extrabold" aria-live="polite">{name(pick)}</p>
            <p className="text-sm font-black">{t('visuals.mapgrid.coords', { lat: place(pick).lat, lon: place(pick).lon })}</p>
            <p className="text-sm leading-snug">{t(`visuals.mapgrid.places.${pick}.symbol`)}</p>
            <p className="text-xs font-bold text-[#4a4f68]">
              {pick === 'village' ? t('visuals.mapgrid.here') : `${t('visuals.mapgrid.direction')}: ${t(`visuals.mapgrid.dirs.${dirFrom(place(pick))}`)}`}
            </p>
          </>
        )}
        {mode === 'find' && (
          <>
            <p className={`text-sm font-extrabold leading-snug ${answer && answer !== goal.id ? 'text-[#b45309]' : ''}`} aria-live="polite">
              {!answer && t('visuals.mapgrid.findPrompt', { lat: goal.lat, lon: goal.lon })}
              {answer === goal.id && t('visuals.mapgrid.right')}
              {answer && answer !== goal.id && t('visuals.mapgrid.wrong', { lat: place(answer).lat, lon: place(answer).lon })}
            </p>
            {answer === goal.id && (
              <GameButton color="green" size="sm" className="self-start" onClick={nextTarget}>
                {t('visuals.mapgrid.next')}
              </GameButton>
            )}
          </>
        )}
        {mode === 'measure' && (
          <p className="text-sm font-extrabold leading-snug" aria-live="polite">
            {a && b ? t('visuals.mapgrid.distance', { from: name(a.id), to: name(b.id), km: Math.round(km(a, b) / 10) * 10 }) : a ? t('visuals.mapgrid.pickTwo') : t('visuals.mapgrid.measureLead')}
          </p>
        )}
      </GameWell>
    </section>
  );
}
