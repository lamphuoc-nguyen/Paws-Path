import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures from './SvgTextures';
import { motionCss } from './motion';

const STAGES = ['alive', 'sinks', 'buried', 'rock', 'found'] as const;
const FORM_MS = 12000;

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .fd-swim { animation: fd-swim 2.6s ease-in-out infinite alternate; }
  .fd-bubble { animation: fd-bubble 3s linear infinite; }
  .fd-pop { animation: fd-pop 0.5s cubic-bezier(0.2, 1.4, 0.4, 1) both; transform-box: fill-box; transform-origin: center; }
  .fd-shine { animation: fd-shine 1.6s ease-in-out infinite alternate; }
  .fd-dust { animation: fd-dust 1.2s ease-out infinite; }
}
@keyframes fd-swim { from { transform: translate(-8px, -3px); } to { transform: translate(8px, 3px); } }
@keyframes fd-bubble { from { transform: translateY(0); opacity: 0.9; } to { transform: translateY(-50px); opacity: 0; } }
@keyframes fd-pop { from { transform: scale(0); } to { transform: scale(1); } }
@keyframes fd-shine { from { opacity: 0.2; } to { opacity: 0.9; } }
@keyframes fd-dust { from { transform: translate(0, 0); opacity: 0.8; } to { transform: translate(6px, -10px); opacity: 0; } }
`;

/** An ammonite shell: a coiled spiral with ribs. */
function Ammonite({ x, y, r, stone }: { x: number; y: number; r: number; stone: number }) {
  const shell = stone > 0.5 ? '#a8a29e' : '#f5d0a9';
  const line = stone > 0.5 ? '#57534e' : '#9a3412';
  const spiral = Array.from({ length: 40 }, (_, i) => {
    const a = i * 0.45;
    const rr = (r * (i + 2)) / 42;
    return `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ');
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={shell} stroke={line} strokeWidth="1.4" />
      <path d={spiral} fill="none" stroke={line} strokeWidth="1.2" />
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i * Math.PI) / 5;
        return <line key={i} x1={x + Math.cos(a) * r * 0.55} y1={y + Math.sin(a) * r * 0.55} x2={x + Math.cos(a) * r} y2={y + Math.sin(a) * r} stroke={line} strokeOpacity="0.6" />;
      })}
      {stone < 0.5 && <path d={`M${x + r} ${y - 2} q8 -4 12 2 q-6 2 -12 4`} fill="#fca5a5" stroke={line} strokeWidth="0.8" />}
    </g>
  );
}

