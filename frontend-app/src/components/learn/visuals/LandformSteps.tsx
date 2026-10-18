import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { textureUrl } from './textures';
import { motionCss } from './motion';

/** The steps of Vietnam's land from west (left) to east (right), and where each sits on the drawing. */
const STEPS = [
  { id: 'mountains', x0: 0, x1: 62 },
  { id: 'karst', x0: 62, x1: 112 },
  { id: 'plateau', x0: 112, x1: 168 },
  { id: 'midlands', x0: 168, x1: 210 },
  { id: 'delta', x0: 210, x1: 262 },
  { id: 'coast', x0: 262, x1: 296 },
  { id: 'shelf', x0: 296, x1: 360 },
] as const;
type StepId = (typeof STEPS)[number]['id'];

const SEA = 158;
/** The land surface, from the high peaks in the west down to the shore. */
const LAND =
  'M0 64 L12 40 L20 52 L30 26 L40 48 L50 36 L62 70 ' +
  // limestone towers
  'L66 70 L68 58 L74 56 L76 92 L82 92 L84 62 L90 60 L92 94 L98 94 L100 70 L106 68 L110 98 ' +
  // basalt plateau in two steps
  'L114 98 L118 96 L140 96 L144 108 L166 108 ' +
  // midland hills
  'Q178 116 188 124 T210 136 ' +
  // delta and beach
  'L262 152 L296 ' + (SEA + 1) + ' L296 240 L0 240 Z';
