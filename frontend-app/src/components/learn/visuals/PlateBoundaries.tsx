import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures from './SvgTextures';
import { motionCss } from './motion';

const MODES = ['collide', 'subduct', 'apart'] as const;
type Mode = (typeof MODES)[number];
type Labeler = (k: string) => string;

/** Slider span in million years (a few cm a year adds up to hundreds of km). */
const MAX_MYR = 50;
/** How long Play takes to run the whole span. */
const PLAY_MS = 7000;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Decorative motion (mantle currents, waves, bubbles, smoke); off for players who prefer reduced motion. */
const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .pb-flow { animation: pb-flow 1.6s linear infinite; }
  .pb-flow-rev { animation: pb-flow 1.6s linear infinite reverse; }
  .pb-waves { animation: pb-waves 2.5s linear infinite; }
  .pb-cloud { animation: pb-cloud 18s ease-in-out infinite alternate; }
  .pb-bubble { animation: pb-bubble 2.4s ease-in infinite; }
  .pb-puff { animation: pb-puff 3s ease-out infinite; transform-box: fill-box; transform-origin: center; }
  .pb-glow { animation: pb-glow 1.4s ease-in-out infinite alternate; }
  .pb-nudge { animation: pb-nudge 1.1s ease-in-out infinite alternate; }
}
@keyframes pb-flow { to { stroke-dashoffset: -28; } }
@keyframes pb-waves { from { transform: translateX(0); } to { transform: translateX(-20px); } }
@keyframes pb-cloud { from { transform: translateX(-12px); } to { transform: translateX(12px); } }
@keyframes pb-bubble { 0% { transform: translateY(0); opacity: 0; } 20% { opacity: 1; } 100% { transform: translateY(-30px); opacity: 0; } }
@keyframes pb-puff { 0% { transform: translateY(0) scale(0.6); opacity: 0.9; } 100% { transform: translateY(-28px) scale(1.6); opacity: 0; } }
@keyframes pb-glow { from { opacity: 0.55; } to { opacity: 1; } }
@keyframes pb-nudge { from { transform: translateX(-3px); } to { transform: translateX(3px); } }
`;

/** Arrowhead markers, one per arrow colour (context-stroke isn't supported everywhere). */
const ARROW_COLORS = { dark: '#2b2f45', light: '#ffffff', magma: '#fde68a' } as const;
type ArrowColor = keyof typeof ARROW_COLORS;

function Defs() {
  const v = (id: string, top: string, bottom: string) => (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={top} />
      <stop offset="1" stopColor={bottom} />
    </linearGradient>
  );
  return (
    <defs>
      {v('pb-sky', '#9fd8fb', '#eef8ff')}
      {v('pb-sea', '#38bdf8', '#1e40af')}
      {v('pb-mantle', '#fb923c', '#9a3412')}
      {v('pb-land', '#c99a4f', '#7a4a17')}
      {v('pb-oceanic', '#6b7a90', '#1e293b')}
      <linearGradient id="pb-rock" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#b8b0a8" />
        <stop offset="0.5" stopColor="#8a817a" />
        <stop offset="1" stopColor="#4a4440" />
      </linearGradient>
      <radialGradient id="pb-magma" cx="0.5" cy="0.4" r="0.7">
        <stop offset="0" stopColor="#fef08a" />
        <stop offset="0.45" stopColor="#f97316" />
        <stop offset="1" stopColor="#b91c1c" />
      </radialGradient>
      <filter id="pb-blur" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
      <SvgTextures />
      {(Object.keys(ARROW_COLORS) as ArrowColor[]).map((k) => (
        <marker key={k} id={`pb-arrow-${k}`} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill={ARROW_COLORS[k]} />
        </marker>
      ))}
    </defs>
  );
}

function Arrow({ x1, y1, x2, y2, color = 'dark' }: { x1: number; y1: number; x2: number; y2: number; color?: ArrowColor }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={ARROW_COLORS[color]}
      strokeWidth="3.5"
      strokeLinecap="round"
      markerEnd={`url(#pb-arrow-${color})`}
      className={y1 === y2 ? 'pb-nudge' : undefined}
    />
  );
}

