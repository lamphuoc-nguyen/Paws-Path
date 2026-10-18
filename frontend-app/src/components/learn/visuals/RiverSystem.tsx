import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

// A river system seen from above: mountains top-left, the sea bottom-right.
const MAIN = 'M58 42 C80 60 70 76 100 84 S132 96 128 112 S170 118 176 132 S214 148 222 158 L238 168';
const TRIBS = [
  'M18 112 Q54 98 88 104 T128 111',
  'M150 18 Q156 40 160 66 T175 131',
  'M306 62 Q270 86 248 112 T214 149',
  'M60 150 Q100 136 130 142 T192 140',
];
const DISTS = ['M238 168 Q258 186 276 214', 'M238 168 Q270 176 300 198', 'M238 168 Q276 164 322 176'];
const BASIN = 'M8 150 Q4 80 12 18 Q120 0 236 10 Q344 26 326 92 Q312 136 268 162';
const SEA = 'M248 220 Q262 196 300 186 Q330 172 360 150 L360 220 Z';
const PARTS = ['source', 'tributary', 'main', 'lake', 'distributary', 'basin'] as const;
type Part = (typeof PARTS)[number];

const RAIN_MS = 6000;
const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .rs-flow { animation: rs-flow 1.6s linear infinite; }
  .rs-glow { animation: rs-glow 1.2s ease-in-out infinite alternate; }
  .rs-rain { animation: rs-rain 0.8s linear infinite; }
}
@keyframes rs-flow { to { stroke-dashoffset: -20; } }
@keyframes rs-glow { from { stroke-opacity: 0.35; } to { stroke-opacity: 0.85; } }
@keyframes rs-rain { from { transform: translateY(-10px); opacity: 0; } 25% { opacity: 1; } to { transform: translateY(40px); opacity: 0; } }
`;

/** A river map: tap the source, tributaries, main river, reservoir, distributaries or basin. */
function Parts() {
  const { t } = useTranslation('learn');
  const [pick, setPick] = useState<Part>('main');
  const glow = (on: boolean) => (on ? { stroke: '#facc15', className: 'rs-glow' } : null);
  const g = (part: Part) => glow(pick === part);

  return (
    <section aria-labelledby="rs-parts" className="flex flex-col gap-2">
      <h3 id="rs-parts" className="font-display text-base font-extrabold">{t('visuals.river.partsTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.river.partsLead')}</p>
      <svg viewBox="0 0 360 220" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.river.partsTitle')}: ${t(`visuals.river.parts.${pick}.name`)}`}>
        <defs>
          <SvgTextures />
        </defs>
        <rect width="360" height="220" fill="url(#tex-grass)" />
        <rect width="360" height="220" fill="#ecfccb" opacity="0.18" />
        {/* mountains along the top-left, where the rivers begin */}
        <g>
          {[[30, 48, 30], [62, 38, 34], [100, 30, 30], [136, 20, 28], [176, 14, 24], [16, 90, 26]].map(([x, y, s], i) => (
            <g key={i}>
              <path d={`M${x - s} ${y + s * 0.8} L${x} ${y - s * 0.3} L${x + s} ${y + s * 0.8} Z`} fill="url(#tex-rock)" />
              <path d={`M${x - s * 0.28} ${y + s * 0.02} L${x} ${y - s * 0.3} L${x + s * 0.28} ${y + s * 0.02} Z`} fill="#f8fafc" opacity="0.9" />
            </g>
          ))}
        </g>
        <path d={SEA} fill="url(#tex-sea)" />
        {/* the basin's edge runs along the ridges */}
        {pick === 'basin' && <path d={`${BASIN} Q262 200 250 220 L0 220 L0 150 Z`} fill="#facc15" opacity="0.15" />}
        <path d={BASIN} fill="none" stroke={pick === 'basin' ? '#facc15' : '#7c2d12'} strokeWidth={pick === 'basin' ? 3 : 1.6} strokeDasharray="7 5" className={pick === 'basin' ? 'rs-glow' : undefined} />
        {/* the rivers, with highlights under the chosen part */}
        {[...TRIBS.map((d) => ({ d, part: 'tributary' as Part, w: 3.2 })), { d: MAIN, part: 'main' as Part, w: 5.5 }, ...DISTS.map((d) => ({ d, part: 'distributary' as Part, w: 3 }))].map((r, i) => {
          const hi = g(r.part);
          return (
            <g key={i}>
              {hi && <path d={r.d} fill="none" stroke={hi.stroke} strokeWidth={r.w + 6} strokeLinecap="round" className={hi.className} />}
              <path d={r.d} fill="none" stroke="#2563eb" strokeWidth={r.w} strokeLinecap="round" />
              <path d={r.d} fill="none" stroke="#93c5fd" strokeOpacity="0.7" strokeWidth="1" strokeDasharray="2 10" strokeLinecap="round" className="rs-flow" />
            </g>
          );
        })}
        {/* a reservoir behind a dam on one tributary */}
        <ellipse cx="160" cy="58" rx="13" ry="9" fill="url(#tex-sea)" stroke={pick === 'lake' ? '#facc15' : '#1e3a8a'} strokeWidth={pick === 'lake' ? 3 : 1} />
        <line x1="150" y1="70" x2="170" y2="66" stroke="#57534e" strokeWidth="3" strokeLinecap="round" />
        {/* the source */}
        <circle cx="58" cy="42" r="5" fill="#38bdf8" stroke={pick === 'source' ? '#facc15' : '#ffffff'} strokeWidth={pick === 'source' ? 3 : 1.5} />
        {[[200, 60, 14], [222, 84, 12], [90, 160, 13], [120, 180, 12], [36, 180, 14], [190, 196, 12], [292, 120, 12], [264, 136, 11]].map(([x, y, s]) => (
          <TreeSprite key={`${x}-${y}`} cell={44} x={x} y={y} size={s} />
        ))}
        {/* tap areas */}
        <g fill="none" stroke="transparent" strokeWidth="16" style={{ cursor: 'pointer' }}>
          {TRIBS.map((d) => (
            <path key={d} d={d} onClick={() => setPick('tributary')} />
          ))}
          <path d={MAIN} onClick={() => setPick('main')} />
          {DISTS.map((d) => (
            <path key={d} d={d} onClick={() => setPick('distributary')} />
          ))}
          <path d={BASIN} onClick={() => setPick('basin')} />
        </g>
        <circle cx="160" cy="58" r="14" fill="transparent" onClick={() => setPick('lake')} style={{ cursor: 'pointer' }} />
        <circle cx="58" cy="42" r="12" fill="transparent" onClick={() => setPick('source')} style={{ cursor: 'pointer' }} />
      </svg>
      <div className="grid grid-cols-3 gap-1" role="group" aria-label={t('visuals.river.partsTitle')}>
        {PARTS.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={pick === p}
            onClick={() => setPick(p)}
            className={`min-h-[38px] rounded-lg px-1 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${pick === p ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'}`}
          >
            {t(`visuals.river.parts.${p}.name`)}
          </button>
        ))}
      </div>
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <p className="font-display text-base font-extrabold" aria-live="polite">{t(`visuals.river.parts.${pick}.name`)}</p>
        <p className="text-sm leading-snug">{t(`visuals.river.parts.${pick}.text`)}</p>
      </GameWell>
    </section>
  );
}