/** Just the top surface of the land (for the thin skins that follow the slopes). */
const SURFACE = LAND.split(' L296 240')[0];
/** The sea floor: a shallow continental shelf, then the drop to the deep sea. */
const SHELF = `M290 ${SEA + 2} L330 ${SEA + 22} L344 ${SEA + 26} L360 236 L360 240 L290 240 Z`;
const RIVER = 'M150 96 C170 110 186 128 204 134 C222 140 236 150 250 148 C262 146 276 154 296 158';

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .lf-flow { animation: lf-flow 1.6s linear infinite; }
  .lf-rain { animation: lf-rain 0.9s linear infinite; }
  .lf-cloud { animation: lf-cloud 12s ease-in-out infinite alternate; }
  .lf-ring { animation: lf-ring 1.5s linear infinite; }
  .lf-drip { animation: lf-drip 1.4s ease-in infinite; }
}
@keyframes lf-flow { to { stroke-dashoffset: -18; } }
@keyframes lf-rain { from { transform: translate(2px, -14px); opacity: 0; } 25% { opacity: 0.9; } to { transform: translate(-2px, 22px); opacity: 0; } }
@keyframes lf-cloud { from { transform: translateX(-10px); } to { transform: translateX(10px); } }
@keyframes lf-ring { to { stroke-dashoffset: -20; } }
@keyframes lf-drip { from { transform: translateY(0); opacity: 1; } to { transform: translateY(16px); opacity: 0; } }
`;

const RAIN = Array.from({ length: 9 }, (_, i) => ({ x: 64 + i * 6, y: 32 + ((i * 13) % 20), delay: (i * 0.17) % 0.9 }));

/** Vietnam's land in steps from the mountains to the sea floor, then rain carving a limestone cave. */
export default function LandformSteps() {
  const { t } = useTranslation('learn');
  const [step, setStep] = useState<StepId>('mountains');
  const sel = STEPS.find((s) => s.id === step) ?? STEPS[0];
  const base = `visuals.landforms.steps.${step}`;

  return (
    <div className="flex flex-col gap-3">
      <style>{motionCss(STYLE)}</style>
      <section aria-labelledby="lf-title" className="flex flex-col gap-2">
        <h3 id="lf-title" className="font-display text-base font-extrabold">{t('visuals.landforms.title')}</h3>
        <p className="text-sm leading-snug">{t('visuals.landforms.lead')}</p>

        <svg viewBox="0 0 360 240" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.landforms.title')}: ${t(`${base}.name`)}`}>
          <defs>
            <linearGradient id="lf-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6cb8f0" />
              <stop offset="1" stopColor="#e6f6ff" />
            </linearGradient>
            <linearGradient id="lf-shade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.15" />
              <stop offset="1" stopColor="#000000" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="lf-deep" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0c4a6e" stopOpacity="0" />
              <stop offset="1" stopColor="#0c1f3a" stopOpacity="0.7" />
            </linearGradient>
            <clipPath id="lf-land">
              <path d={LAND} />
            </clipPath>
            <clipPath id="lf-east">
              <rect x="112" y="0" width="248" height="240" />
            </clipPath>
            <clipPath id="lf-west">
              <rect x="0" y="44" width="62" height="196" />
            </clipPath>
            <clipPath id="lf-karst">
              <rect x="62" y="0" width="50" height="240" />
            </clipPath>
            <linearGradient id="lf-lime" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f8fafc" stopOpacity="0.45" />
              <stop offset="0.55" stopColor="#f8fafc" stopOpacity="0.2" />
              <stop offset="1" stopColor="#f8fafc" stopOpacity="0" />
            </linearGradient>
            <SvgTextures />
          </defs>

          <rect width="360" height="240" fill="url(#lf-sky)" />
          <circle cx="320" cy="34" r="12" fill="#fde047" />
          <g fill="#ffffff" opacity="0.9" filter="url(#tx-fluffy)" className="lf-cloud">
            <ellipse cx="200" cy="40" rx="26" ry="8" />
            <ellipse cx="214" cy="34" rx="14" ry="8" />
          </g>
          {/* a rain cloud over the limestone, slowly dissolving it */}
          <g fill="#94a3b8" filter="url(#tx-fluffy)">
            <ellipse cx="86" cy="26" rx="28" ry="9" />
            <ellipse cx="74" cy="22" rx="14" ry="8" />
          </g>
          <g stroke="#dbeafe" strokeWidth="1.1" strokeLinecap="round">
            {RAIN.map((r, i) => (
              <line key={i} x1={r.x} y1={r.y} x2={r.x - 1.5} y2={r.y + 6} className="lf-rain" style={{ animationDelay: `${-r.delay}s` }} />
            ))}
          </g>

          {/* the sea floor (a shallow shelf, then the drop to the deep), seen through the water */}
          <path d={SHELF} fill="url(#tex-sand)" />
          <path d={SHELF} fill="#78350f" opacity="0.45" />
          <rect x="280" y={SEA} width="80" height={240 - SEA} fill="url(#tex-sea)" opacity="0.7" />
          <rect x="280" y={SEA} width="80" height={240 - SEA} fill="url(#lf-deep)" />

          {/* the land, banded by what covers each step */}
          <path d={LAND} fill="url(#tex-soil)" />
          <g clipPath="url(#lf-land)">
            <rect x="0" y="0" width="112" height="240" fill="url(#tex-rock)" />
            {/* pale limestone, fading into the darker rock below */}
            <rect x="62" y="0" width="50" height="240" fill="url(#lf-lime)" />
            {/* forest clinging to the mountain slopes, a thin green skin on the karst */}
            <g clipPath="url(#lf-west)">
              <path d={SURFACE} fill="none" stroke="url(#tex-grass)" strokeWidth="10" strokeLinejoin="round" />
            </g>
            <g clipPath="url(#lf-karst)">
              <path d={SURFACE} fill="none" stroke="url(#tex-grass)" strokeWidth="3" strokeLinejoin="round" opacity="0.8" />
            </g>
            <rect x="112" y="0" width="56" height="240" fill="url(#tex-soil)" />
            <rect x="112" y="0" width="56" height="240" fill="#b91c1c" opacity="0.35" />
            <rect x="112" y="94" width="56" height="6" fill="url(#tex-grass)" />
            <rect x="140" y="106" width="28" height="5" fill="url(#tex-grass)" />
            <rect x="168" y="0" width="42" height="240" fill="url(#tex-grass)" />
            <rect x="210" y="0" width="52" height="240" fill="url(#tex-grass)" />
            <rect x="210" y="0" width="52" height="240" fill="#bef264" opacity="0.25" />
            <rect x="262" y="0" width="34" height="240" fill="url(#tex-sand)" />
            {/* the underground: from the plateau east, each step's cover is only a skin over soil and rock
                (the mountains and karst are bare rock all the way down) */}
            <g clipPath="url(#lf-east)">
              <path d={LAND} transform="translate(0 20)" fill="url(#tex-soil)" />
              <path d={LAND} transform="translate(0 20)" fill="#3f2a1a" opacity="0.25" />
              <path d={LAND} transform="translate(0 48)" fill="url(#tex-rock)" />
            </g>
            <rect x="0" y="0" width="360" height="240" fill="url(#lf-shade)" />
            {/* rice paddies: thin strips of water on the delta */}
            <g fill="url(#tex-sea)" opacity="0.55">
              {[0, 1, 2, 3].map((i) => (
                <rect key={i} x={214 + i * 12} y={140 + i * 3.4} width="9" height="2.2" />
              ))}
            </g>
            {/* tea rows on the midland hills */}
            <g stroke="#14532d" strokeOpacity="0.4" strokeWidth="1.2" fill="none">
              <path d="M172 118 Q186 114 200 128" />
              <path d="M176 124 Q190 120 204 133" />
            </g>
            {/* a cave under the limestone towers, water dripping from its roof */}
            <path d="M64 132 Q68 124 78 125 Q86 120 96 124 Q106 122 110 130 Q104 136 94 134 Q84 138 74 136 Q66 137 64 132 Z" fill="#111827" opacity="0.85" />
            <g fill="#57534e">
              <path d="M78 125 l1.2 3 l1.2 -3 z" />
              <path d="M90 122.5 l1.2 3.5 l1.2 -3.5 z" />
              <path d="M101 124 l1 2.5 l1 -2.5 z" />
            </g>
            <g fill="#7dd3fc">
              <circle cx="79.2" cy="128.5" r="0.7" className="lf-drip" />
              <circle cx="91.2" cy="126.5" r="0.7" className="lf-drip" style={{ animationDelay: '0.7s' }} />
            </g>
          </g>

          {/* the river winding across the plateau and the delta to the sea */}
          <path d={RIVER} fill="none" stroke="#0e7490" strokeWidth="4" strokeLinecap="round" />
          <path d={RIVER} fill="none" stroke="url(#tex-sea)" strokeWidth="2.6" strokeLinecap="round" />
          <path d={RIVER} fill="none" stroke="#e0f2fe" strokeWidth="1" strokeDasharray="4 14" className="lf-flow" />

          {/* forest on the mountains and plateau, mangroves on the muddy shore */}
          {/* feet on the LAND line: pines on the mountain slopes */}
          <TreeSprite cell={68} x={8} y={49} size={13} />
          <TreeSprite cell={68} x={24} y={42} size={12} />
          <TreeSprite cell={68} x={44} y={44} size={12} />
          <TreeSprite cell={68} x={56} y={54} size={13} />
          <TreeSprite cell={33} x={128} y={98} size={14} />
          <TreeSprite cell={47} x={156} y={110} size={13} />
          <TreeSprite cell={49} x={176} y={117} size={11} />
          <TreeSprite cell={38} x={188} y={126} size={13} />
          <TreeSprite cell={44} x={201} y={132} size={11} />
          <TreeSprite cell={48} x={270} y={156} size={12} />
          <TreeSprite cell={47} x={282} y={158} size={11} />

          {/* the selected step */}
          <rect x={sel.x0 + 1} y="8" width={sel.x1 - sel.x0 - 2} height="226" rx="6" fill="#ffffff" opacity="0.12" pointerEvents="none" />
          <rect x={sel.x0 + 1} y="8" width={sel.x1 - sel.x0 - 2} height="226" rx="6" fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="6 4" className="lf-ring" pointerEvents="none" />
          {STEPS.map((s) => (
            // a tap target over each step (the buttons below are the keyboard way in)
            <rect key={s.id} x={s.x0} y="0" width={s.x1 - s.x0} height="240" fill="transparent" aria-hidden="true" onClick={() => setStep(s.id)} style={{ cursor: 'pointer' }} />
          ))}
        </svg>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('visuals.landforms.title')}>
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={step === s.id}
              onClick={() => setStep(s.id)}
              className={`min-h-[40px] rounded-full px-3 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${
                step === s.id ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'
              }`}
            >
              {i + 1}. {t(`visuals.landforms.steps.${s.id}.name`)}
            </button>
          ))}
        </div>
        <GameWell className="px-3 py-2">
          <p className="font-display text-base font-extrabold">{t(`${base}.name`)}</p>
          <p className="mt-1 text-sm leading-snug" aria-live="polite">{t(`${base}.text`)}</p>
          <p className="mt-1 text-sm leading-snug">
            <span className="font-black">{t('visuals.landforms.example')}: </span>
            {t(`${base}.example`)}
          </p>
        </GameWell>

        {/* three quarters hills and mountains, one quarter plains */}
        <div className="flex flex-col gap-1">
          <p className="text-xs font-black uppercase tracking-wide text-[#4a4f68]">{t('visuals.landforms.shareTitle')}</p>
          <div className="flex h-7 overflow-hidden rounded-lg ring-2 ring-[#2b2f45]/20" aria-hidden="true">
            <div className="flex w-3/4 items-center justify-center text-sm font-black text-white [text-shadow:0_1px_2px_#000]" style={{ backgroundImage: `url(${textureUrl('rock')})`, backgroundSize: '40px' }}>
              3/4
            </div>
            <div className="flex w-1/4 items-center justify-center text-sm font-black text-white [text-shadow:0_1px_2px_#000]" style={{ backgroundImage: `url(${textureUrl('grass')})`, backgroundSize: '30px' }}>
              1/4
            </div>
          </div>
          <ul className="flex flex-wrap gap-x-3 text-xs font-bold">
            <li className="flex items-center gap-1">
              <span className="h-3 w-3 rounded-sm" style={{ backgroundImage: `url(${textureUrl('rock')})`, backgroundSize: '20px' }} aria-hidden="true" />
              {t('visuals.landforms.hills')}
            </li>
            <li className="flex items-center gap-1">
              <span className="h-3 w-3 rounded-sm" style={{ backgroundImage: `url(${textureUrl('grass')})`, backgroundSize: '15px' }} aria-hidden="true" />
              {t('visuals.landforms.plains')}
            </li>
          </ul>
        </div>
        <p className="text-[11px] text-[#4a4f68]">{t('visuals.landforms.notToScale')}</p>
      </section>

      <CaveTime />
    </div>
  );
}