/** Light text on dark/coloured ground; `onLight` for text over the pale sky. */
function Label({ x, y, children, onLight = false }: { x: number; y: number; children: string; onLight?: boolean }) {
  return (
    <text
      x={x}
      y={y}
      fontSize="11"
      fontWeight="800"
      fill={onLight ? '#2b2f45' : '#ffffff'}
      textAnchor="middle"
      stroke={onLight ? '#ffffff' : '#2b2f45'}
      strokeOpacity={onLight ? 0.9 : 0.55}
      strokeWidth="2.5"
      paintOrder="stroke"
    >
      {children}
    </text>
  );
}

/** The sky, with two slow clouds. */
function Sky() {
  return (
    <g>
      <rect width="340" height="200" fill="url(#pb-sky)" />
      <g fill="#ffffff" opacity="0.95" className="pb-cloud" filter="url(#tx-fluffy)">
        <ellipse cx="62" cy="28" rx="20" ry="7" />
        <ellipse cx="76" cy="23" rx="13" ry="8" />
        <ellipse cx="262" cy="40" rx="18" ry="6" />
        <ellipse cx="274" cy="35" rx="11" ry="7" />
      </g>
    </g>
  );
}

/** The mantle and its slow convection currents (flowing towards the plates' meeting point, or away). */
function Mantle({ inward }: { inward: boolean }) {
  return (
    <g>
      <rect x="0" y="140" width="340" height="60" fill="url(#tex-mantle)" />
      <rect x="0" y="140" width="340" height="60" fill="url(#pb-mantle)" opacity="0.3" />
      <g fill="none" stroke="#fff7ed" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="6 8" strokeLinecap="round">
        <path className={inward ? 'pb-flow' : 'pb-flow-rev'} d="M30 172 a55 17 0 1 1 110 0 a55 17 0 1 1 -110 0" />
        <path className={inward ? 'pb-flow-rev' : 'pb-flow'} d="M200 172 a55 17 0 1 1 110 0 a55 17 0 1 1 -110 0" />
      </g>
    </g>
  );
}

/** A strip of sea with rolling wave crests. */
function Sea({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  let d = `M${x - 20} ${y + 3}`;
  for (let i = 0; i < (w + 40) / 20; i++) d += ' q5 -3 10 0 t10 0';
  return (
    <g>
      <clipPath id={`pb-sea-${x}-${w}`}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
      <rect x={x} y={y} width={w} height={h} fill="url(#tex-sea)" />
      <rect x={x} y={y} width={w} height={h} fill="url(#pb-sea)" opacity="0.35" />
      <g clipPath={`url(#pb-sea-${x}-${w})`}>
        <path d={d} fill="none" stroke="#e0f2fe" strokeOpacity="0.8" strokeWidth="1.5" className="pb-waves" />
      </g>
    </g>
  );
}

/** A slab of continental crust: soil on top and faint rock layers inside. */
function Land({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="url(#tex-crust)" />
      <rect x={x} y={y} width={w} height={h} fill="url(#pb-land)" opacity="0.35" />
      <rect x={x} y={y} width={w} height="4" fill="url(#tex-grass)" />
      <g stroke="#4a2c0a" strokeOpacity="0.3" strokeWidth="1">
        <line x1={x} y1={y + 12} x2={x + w} y2={y + 12} />
        <line x1={x} y1={y + 21} x2={x + w} y2={y + 21} />
      </g>
    </g>
  );
}

/** Magma rising as glowing bubbles. */
function Bubbles({ x, y }: { x: number; y: number }) {
  return (
    <g fill="#fde68a">
      {[0, 0.8, 1.6].map((delay, i) => (
        <circle key={i} cx={x + (i - 1) * 4} cy={y} r={2 + (i % 2)} className="pb-bubble" style={{ animationDelay: `${delay}s` }} />
      ))}
    </g>
  );
}

/** Smoke puffs over a volcano's crater. */
function Smoke({ x, y }: { x: number; y: number }) {
  return (
    <g fill="#9ca3af">
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + (i - 1) * 4} cy={y} r="5" className="pb-puff" style={{ animationDelay: `${i}s` }} />
      ))}
    </g>
  );
}

