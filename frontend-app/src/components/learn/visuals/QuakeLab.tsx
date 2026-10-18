import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

const MIN_MAG = 3;
const MAX_MAG = 9;
const SHAKE_MS = 2500;
/** How long the seismic waves take to travel up from the focus before the ground starts shaking. */
const RISE_MS = 900;

/** Bits falling during the shaking: dust from 5, roof tiles and window glass from 6. */
const DEBRIS = [
  { kind: 'dust', x: 46, y: 158, dx: -8, from: 5, delay: 0 },
  { kind: 'dust', x: 132, y: 158, dx: 8, from: 5, delay: 0.4 },
  { kind: 'dust', x: 190, y: 158, dx: -6, from: 5, delay: 0.2 },
  { kind: 'dust', x: 210, y: 158, dx: 7, from: 5, delay: 0.7 },
  { kind: 'tile', x: 40, y: 100, dx: -10, from: 6, delay: 0 },
  { kind: 'tile', x: 58, y: 88, dx: -6, from: 6, delay: 0.5 },
  { kind: 'tile', x: 136, y: 96, dx: 9, from: 6, delay: 0.25 },
  { kind: 'tile', x: 120, y: 84, dx: 12, from: 6, delay: 0.8 },
  { kind: 'glass', x: 187, y: 104, dx: -6, from: 6, delay: 0.1 },
  { kind: 'glass', x: 204, y: 120, dx: 8, from: 6, delay: 0.6 },
  { kind: 'glass', x: 188, y: 136, dx: -5, from: 6, delay: 0.35 },
] as const;

/** "Safe or not safe?" actions (text in learn.json visuals.quake.actions). */
const ACTIONS = [
  { id: 'table', safe: true },
  { id: 'lift', safe: false },
  { id: 'head', safe: true },
  { id: 'window', safe: false },
  { id: 'car', safe: false },
  { id: 'highGround', safe: true },
] as const;
type ActionId = (typeof ACTIONS)[number]['id'];

/** Shaking, swinging lamp, seismic waves and the seismometer pen; decorative motion is off for reduced-motion players. */
const STYLE = `
@keyframes ql-shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(calc(var(--amp) * -1px)); } 75% { transform: translateX(calc(var(--amp) * 1px)); } }
@keyframes ql-swing { 0%, 100% { transform: rotate(-14deg); } 50% { transform: rotate(14deg); } }
@keyframes ql-wave { from { transform: scale(0.3); opacity: 1; } to { transform: scale(5); opacity: 0; } }
@keyframes ql-cloud { from { transform: translateX(-10px); } to { transform: translateX(10px); } }
@keyframes ql-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: no-preference) {
  .ql-shaking { animation: ql-shake 0.18s linear infinite; }
  .ql-swinging { animation: ql-swing 0.7s ease-in-out infinite; }
  .ql-wave { animation: ql-wave 1.2s ease-out infinite; transform-box: fill-box; transform-origin: center; }
  .ql-cloud { animation: ql-cloud 14s ease-in-out infinite alternate; }
  .ql-draw { stroke-dasharray: 1; animation: ql-draw ${SHAKE_MS}ms linear both; }
  .ql-rise { animation: ql-rise ${RISE_MS}ms ease-in both; }
  .ql-debris { animation: ql-debris 1.1s ease-in infinite; transform-box: fill-box; transform-origin: center; }
  .ql-dust { animation: ql-dust 1.4s ease-out infinite; transform-box: fill-box; transform-origin: center; }
}
/* Without motion there is no travelling pulse and nothing hangs in mid-air. */
.ql-rise, .ql-debris, .ql-dust { opacity: 0; }
@keyframes ql-rise { from { transform: translateY(0); opacity: 1; } to { transform: translateY(-26px); opacity: 0.3; } }
@keyframes ql-debris { from { transform: translate(0, 0) rotate(0deg); opacity: 1; } to { transform: translate(var(--dx), 46px) rotate(260deg); opacity: 0; } }
@keyframes ql-dust { from { transform: translate(0, 0) scale(0.3); opacity: 0.85; } to { transform: translate(var(--dx), -12px) scale(1.9); opacity: 0; } }
`;