const CAVE_MS = 7000;

/** How far the cave wall sits from the centre at 16 points around it, so the outline is lumpy, not an oval. */
const CAVE_R = [1, 0.84, 0.95, 0.8, 0.9, 0.98, 0.86, 0.96, 0.82, 0.93, 1, 0.88, 0.97, 0.9, 0.78, 0.94];
/** Which wall points carry a formation, and how long and wide each one grows. */
const CAVE_DRIPS = [
  { i: 9, len: 7, w: 1.5 },
  { i: 11, len: 13, w: 2.2 },
  { i: 12, len: 6, w: 1.4 },
  { i: 15, len: 9, w: 1.7 },
  { i: 2, len: 7, w: 2.2 },
  { i: 6, len: 5, w: 1.8 },
];

function cavePoint(i: number, size: number): [number, number] {
  const a = (i / CAVE_R.length) * Math.PI * 2;
  const r = CAVE_R[i % CAVE_R.length];
  return [182 + Math.cos(a) * (8 + size * 104) * r, 104 + Math.sin(a) * (4 + size * 30) * r];
}

/** The point on the smoothed wall nearest wall point i (where the curve passes it). */
function caveWall(i: number, size: number): [number, number] {
  const n = CAVE_R.length;
  const [a, b, c] = [cavePoint((i + n - 1) % n, size), cavePoint(i, size), cavePoint((i + 1) % n, size)];
  return [0.125 * a[0] + 0.75 * b[0] + 0.125 * c[0], 0.125 * a[1] + 0.75 * b[1] + 0.125 * c[1]];
}