/** Two continental plates push together: the crust crumples and folds into mountains with deep roots. */
function Collide({ p, label }: { p: number; label: Labeler }) {
  const gap = 15 * (1 - p);
  const h = 80 * p;
  const peak = (f: number) => 110 - h * f;
  return (
    <g>
      <Land x={0} y={110} w={170 - gap} h={30} />
      <Land x={170 + gap} y={110} w={170 - gap} h={30} />
      {/* the mountain root pushes down into the mantle as the range rises */}
      <path d={`M105 140 Q170 ${140 + 34 * p} 235 140 Z`} fill="url(#tex-crust)" />
      {/* rock layers bending up into folds */}
      <g fill="none" stroke="#4a2c0a" strokeOpacity="0.45" strokeWidth="1.2">
        <path d={`M100 122 Q135 ${122 - 14 * p} 170 ${122 - 22 * p} Q205 ${122 - 14 * p} 240 122`} />
        <path d={`M100 131 Q135 ${131 - 10 * p} 170 ${131 - 16 * p} Q205 ${131 - 10 * p} 240 131`} />
      </g>
      {/* a paler back range, then the main range shaded from the left */}
      <path d={`M110 110 L140 ${peak(0.55)} L158 ${peak(0.42)} L196 ${peak(0.62)} L230 110 Z`} fill="url(#tex-rock)" />
      <path d={`M110 110 L140 ${peak(0.55)} L158 ${peak(0.42)} L196 ${peak(0.62)} L230 110 Z`} fill="#ffffff" opacity="0.4" />
      <path d={`M100 110 L125 ${peak(0.45)} L145 ${peak(0.7)} L170 ${peak(1)} L192 ${peak(0.75)} L215 ${peak(0.5)} L240 110 Z`} fill="url(#tex-rock)" />
      <path
        d={`M100 110 L125 ${peak(0.45)} L145 ${peak(0.7)} L170 ${peak(1)} L192 ${peak(0.75)} L215 ${peak(0.5)} L240 110 Z`}
        fill="url(#pb-rock)"
        opacity="0.45"
      />
      {p > 0.55 && (
        <g fill="#ffffff">
          <path d={`M160 ${peak(0.86)} L170 ${peak(1)} L181 ${peak(0.87)} L175 ${peak(0.83)} L170 ${peak(0.88)} L165 ${peak(0.82)} Z`} />
          <path d={`M138 ${peak(0.62)} L145 ${peak(0.7)} L151 ${peak(0.64)} L145 ${peak(0.65)} Z`} />
        </g>
      )}
      <Arrow x1={30} y1={125} x2={75} y2={125} color="light" />
      <Arrow x1={310} y1={125} x2={265} y2={125} color="light" />
      <Label x={55} y={102} onLight>{label('continent')}</Label>
      <Label x={285} y={102} onLight>{label('continent')}</Label>
    </g>
  );
}