/** Follow one ammonite from the sea to a fossil found millions of years later. */
function Formation() {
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
      setTime((v) => Math.min(1, v + dt / FORM_MS));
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

  const stage = STAGES[Math.min(4, Math.floor(time * 5))];
  const k = (from: number, to: number) => Math.max(0, Math.min(1, (time - from) / (to - from)));
  const sink = k(0.2, 0.38);
  const bury = k(0.4, 0.58);
  const harden = k(0.6, 0.78);
  const lift = k(0.8, 0.92);
  const dig = k(0.88, 1);
  const seaFloor = 150;
  const ax = 150 + sink * 30;
  const ay = 70 + sink * (seaFloor - 8 - 70);
  // layers of mud pile up over the shell, then (once the sea is gone) wear away from the top
  const layerTop = seaFloor - bury * 70 + dig * 70;
  const sea = 1 - lift;

  return (
    <section aria-labelledby="fd-form" className="flex flex-col gap-2">
      <h3 id="fd-form" className="font-display text-base font-extrabold">{t('visuals.fossil.formTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.fossil.formLead')}</p>
      <svg viewBox="0 0 360 200" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.fossil.formTitle')}: ${t(`visuals.fossil.stages.${stage}`)}`}>
        <defs>
          <SvgTextures />
          <linearGradient id="fd-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7cc4f5" />
            <stop offset="1" stopColor="#eef8ff" />
          </linearGradient>
        </defs>
        <rect width="360" height="200" fill="url(#fd-sky)" />
        {/* the sea, draining away as the land rises */}
        <g opacity={sea}>
          <rect x="0" y="34" width="360" height={seaFloor - 34} fill="url(#tex-sea)" />
          <rect x="0" y="34" width="360" height={seaFloor - 34} fill="#0e7490" opacity="0.3" />
          {sea > 0.5 && (
            <g fill="#e0f2fe">
              {[80, 210, 290].map((x, i) => (
                <circle key={x} cx={x} cy={130} r="2" className="fd-bubble" style={{ animationDelay: `${-i}s` }} />
              ))}
            </g>
          )}
        </g>
        {lift > 0 && <rect x="0" y={layerTop - 6} width="360" height="8" fill="url(#tex-grass)" opacity={lift} />}
        {/* old rock below the sea floor */}
        <rect x="0" y={seaFloor} width="360" height={200 - seaFloor} fill="url(#tex-rock)" />
        {/* new layers of mud and sand, turning to rock */}
        {bury > 0 && (
          <g>
            <rect x="0" y={layerTop} width="360" height={seaFloor - layerTop} fill="url(#tex-sand)" opacity={1 - harden * 0.6} />
            <rect x="0" y={layerTop} width="360" height={seaFloor - layerTop} fill="url(#tex-sandstone)" opacity={harden} />
            <g stroke="#78350f" strokeOpacity="0.35">
              {[0.25, 0.5, 0.75].map((f) => (
                <line key={f} x1="0" x2="360" y1={seaFloor - f * 70} y2={seaFloor - f * 70} opacity={layerTop < seaFloor - f * 70 ? 1 : 0} />
              ))}
            </g>
          </g>
        )}
        {/* the shell, shown cut-away inside the layers */}
        {time < 0.2 ? (
          <g className="fd-swim">
            <Ammonite x={ax} y={ay} r={14} stone={0} />
          </g>
        ) : (
          <Ammonite x={ax} y={ay} r={14} stone={harden} />
        )}
        {/* once uncovered, the fossil peeks through the rock */}
        {dig > 0.85 && (
          <g>
            <circle cx={ax} cy={ay} r="18" fill="none" stroke="#facc15" strokeWidth="2" className="fd-shine" />
            <g fill="#d6d3d1">
              {[0, 1, 2].map((i) => (
                <circle key={i} cx={ax + 18 + i * 4} cy={ay - 8} r="1.5" className="fd-dust" style={{ animationDelay: `${i * 0.3}s` }} />
              ))}
            </g>
          </g>
        )}
        {/* a time ruler */}
        <g fontSize="7.5" fontWeight="900">
          {STAGES.map((s, i) => (
            <circle key={s} cx={30 + i * 75} cy="18" r="5" fill={STAGES.indexOf(stage) >= i ? '#facc15' : '#ffffff'} stroke="#1f2937" />
          ))}
          <line x1="30" x2="330" y1="18" y2="18" stroke="#1f2937" strokeOpacity="0.4" />
        </g>
      </svg>
      <div className="flex items-center gap-2">
        <label className="flex flex-1 flex-col gap-1 text-xs font-black text-[#4a4f68]">
          {t('visuals.fossil.time')}
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(time * 100)}
            onChange={(e) => {
              setPlaying(false);
              setTime(Number(e.target.value) / 100);
            }}
            className="w-full accent-[#a16207]"
            aria-valuetext={t(`visuals.fossil.stages.${stage}`)}
          />
        </label>
        <GameButton color={running ? 'grey' : 'green'} size="sm" onClick={play}>
          {running ? t('visuals.fossil.pause') : t('visuals.fossil.play')}
        </GameButton>
      </div>
      <GameWell className="px-3 py-2">
        <p className="text-sm font-bold leading-snug" aria-live="polite">
          {STAGES.indexOf(stage) + 1}. {t(`visuals.fossil.stages.${stage}`)}
        </p>
      </GameWell>
    </section>
  );
}

const LAYERS = [
  { id: 'top', y0: 22, y1: 64, tex: 'soil' },
  { id: 'dino', y0: 64, y1: 108, tex: 'sandstone' },
  { id: 'fern', y0: 108, y1: 152, tex: 'concrete' },
  { id: 'trilobite', y0: 152, y1: 198, tex: 'rock' },
] as const;
type LayerId = (typeof LAYERS)[number]['id'];

/** The fossil drawn in each layer. */
function Find({ id, x, y }: { id: LayerId; x: number; y: number }) {
  switch (id) {
    case 'top':
      return (
        <g>
          <path d={`M${x - 14} ${y + 8} Q${x - 16} ${y - 10} ${x - 6} ${y - 10} L${x + 8} ${y - 10} Q${x + 16} ${y - 10} ${x + 14} ${y + 8} Z`} fill="#e7e5e4" stroke="#57534e" strokeWidth="1.2" />
          {[-8, -3, 2, 7].map((dx) => (
            <path key={dx} d={`M${x + dx} ${y - 9} Q${x + dx + 2} ${y} ${x + dx} ${y + 7}`} fill="none" stroke="#78716c" />
          ))}
        </g>
      );
    case 'dino':
      return (
        <g fill="#7c2d12" opacity="0.75">
          <ellipse cx={x} cy={y + 4} rx="6" ry="5" />
          <path d={`M${x - 3} ${y} L${x - 11} ${y - 12} L${x - 6} ${y - 1} Z M${x} ${y - 1} L${x} ${y - 15} L${x + 3} ${y - 1} Z M${x + 3} ${y} L${x + 11} ${y - 12} L${x + 6} ${y - 1} Z`} />
        </g>
      );
    case 'fern':
      return (
        <g stroke="#1c1917" strokeWidth="1.2" fill="none" opacity="0.8">
          <path d={`M${x - 18} ${y + 10} Q${x} ${y} ${x + 18} ${y - 10}`} />
          {Array.from({ length: 8 }, (_, i) => {
            const px = x - 16 + i * 4.5;
            const py = y + 9 - i * 2.4;
            return <path key={i} d={`M${px} ${py} l-3 -7 M${px} ${py} l4 6`} />;
          })}
        </g>
      );
    case 'trilobite':
      return (
        <g>
          <ellipse cx={x} cy={y} rx="11" ry="15" fill="#d6d3d1" stroke="#44403c" strokeWidth="1.2" />
          <path d={`M${x - 11} ${y - 6} Q${x} ${y - 16} ${x + 11} ${y - 6}`} fill="#a8a29e" stroke="#44403c" />
          {[-2, 2, 6, 10].map((dy) => (
            <line key={dy} x1={x - 10} x2={x + 10} y1={y + dy} y2={y + dy} stroke="#57534e" />
          ))}
          <line x1={x} x2={x} y1={y - 8} y2={y + 14} stroke="#57534e" />
        </g>
      );
  }
}