/** A smooth closed outline through the wall points (curves through the midpoints). */
function cavePath(size: number) {
  const pts = CAVE_R.map((_, i) => cavePoint(i, size));
  const mid = (a: [number, number], b: [number, number]) => `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`;
  let d = `M${mid(pts[pts.length - 1], pts[0])}`;
  pts.forEach((p, i) => {
    d += ` Q${p[0]} ${p[1]} ${mid(p, pts[(i + 1) % pts.length])}`;
  });
  return `${d} Z`;
}

/** Run time forward: rainwater seeps through limestone and dissolves a cave, stalactites and a river. */
function CaveTime() {
  const { t } = useTranslation('learn');
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const running = playing && time < 1;
  const last = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    last.current = null;
    const tick = (now: number) => {
      const dt = last.current === null ? 0 : now - last.current;
      last.current = now;
      setTime((v) => Math.min(1, v + dt / CAVE_MS));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  const play = () => {
    if (running) return setPlaying(false);
    if (time >= 1) setTime(0);
    setPlaying(true);
  };

  const cave = Math.max(0, (time - 0.15) / 0.85);
  const stal = Math.max(0, (time - 0.5) / 0.5);
  const river = time > 0.65;
  const sinkhole = time > 0.85;

  return (
    <section aria-labelledby="lf-cave" className="flex flex-col gap-2">
      <h3 id="lf-cave" className="font-display text-base font-extrabold">{t('visuals.landforms.rainTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.landforms.rainLead')}</p>
      <svg viewBox="0 0 360 160" className="w-full rounded-xl" role="img" aria-label={t('visuals.landforms.rainTitle')}>
        <defs>
          <linearGradient id="cv-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fb3cf" />
            <stop offset="1" stopColor="#e2eef6" />
          </linearGradient>
          <SvgTextures />
        </defs>
        <rect width="360" height="160" fill="url(#cv-sky)" />
        <g fill="#94a3b8" filter="url(#tx-fluffy)">
          <ellipse cx="150" cy="16" rx="60" ry="10" />
          <ellipse cx="220" cy="14" rx="40" ry="9" />
        </g>
        <g stroke="#dbeafe" strokeWidth="1.1" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={100 + i * 14} y1={28 + ((i * 7) % 10)} x2={98.5 + i * 14} y2={34 + ((i * 7) % 10)} className="lf-rain" style={{ animationDelay: `${-(i * 0.13) % 0.9}s` }} />
          ))}
        </g>
        {/* limestone block with soil and grass on top */}
        <rect x="0" y="48" width="360" height="112" fill="url(#tex-rock)" />
        <rect x="0" y="48" width="360" height="112" fill="#f8fafc" opacity="0.3" />
        <rect x="0" y="44" width="360" height="7" fill="url(#tex-grass)" />
        {/* water seeping down the cracks */}
        <g stroke="#38bdf8" strokeWidth="1.4" strokeOpacity={0.3 + time * 0.6} fill="none">
          <path d="M150 51 L156 72 L152 90" />
          <path d="M214 51 L208 74 L212 92" />
        </g>
        {/* a sinkhole opens at the surface */}
        {sinkhole && <ellipse cx="236" cy="49" rx="9" ry="3" fill="#1f2937" />}
        {/* the cave grows, with an uneven dissolved outline */}
        <path d={cavePath(cave)} fill="#292524" />
        <path d={cavePath(cave * 0.8)} fill="#1c1917" opacity="0.6" />
        {/* thin, uneven stalactites and stalagmites in the colour of the rock */}
        <g fill="#a8a29e" opacity={stal * 0.9}>
          {CAVE_DRIPS.map(({ i, len, w }) => {
            const [x, y] = caveWall(i, cave);
            const down = y < 104 ? 1 : -1;
            const l = (len * stal + 1) * down;
            return <path key={i} d={`M${x - w} ${y} Q${x - w * 0.3} ${y + l * 0.6} ${x} ${y + l} Q${x + w * 0.3} ${y + l * 0.6} ${x + w} ${y} z`} />;
          })}
          {/* after a very long time one pair joins into a column */}
          {stal > 0.85 && (() => {
            const [x1, y1] = caveWall(13, cave);
            const [x2, y2] = caveWall(3, cave);
            return <path d={`M${x1 - 3} ${y1} Q${(x1 + x2) / 2 - 1} ${(y1 + y2) / 2} ${x2 - 3.5} ${y2} L${x2 + 3.5} ${y2} Q${(x1 + x2) / 2 + 1} ${(y1 + y2) / 2} ${x1 + 3} ${y1} z`} opacity={(stal - 0.85) / 0.15} />;
          })()}
        </g>
        {/* an underground river along the cave floor */}
        {river && (
          <path
            d={`M${[6, 5, 4, 3, 2].map((i) => caveWall(i, cave)).map(([x, y]) => `${x} ${y - 3}`).join(' L')}`}
            fill="none"
            stroke="url(#tex-sea)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
      <div className="flex items-center gap-2">
        <label className="flex flex-1 flex-col gap-1 text-xs font-black text-[#4a4f68]">
          {t('visuals.landforms.time')}
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(time * 100)}
            onChange={(e) => {
              setPlaying(false);
              setTime(Number(e.target.value) / 100);
            }}
            className="w-full accent-[#0ea5e9]"
            aria-valuetext={time < 0.05 ? t('visuals.landforms.start') : time > 0.95 ? t('visuals.landforms.end') : `${Math.round(time * 100)}%`}
          />
          <span className="flex justify-between font-bold">
            <span>{t('visuals.landforms.start')}</span>
            <span>{t('visuals.landforms.end')}</span>
          </span>
        </label>
        <GameButton color={running ? 'grey' : 'green'} size="sm" onClick={play}>
          {running ? t('visuals.landforms.pause') : t('visuals.landforms.play')}
        </GameButton>
      </div>
    </section>
  );
}