/** An ocean plate dives under a continent: a trench at sea, melting at depth and volcanoes on land. */
function Subduct({ p, label }: { p: number; label: Labeler }) {
  // The slab bends down at x=150 at about 35°; it gets longer as the plate moves in.
  const len = 30 + 95 * p;
  const ex = 150 + 0.82 * len;
  const ey = 115 + 0.57 * len;
  // The volcano grows once the sinking slab is deep enough under it to melt.
  const v = clamp01((p - 0.5) / 0.5);
  const top = 95 - 50 * v;
  return (
    <g>
      <Sea x={0} y={90} w={175} h={25} />
      {/* mantle right under the ocean plate (it is thinner than the continent) */}
      <rect x="0" y="125" width="200" height="20" fill="url(#tex-mantle)" />
      <rect x="0" y="125" width="200" height="20" fill="#fb923c" opacity="0.25" />
      <polygon points={`0,115 150,115 ${ex},${ey} ${ex - 8},${ey + 11.5} 142,129 0,129`} fill="url(#tex-basalt)" />
      <polygon points={`0,115 150,115 ${ex},${ey} ${ex - 8},${ey + 11.5} 142,129 0,129`} fill="url(#pb-oceanic)" opacity="0.45" />
      <polygon points="157,95 340,95 340,140 186,140 154,116" fill="url(#tex-crust)" />
      <polygon points="157,95 340,95 340,140 186,140 154,116" fill="url(#pb-land)" opacity="0.35" />
      <rect x="157" y="93" width="183" height="4" fill="url(#tex-grass)" />
      <g stroke="#4a2c0a" strokeOpacity="0.3">
        <line x1="175" y1="107" x2="340" y2="107" />
        <line x1="182" y1="118" x2="340" y2="118" />
      </g>
      {v > 0 && (
        <g>
          {/* glowing magma rising from the melting slab */}
          <path d="M215 160 C203 140 227 124 215 96" fill="none" stroke="#f97316" strokeWidth={6 + 6 * v} strokeLinecap="round" filter="url(#pb-blur)" className="pb-glow" />
          <path d="M215 160 C203 140 227 124 215 96" fill="none" stroke="url(#tex-lava)" strokeWidth={3 + 3 * v} strokeLinecap="round" />
          <path d="M215 160 C203 140 227 124 215 96" fill="none" stroke="#fde047" strokeWidth={0.8 + v} strokeLinecap="round" opacity="0.8" />
          <Bubbles x={215} y={150} />
          <path
            d={`M${181 - 30 * v} 95 C${198 - 10 * v} ${95 - 20 * v} ${207} ${top + 4} ${209} ${top} L${221} ${top} C${223} ${top + 4} ${232 + 10 * v} ${95 - 20 * v} ${249 + 30 * v} 95 Z`}
            fill="url(#tex-volcano-rock)"
          />
          <ellipse cx="215" cy={top} rx="6" ry="2" fill="#f97316" className="pb-glow" />
          {v > 0.5 && <Smoke x={215} y={top - 8} />}
        </g>
      )}
      <Arrow x1={20} y1={122} x2={70} y2={122} color="light" />
      <Arrow x1={320} y1={116} x2={285} y2={116} color="light" />
      <Label x={60} y={107}>{label('sea')}</Label>
      <Label x={60} y={146}>{label('ocean')}</Label>
      <Label x={282} y={86} onLight>{label('continent')}</Label>
      <Label x={150} y={82} onLight>{`▼ ${label('trench')}`}</Label>
    </g>
  );
}

/** Two plates pull apart: magma rises into the gap and hardens into new crust (an ocean ridge). */
function Apart({ p, label }: { p: number; label: Labeler }) {
  const half = 38 * p;
  return (
    <g>
      <Sea x={0} y={78} w={340} h={32} />
      {[
        { x: 0, w: 170 - half },
        { x: 170 + half, w: 170 - half },
      ].map(({ x, w }) => (
        <g key={x}>
          <rect x={x} y="110" width={w} height="30" fill="url(#tex-basalt)" />
          <rect x={x} y="110" width={w} height="30" fill="url(#pb-oceanic)" opacity="0.45" />
        </g>
      ))}
      {p > 0 && (
        <g>
          <rect x={170 - half} y="114" width={half * 2} height="28" fill="url(#tex-lava)" />
          <rect x={170 - half} y="114" width={half * 2} height="28" fill="url(#pb-magma)" opacity="0.2" className="pb-glow" />
          <rect x={170 - half} y="110" width={half * 2} height="6" fill="url(#tex-basalt)" />
          <path d={`M${158 - half / 3} 110 Q170 ${100 - 8 * p} ${182 + half / 3} 110 Z`} fill="url(#tex-basalt)" />
          <Bubbles x={170} y={136} />
        </g>
      )}
      <Arrow x1={170} y1={188} x2={170} y2={152} color="magma" />
      <Arrow x1={130 - half} y1={125} x2={85 - half} y2={125} color="light" />
      <Arrow x1={210 + half} y1={125} x2={255 + half} y2={125} color="light" />
      <Label x={60} y={98}>{label('sea')}</Label>
      <Label x={290} y={155}>{label('ocean')}</Label>
      {p > 0.25 && <Label x={170} y={94}>{label('newCrust')}</Label>}
      <Label x={207} y={178}>{label('magma')}</Label>
    </g>
  );
}