/** Tap the layers of a cliff to dig them; deeper layers hold older fossils. */
function Dig() {
  const { t } = useTranslation('learn');
  const [dug, setDug] = useState<LayerId[]>([]);
  const [pick, setPick] = useState<LayerId | null>(null);
  const dig = (id: LayerId) => {
    setPick(id);
    setDug((d) => (d.includes(id) ? d : [...d, id]));
  };

  return (
    <section aria-labelledby="fd-dig" className="flex flex-col gap-2">
      <h3 id="fd-dig" className="font-display text-base font-extrabold">{t('visuals.fossil.digTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.fossil.digLead')}</p>
      <svg viewBox="0 0 360 200" className="w-full rounded-xl" role="img" aria-label={t('visuals.fossil.digTitle')}>
        <defs>
          <SvgTextures />
        </defs>
        <rect width="360" height="22" fill="#bae6fd" />
        <rect y="18" width="360" height="6" fill="url(#tex-grass)" />
        {LAYERS.map((l, i) => (
          <g key={l.id} onClick={() => dig(l.id)} style={{ cursor: 'pointer' }}>
            <rect x="0" y={l.y0} width="360" height={l.y1 - l.y0} fill={`url(#tex-${l.tex})`} />
            <rect x="0" y={l.y0} width="360" height={l.y1 - l.y0} fill="#000000" opacity={i * 0.06} />
            <line x1="0" x2="360" y1={l.y1} y2={l.y1} stroke="#1c1917" strokeOpacity="0.35" strokeWidth="1.5" />
            {/* a dug pit with the fossil inside */}
            {dug.includes(l.id) ? (
              <g>
                <ellipse cx="190" cy={(l.y0 + l.y1) / 2} rx="40" ry={(l.y1 - l.y0) / 2 - 4} fill="#292524" opacity="0.35" />
                <g className="fd-pop">
                  <Find id={l.id} x={190} y={(l.y0 + l.y1) / 2} />
                </g>
              </g>
            ) : (
              <text x="190" y={(l.y0 + l.y1) / 2 + 4} fontSize="9" fontWeight="900" textAnchor="middle" fill="#ffffff" paintOrder="stroke" stroke="#1c1917" strokeWidth="2.5">
                {t('visuals.fossil.dig')}
              </text>
            )}
            {pick === l.id && <rect x="2" y={l.y0 + 2} width="356" height={l.y1 - l.y0 - 4} fill="none" stroke="#facc15" strokeWidth="2.5" strokeDasharray="6 4" />}
          </g>
        ))}
        {/* younger at the top, older at the bottom */}
        <g fontSize="8" fontWeight="900" fill="#ffffff" paintOrder="stroke" stroke="#1c1917" strokeWidth="2.5">
          <path d="M22 40 L22 186" stroke="#facc15" strokeWidth="3" markerEnd="url(#fd-arrow)" />
          <text x="30" y="40">{t('visuals.fossil.younger')}</text>
          <text x="30" y="190">{t('visuals.fossil.older')}</text>
        </g>
        <defs>
          <marker id="fd-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="#facc15" />
          </marker>
        </defs>
      </svg>
      <div className="grid grid-cols-4 gap-1" role="group" aria-label={t('visuals.fossil.digTitle')}>
        {LAYERS.map((l) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={pick === l.id}
            onClick={() => dig(l.id)}
            className={`min-h-[40px] rounded-lg px-1 text-[11px] font-extrabold leading-tight ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${pick === l.id ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'}`}
          >
            {dug.includes(l.id) ? t(`visuals.fossil.layers.${l.id}.name`) : t('visuals.fossil.dig')}
          </button>
        ))}
      </div>
      {pick && (
        <GameWell className="flex flex-col gap-1 px-3 py-2">
          <p className="font-display text-base font-extrabold" aria-live="polite">{t(`visuals.fossil.layers.${pick}.name`)}</p>
          <p className="text-sm font-black">
            {t('visuals.fossil.age')}: {t(`visuals.fossil.layers.${pick}.age`)}
          </p>
          <p className="text-sm leading-snug">{t(`visuals.fossil.layers.${pick}.clue`)}</p>
        </GameWell>
      )}
    </section>
  );
}

/** Fossils: how one forms, and digging through layers that get older with depth. */
export default function FossilDig() {
  return (
    <div className="flex flex-col gap-4">
      <style>{motionCss(STYLE)}</style>
      <Formation />
      <Dig />
    </div>
  );
}