/** Seismometer trace: a burst that grows and fades, about ten times taller per magnitude step (squashed to fit). */
function tracePoints(mag: number) {
  const amp = Math.min(34, 1.2 * 2.2 ** (mag - MIN_MAG));
  const pts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const x = i * 5;
    const env = i < 10 ? 0.05 : Math.exp(-((i - 22) ** 2) / 120);
    const y = 40 + amp * env * Math.sin(i * 1.9) * (i % 2 ? 1 : 0.7);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

/** Earthquake shake table: pick a magnitude and see what it does; then sort safe and unsafe actions. */
export default function QuakeLab() {
  const { t } = useTranslation('learn');
  const [mag, setMag] = useState(5);
  // idle → rising (waves travel up from the focus) → shaking → idle
  const [phase, setPhase] = useState<'idle' | 'rising' | 'shaking'>('idle');
  const shaking = phase === 'shaking';
  const busy = phase !== 'idle';
  const [picks, setPicks] = useState<Partial<Record<ActionId, boolean>>>({});
  const levels = t('visuals.quake.levels', { returnObjects: true }) as { name: string; see: string }[];
  const level = levels[mag - MIN_MAG];
  const trace = useMemo(() => tracePoints(mag), [mag]);
  const right = ACTIONS.filter((a) => picks[a.id] === a.safe).length;
  const answered = ACTIONS.filter((a) => picks[a.id] !== undefined).length;

  useEffect(() => {
    if (phase === 'idle') return;
    const id = window.setTimeout(() => setPhase(phase === 'rising' ? 'shaking' : 'idle'), phase === 'rising' ? RISE_MS : SHAKE_MS);
    return () => window.clearTimeout(id);
  }, [phase]);

  // Damage on the drawing, from the Richter scale table in the lesson.
  const swing = mag >= 4;
  const cracks = mag >= 5;
  const collapse = mag >= 6;
  const landslide = mag >= 7;
  const treeDown = mag >= 8;
  const split = mag >= 9;
  const shakeStyle = { '--amp': Math.min(9, (mag - 2) * 1.3) } as CSSProperties;

  return (
    <div className="flex flex-col gap-3">
      <style>{motionCss(STYLE)}</style>

      <section aria-labelledby="ql-table" className="flex flex-col gap-2">
        <h3 id="ql-table" className="font-display text-base font-extrabold">{t('visuals.quake.title')}</h3>
        <p className="text-sm leading-snug">{t('visuals.quake.lead')}</p>

        <svg viewBox="0 0 340 214" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.quake.magnitude')} ${mag}: ${level?.see}`}>
          <defs>
            <linearGradient id="ql-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6cb8f0" />
              <stop offset="1" stopColor="#e0f2fe" />
            </linearGradient>
            <linearGradient id="ql-hill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#84cc16" />
              <stop offset="1" stopColor="#3f6212" />
            </linearGradient>
            <linearGradient id="ql-wall" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff3c4" />
              <stop offset="1" stopColor="#f5d78a" />
            </linearGradient>
            <linearGradient id="ql-roof" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ef4444" />
              <stop offset="1" stopColor="#991b1b" />
            </linearGradient>
            <linearGradient id="ql-tower" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#cbd5e1" />
              <stop offset="1" stopColor="#8494a8" />
            </linearGradient>
            <linearGradient id="ql-ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8a6240" />
              <stop offset="1" stopColor="#4e3420" />
            </linearGradient>
            <clipPath id="ql-under">
              <rect x="0" y="160" width="340" height="54" />
            </clipPath>
            <SvgTextures />
          </defs>
          <rect width="340" height="214" fill="url(#ql-sky)" />
          <circle cx="40" cy="30" r="12" fill="#fde047" />
          <g fill="#ffffff" opacity="0.95" className="ql-cloud" filter="url(#tx-fluffy)">
            <ellipse cx="150" cy="28" rx="20" ry="6" />
            <ellipse cx="162" cy="23" rx="12" ry="7" />
            <ellipse cx="282" cy="40" rx="16" ry="5" />
          </g>

          {/* underground: rock layers, the fault, and the point where the rock broke */}
          <rect x="0" y="160" width="340" height="54" fill="url(#tex-soil)" />
          <rect x="0" y="160" width="340" height="54" fill="url(#ql-ground)" opacity="0.35" />
          <path d="M0 184 Q85 178 170 184 T340 182" fill="none" stroke="#3b2618" strokeOpacity="0.35" />
          <path d="M0 200 Q85 194 170 200 T340 198" fill="none" stroke="#3b2618" strokeOpacity="0.35" />
          <line x1="205" y1="166" x2="240" y2="214" stroke="#1f2937" strokeWidth="2" strokeDasharray="5 3" />
          {busy && (
            <g fill="none" stroke="#fde047" strokeWidth="2" clipPath="url(#ql-under)">
              {[0, 0.4, 0.8].map((d) => (
                <circle key={d} cx="226" cy="196" r="10" className="ql-wave" style={{ animationDelay: `${d}s` }} />
              ))}
            </g>
          )}
          {/* the first waves race up to the surface; the shaking starts when they get there */}
          {phase === 'rising' && <circle cx="226" cy="194" r="4" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.5" className="ql-rise" />}
          <path d="M226 189 l2 5 l5 0 l-4 3 l2 5 l-5 -3 l-5 3 l2 -5 l-4 -3 l5 0 z" fill="#facc15" stroke="#92400e" strokeWidth="0.8" />
          {/* the epicentre: on the surface, right above where the rock broke */}
          <path d="M220.5 166 L226 174 L231.5 166 Z" fill="#dc2626" stroke="#ffffff" strokeWidth="0.8" />

          <g className={shaking ? 'ql-shaking' : undefined} style={shakeStyle}>
            {/* hill on the right; a landslide scars it from magnitude 7 */}
            <path d="M246 160 Q292 72 340 92 L340 160 Z" fill="url(#tex-grass)" />
            <path d="M246 160 Q292 72 340 92 L340 160 Z" fill="url(#ql-hill)" opacity="0.3" />
            {landslide && (
              <g>
                <path d="M276 108 Q292 128 288 160 L314 160 Q308 126 292 102 Z" fill="url(#tex-crust)" />
                <circle cx="296" cy="150" r="3" fill="url(#tex-rock)" />
                <circle cx="304" cy="155" r="2.5" fill="url(#tex-rock)" />
              </g>
            )}
            {!landslide && (
              <g>
                {/* feet on the hill's curve (M246 160 Q292 72 340 92) */}
                <TreeSprite cell={49} x={278} y={113} size={18} />
                <TreeSprite cell={47} x={293} y={101} size={22} />
                <TreeSprite cell={68} x={322} y={90} size={22} />
              </g>
            )}

            {/* the road, cracking and then splitting */}
            <rect x="0" y="158" width="340" height="7" fill="url(#tex-road)" />
            <g stroke="#f8fafc" strokeWidth="1.2" strokeDasharray="8 8">
              <line x1="0" y1="161.5" x2="340" y2="161.5" />
            </g>
            {cracks && <path d="M120 158 l6 8 l-5 6 l7 9" stroke="#111827" strokeWidth="2" fill="none" />}
            {landslide && <path d="M214 158 l-4 10 l6 7 l-3 13" stroke="#111827" strokeWidth="3" fill="none" />}
            {split && <polygon points="148,158 162,158 157,200 145,200" fill="#111827" />}

            {/* the house */}
            <g transform={collapse ? 'rotate(8 90 160)' : undefined}>
              <rect x="40" y="100" width="100" height="58" fill="url(#tex-stucco)" />
              <rect x="40" y="100" width="100" height="58" fill="url(#ql-wall)" opacity="0.3" stroke="#92400e" strokeWidth="1.5" />
              <rect x="112" y={collapse ? 74 : 66} width="10" height="22" fill="url(#tex-roof)" stroke="#7f1d1d" strokeWidth="1" />
              <polygon points={collapse ? '30,112 90,72 150,96' : '30,100 90,58 150,100'} fill="url(#tex-roof)" />
              <polygon
                points={collapse ? '30,112 90,72 150,96' : '30,100 90,58 150,100'}
                fill="url(#ql-roof)"
                opacity="0.3"
                stroke="#7f1d1d"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <rect x="56" y="116" width="26" height="22" rx="1.5" fill="#bae6fd" stroke="#92400e" strokeWidth="1.5" />
              <line x1="69" y1="116" x2="69" y2="138" stroke="#92400e" strokeOpacity="0.4" />
              <rect x="100" y="124" width="22" height="34" rx="2" fill="url(#tex-door)" stroke="#78350f" strokeWidth="1" />
              <circle cx="117" cy="142" r="1.6" fill="#fde047" />
              {cracks && <path d="M44 104 l6 10 l-4 8 l6 10 l-3 8" stroke="#1f2937" strokeWidth="1.5" fill="none" />}
              {collapse && <path d="M134 102 l-8 16 l6 10 l-10 18" stroke="#1f2937" strokeWidth="2" fill="none" />}
              {/* the hanging lamp, seen through the window */}
              <g className={shaking && swing ? 'ql-swinging' : undefined} style={{ transformOrigin: '63px 116px' }}>
                <line x1="63" y1="116" x2="63" y2="126" stroke="#1f2937" strokeWidth="1.2" />
                <path d="M59 126 L67 126 L65 130 L61 130 Z" fill="#facc15" stroke="#1f2937" strokeWidth="0.8" />
              </g>
            </g>

            {/* a block of flats: cracks at 6, leans at 7 */}
            <g transform={landslide ? 'rotate(-6 196 158)' : undefined}>
              <rect x="178" y="88" width="36" height="70" fill="url(#tex-concrete)" />
              <rect x="178" y="88" width="36" height="70" fill="url(#ql-tower)" opacity="0.35" stroke="#475569" strokeWidth="1.2" />
              <g fill="#e0f2fe" stroke="#475569" strokeWidth="0.6">
                {[96, 112, 128, 144].map((y) => (
                  <g key={y}>
                    <rect x="183" y={y} width="9" height="8" />
                    <rect x="200" y={y} width="9" height="8" />
                  </g>
                ))}
              </g>
              {collapse && <path d="M210 90 l-6 14 l5 9 l-7 16" stroke="#1f2937" strokeWidth="1.5" fill="none" />}
            </g>

            {/* the tree */}
            {/* in the open ground between the tower and the hill */}
            <g transform={treeDown ? 'rotate(70 231 158)' : undefined}>
              <TreeSprite cell={37} x={230} y={159} size={34} />
            </g>
          </g>

          {/* dust, roof tiles and window glass coming down while it shakes */}
          {shaking && (
            <g>
              {DEBRIS.filter((d) => mag >= d.from).map((d, i) => {
                const style = { '--dx': `${d.dx}px`, animationDelay: `${d.delay}s` } as CSSProperties;
                if (d.kind === 'dust') return <circle key={i} cx={d.x} cy={d.y - 3} r="5" fill="#d6d3d1" className="ql-dust" style={style} />;
                if (d.kind === 'tile') return <rect key={i} x={d.x} y={d.y} width="5" height="3" fill="url(#tex-roof)" stroke="#7f1d1d" strokeWidth="0.5" className="ql-debris" style={style} />;
                return <polygon key={i} points={`${d.x},${d.y} ${d.x + 4},${d.y + 1} ${d.x + 1},${d.y + 5}`} fill="#bae6fd" stroke="#e0f2fe" strokeWidth="0.4" className="ql-debris" style={style} />;
              })}
            </g>
          )}
        </svg>

        <label className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
          <span>{t('visuals.quake.magnitude')}</span>
          <input
            type="range"
            min={MIN_MAG}
            max={MAX_MAG}
            step={1}
            value={mag}
            aria-valuetext={`${mag}: ${level?.name}`}
            onChange={(e) => setMag(Number(e.target.value))}
            className="min-h-[44px] flex-1 accent-[#b91c1c]"
          />
          <span className="min-w-[2rem] text-right font-display text-xl">{mag}</span>
        </label>
        <button
          type="button"
          onClick={() => setPhase('rising')}
          disabled={busy}
          className="min-h-[44px] rounded-xl bg-[#b91c1c] px-4 text-sm font-extrabold text-white shadow focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 disabled:opacity-70"
        >
          {busy ? t('visuals.quake.shaking') : t('visuals.quake.start')}
        </button>

        <GameWell className="px-3 py-2">
          <p className="font-display text-base font-extrabold">
            {t('visuals.quake.magnitude')} {mag} · {level?.name}
          </p>
          <p className="mt-1 text-sm leading-snug" aria-live="polite">{level?.see}</p>
          <p className="mt-2 text-[11px] font-black uppercase tracking-wide text-[#4a4f68]">{t('visuals.quake.seismo')}</p>
          <svg viewBox="0 0 320 80" className="mt-1 w-full rounded-lg bg-white ring-1 ring-[#c7cbd6]" aria-hidden="true">
            <g stroke="#eef2f7">
              {[10, 20, 30, 50, 60, 70].map((y) => (
                <line key={y} x1="0" y1={y} x2="320" y2={y} />
              ))}
            </g>
            <line x1="0" y1="40" x2="320" y2="40" stroke="#d1d5db" />
            {/* while shaking, the pen draws the trace; remounting restarts the drawing */}
            <polyline
              key={shaking ? `draw-${mag}` : 'still'}
              points={trace}
              pathLength={1}
              fill="none"
              stroke="#b91c1c"
              strokeWidth="1.5"
              strokeLinejoin="round"
              className={shaking ? 'ql-draw' : undefined}
            />
          </svg>
        </GameWell>
        <p className="text-[11px] italic text-[#4a4f68]">{t('visuals.quake.tenTimes')}</p>
      </section>

      <section aria-labelledby="ql-safe" className="flex flex-col gap-2">
        <h3 id="ql-safe" className="font-display text-base font-extrabold">{t('visuals.quake.safeTitle')}</h3>
        <p className="text-sm leading-snug">{t('visuals.quake.safeLead')}</p>
        <ul className="flex flex-col gap-1.5">
          {ACTIONS.map((a) => {
            const pick = picks[a.id];
            const done = pick !== undefined;
            const ok = pick === a.safe;
            return (
              <li key={a.id}>
                <GameWell className={`flex flex-col gap-1.5 px-3 py-2 ${done ? (ok ? 'ring-2 ring-[#16a34a]' : 'ring-2 ring-[#f59e0b]') : ''}`}>
                  <p className="text-sm font-extrabold leading-snug">{t(`visuals.quake.actions.${a.id}.text`)}</p>
                  <div className="grid grid-cols-2 gap-1.5" role="group" aria-label={t(`visuals.quake.actions.${a.id}.text`)}>
                    {[true, false].map((s) => (
                      <button
                        key={String(s)}
                        type="button"
                        aria-pressed={pick === s}
                        onClick={() => setPicks((p) => ({ ...p, [a.id]: s }))}
                        className={`min-h-[40px] rounded-lg text-sm font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${
                          pick === s ? (s ? 'bg-[#16a34a] text-white ring-[#16a34a]' : 'bg-[#b91c1c] text-white ring-[#b91c1c]') : 'bg-white ring-[#c7cbd6]'
                        }`}
                      >
                        {s ? `✅ ${t('visuals.quake.safe')}` : `⛔ ${t('visuals.quake.unsafe')}`}
                      </button>
                    ))}
                  </div>
                  {done && (
                    <p role="status" className="text-xs leading-snug">
                      <span className="font-black">{ok ? t('check.right') : t('check.wrong')} </span>
                      {t(`visuals.quake.actions.${a.id}.why`)}
                    </p>
                  )}
                </GameWell>
              </li>
            );
          })}
        </ul>
        {answered === ACTIONS.length && (
          <p className="text-center text-sm font-black text-[#047857]">{t('visuals.quake.score', { n: right, total: ACTIONS.length })}</p>
        )}
      </section>
    </div>
  );
}