const SCENES = { collide: Collide, subduct: Subduct, apart: Apart };

/** Plate collider: pick how two plates meet, move them through time, and see what forms there. */
export default function PlateBoundaries() {
  const { t } = useTranslation('learn');
  const [mode, setMode] = useState<Mode>('collide');
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const p = time / MAX_MYR;
  const years = Math.round(time);
  const Scene = SCENES[mode];
  const label = (k: string) => t(`visuals.plates.labels.${k}`);
  const makes = t(`visuals.plates.items.${mode}.makes`, { returnObjects: true }) as string[];

  // Play: run the clock to the end; it stops by itself once time reaches the end.
  const running = playing && time < MAX_MYR;
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const step = ((now - last) / PLAY_MS) * MAX_MYR;
      last = now;
      setTime((v) => Math.min(MAX_MYR, v + step));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  const togglePlay = () => {
    if (running) return setPlaying(false);
    if (time >= MAX_MYR) setTime(0);
    setPlaying(true);
  };

  return (
    <div className="flex flex-col gap-2">
      <style>{motionCss(STYLE)}</style>
      <h3 className="font-display text-base font-extrabold">{t('visuals.plates.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.plates.lead')}</p>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="group" aria-label={t('visuals.plates.title')}>
        {MODES.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => {
              setMode(m);
              setTime(0);
              setPlaying(false);
            }}
            className={`min-h-[40px] rounded-lg px-1 text-xs font-extrabold leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] sm:text-sm ${mode === m ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
          >
            {t(`visuals.plates.modes.${m}`)}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 340 200" className="w-full rounded-xl" role="img" aria-label={t(`visuals.plates.items.${mode}.name`)}>
        <Defs />
        <Sky />
        <Mantle inward={mode !== 'apart'} />
        <Label x={300} y={192}>{label('mantle')}</Label>
        <Scene p={p} label={label} />
      </svg>

      <div className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
        <button
          type="button"
          onClick={togglePlay}
          aria-pressed={running}
          className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#d9542b] px-3 text-sm font-extrabold text-white shadow focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80"
        >
          <span aria-hidden="true">{running ? '❚❚' : '▶'}</span>
          {running ? t('visuals.plates.pause') : t('visuals.plates.play')}
        </button>
        <label className="flex min-w-[12rem] flex-1 items-center gap-2">
          <span>{t('visuals.plates.time')}</span>
          <input
            type="range"
            min={0}
            max={MAX_MYR}
            step={1}
            value={years}
            aria-valuetext={t('visuals.plates.years', { n: years })}
            onChange={(e) => {
              setPlaying(false);
              setTime(Number(e.target.value));
            }}
            className="min-h-[44px] flex-1 accent-[#d9542b]"
          />
        </label>
        <span className="min-w-[7.5rem] text-right">{t('visuals.plates.years', { n: years })}</span>
      </div>

      <GameWell className="px-3 py-2">
        <p className="font-display text-base font-extrabold">{t(`visuals.plates.items.${mode}.name`)}</p>
        <p className="mt-1 text-sm leading-snug" aria-live="polite">{t(`visuals.plates.items.${mode}.text`)}</p>
        <p className="mt-2 text-[11px] font-black uppercase tracking-wide text-[#4a4f68]">{t('visuals.plates.makes')}</p>
        <ul className="mt-1 flex flex-wrap gap-1.5">
          {makes.map((m) => (
            <li key={m} className="rounded-full bg-[#fdf1d6] px-2 py-0.5 text-xs font-extrabold text-[#7c4a03]">{m}</li>
          ))}
        </ul>
        <p className="mt-2 text-sm leading-snug">
          <span className="font-black">{t('visuals.plates.example')}: </span>
          {t(`visuals.plates.items.${mode}.example`)}
        </p>
      </GameWell>
      <p className="text-[11px] italic text-[#4a4f68]">{t('visuals.plates.notToScale')}</p>
    </div>
  );
}