// Fan basin: tributaries radiate from one outlet. Feather basin: they join a long stem one by one.
const FAN_OUT = { x: 90, y: 108 };
const FAN = [200, 228, 256, 284, 312, 340].map((deg) => {
  const a = (deg * Math.PI) / 180;
  return `M${(FAN_OUT.x + Math.cos(a) * 84).toFixed(1)} ${(FAN_OUT.y + Math.sin(a) * 84).toFixed(1)} Q${(FAN_OUT.x + Math.cos(a) * 40).toFixed(1)} ${(FAN_OUT.y + Math.sin(a) * 46).toFixed(1)} ${FAN_OUT.x} ${FAN_OUT.y}`;
});
const STEM = 'M270 14 L270 108';
const FEATHER = [26, 46, 66, 86].flatMap((y, i) => [`M${236 - i * 2} ${y - 12} Q256 ${y - 4} 270 ${y}`, `M${304 + i * 2} ${y - 12} Q284 ${y - 4} 270 ${y}`]);
/** Outlet flow over time after the rain, 0–1. */
const fanFlow = (t: number) => Math.exp(-(((t - 0.36) / 0.1) ** 2));
const featherFlow = (t: number) => 0.48 * Math.exp(-(((t - 0.56) / 0.22) ** 2));
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Rain on a fan-shaped and a feather-shaped basin; watch the floods arrive at the outlets. */
function FanOrFeather() {
  const { t } = useTranslation('learn');
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const last = useRef<number | null>(null);

  const active = running && time < 1;
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    last.current = null;
    const tick = (now: number) => {
      const dt = last.current === null ? 0 : now - last.current;
      last.current = now;
      setTime((v) => Math.min(1, v + dt / RAIN_MS));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  const rain = () => {
    setTime(0);
    setRunning(true);
  };
  const curve = (f: (t: number) => number, x0: number) =>
    Array.from({ length: 41 }, (_, i) => i / 40)
      .filter((s) => s <= time)
      .map((s, i) => `${i ? 'L' : 'M'}${(x0 + s * 140).toFixed(1)} ${(194 - f(s) * 52).toFixed(1)}`)
      .join(' ');
  const fill = (from: number, len: number) => 1 - clamp((time - from) / len);

  return (
    <section aria-labelledby="rs-shape" className="flex flex-col gap-2">
      <h3 id="rs-shape" className="font-display text-base font-extrabold">{t('visuals.river.shapeTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.river.shapeLead')}</p>
      <svg viewBox="0 0 360 206" className="w-full rounded-xl" role="img" aria-label={t('visuals.river.shapeTitle')}>
        <defs>
          <SvgTextures />
        </defs>
        <rect width="360" height="206" fill="url(#tex-grass)" />
        <rect y="116" width="360" height="90" fill="#ffffff" opacity="0.88" />
        {active && time < 0.25 && (
          <g stroke="#1d4ed8" strokeWidth="1.2" strokeLinecap="round">
            {Array.from({ length: 22 }, (_, i) => (
              <line key={i} x1={14 + i * 16} y1={10 + ((i * 11) % 40)} x2={12.5 + i * 16} y2={16 + ((i * 11) % 40)} className="rs-rain" style={{ animationDelay: `${-(i * 0.09) % 0.8}s` }} />
            ))}
          </g>
        )}
        {/* the two basins' edges: round like a fan, long like a feather */}
        <path d={`M${FAN_OUT.x - 88} ${FAN_OUT.y} A88 88 0 0 1 ${FAN_OUT.x + 88} ${FAN_OUT.y} Z`} fill="#ecfccb" fillOpacity="0.15" stroke="#7c2d12" strokeWidth="1.4" strokeDasharray="6 4" />
        <ellipse cx="270" cy="62" rx="50" ry="58" fill="#ecfccb" fillOpacity="0.15" stroke="#7c2d12" strokeWidth="1.4" strokeDasharray="6 4" />
        {/* the fan basin: everything meets at once */}
        {FAN.map((d) => (
          <g key={d}>
            <path d={d} fill="none" stroke="#93c5fd" strokeWidth="3" strokeLinecap="round" />
            <path d={d} fill="none" stroke="#1d4ed8" strokeWidth="3.5" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={fill(0.05, 0.3)} />
          </g>
        ))}
        {/* the feather basin: one after another down a long stem */}
        <path d={STEM} fill="none" stroke="#93c5fd" strokeWidth="4" strokeLinecap="round" />
        <path d={STEM} fill="none" stroke="#1d4ed8" strokeWidth="4.5" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={fill(0.08, 0.7)} />
        {FEATHER.map((d) => (
          <g key={d}>
            <path d={d} fill="none" stroke="#93c5fd" strokeWidth="2.5" strokeLinecap="round" />
            <path d={d} fill="none" stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={fill(0.05, 0.15)} />
          </g>
        ))}
        {/* the outlets */}
        <circle cx={FAN_OUT.x} cy={FAN_OUT.y} r={4 + fanFlow(time) * 6} fill="#1d4ed8" opacity="0.8" />
        <circle cx="270" cy="108" r={4 + featherFlow(time) * 6} fill="#1d4ed8" opacity="0.8" />
        {/* flow at each outlet over time */}
        {[
          { x0: 20, f: fanFlow, label: t('visuals.river.fan') },
          { x0: 200, f: featherFlow, label: t('visuals.river.feather') },
        ].map((c) => (
          <g key={c.x0}>
            <line x1={c.x0} x2={c.x0 + 140} y1="194" y2="194" stroke="#475569" />
            <line x1={c.x0} x2={c.x0} y1="194" y2="136" stroke="#475569" />
            <path d={curve(c.f, c.x0)} fill="none" stroke="#1d4ed8" strokeWidth="2.5" strokeLinejoin="round" />
            <text x={c.x0 + 4} y="132" fontSize="8" fontWeight="900" fill="#1f2937">{c.label}</text>
          </g>
        ))}
        <g fontSize="6.5" fontWeight="800" fill="#475569">
          <text x="22" y="202">{t('visuals.river.time')} →</text>
          <text x="202" y="202">{t('visuals.river.time')} →</text>
        </g>
      </svg>
      <div className="flex items-center gap-2">
        <GameButton color={active ? 'grey' : 'green'} size="sm" onClick={rain}>
          {t('visuals.river.rain')}
        </GameButton>
        <span className="text-xs font-bold text-[#4a4f68]">{t('visuals.river.flow')}</span>
      </div>
      {time > 0.9 && (
        <GameWell className="px-3 py-2">
          <p className="text-sm leading-snug" aria-live="polite">{t('visuals.river.result')}</p>
        </GameWell>
      )}
    </section>
  );
}

/** Rivers: the parts of a river system, and why the shape of a basin changes its floods. */
export default function RiverSystem() {
  return (
    <div className="flex flex-col gap-4">
      <style>{motionCss(STYLE)}</style>
      <Parts />
      <FanOrFeather />
    </div>
  );
}
