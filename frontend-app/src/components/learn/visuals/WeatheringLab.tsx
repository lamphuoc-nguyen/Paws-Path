import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .wl-snow { animation: wl-snow 2.6s linear infinite; }
  .wl-rain { animation: wl-rain 0.8s linear infinite; }
  .wl-sand { animation: wl-sand 0.9s linear infinite; }
  .wl-silt { animation: wl-silt 1.6s linear infinite; }
  .wl-cloud { animation: wl-cloud 9s ease-in-out infinite alternate; }
}
@keyframes wl-snow { from { transform: translateY(-20px); opacity: 0; } 20% { opacity: 1; } to { transform: translateY(90px); opacity: 0; } }
@keyframes wl-rain { from { transform: translateY(-16px); opacity: 0; } 25% { opacity: 1; } to { transform: translateY(60px); opacity: 0; } }
@keyframes wl-sand { from { transform: translateX(-40px); opacity: 0; } 20% { opacity: 1; } to { transform: translateX(120px); opacity: 0; } }
@keyframes wl-silt { to { stroke-dashoffset: -24; } }
@keyframes wl-cloud { from { transform: translateX(-10px); } to { transform: translateX(10px); } }
`;

/** Time from 0 to 1, run forward by a Play button over `ms`. */
function useTimeline(ms: number) {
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
      setTime((v) => Math.min(1, v + dt / ms));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, ms]);
  const play = () => {
    if (running) return setPlaying(false);
    if (time >= 1) setTime(0);
    setPlaying(true);
  };
  const scrub = (v: number) => {
    setPlaying(false);
    setTime(v);
  };
  return { time, running, play, scrub, reset: () => scrub(0) };
}

const AGENTS = ['frost', 'roots', 'rain', 'wind'] as const;
type Agent = (typeof AGENTS)[number];
const GROUND = 150;
/** A boulder resting on the ground. */
const ROCK = 'M118 150 Q112 116 132 96 Q150 72 182 70 Q214 70 232 92 Q250 112 244 150 Z';
const CRACK = 'M183 71 L179 92 L186 108 L178 128 L182 150';
/** The wind-carved rock's cap: uneven and layered, wider than its worn foot. */
const CAP = 'M114 107 Q114 92 124 84 Q132 72 150 68 Q160 60 176 63 Q190 58 204 64 Q224 66 234 80 Q248 92 245 107 Q232 112 220 108 Q204 113 188 109 Q170 114 154 109 Q138 113 126 109 Z';

/** Close-up of one boulder under ice, roots, rain or wind. */
function BreakRock() {
  const { t } = useTranslation('learn');
  const [agent, setAgent] = useState<Agent>('frost');
  const { time, running, play, scrub, reset } = useTimeline(7000);
  const split = agent === 'frost' ? time * 12 : agent === 'roots' ? time * 9 : 0;
  // freeze-thaw cycles: the sky darkens at night, and the water in the crack turns to ice
  const night = agent === 'frost' ? (1 - Math.cos(time * Math.PI * 8)) / 2 : 0;

  return (
    <section aria-labelledby="wl-break" className="flex flex-col gap-2">
      <h3 id="wl-break" className="font-display text-base font-extrabold">{t('visuals.weather.breakTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.weather.breakLead')}</p>
      <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="group">
        {AGENTS.map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={agent === a}
            onClick={() => {
              setAgent(a);
              reset();
            }}
            className={`min-h-[40px] rounded-lg px-1 text-xs font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${agent === a ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
          >
            {t(`visuals.weather.agents.${a}.name`)}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 360 180" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.weather.breakTitle')}: ${t(`visuals.weather.agents.${agent}.name`)}`}>
        <defs>
          <SvgTextures />
          <linearGradient id="wl-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={agent === 'wind' ? '#f2c38a' : '#8cc8f0'} />
            <stop offset="1" stopColor={agent === 'wind' ? '#fbe7c6' : '#eaf6ff'} />
          </linearGradient>
          <clipPath id="wl-left">
            <rect x="0" y="0" width="181" height="180" />
          </clipPath>
          <clipPath id="wl-right">
            <rect x="181" y="0" width="180" height="180" />
          </clipPath>
        </defs>
        <rect width="360" height="180" fill="url(#wl-sky)" />
        <rect width="360" height="180" fill="#0f172a" opacity={night * 0.55} />
        {agent === 'frost' && night > 0.5 && <circle cx="320" cy="26" r="9" fill="#f1f5f9" />}
        {agent !== 'wind' && (
          <g fill="#ffffff" opacity="0.9" filter="url(#tx-fluffy)" className="wl-cloud">
            <ellipse cx="100" cy="22" rx="46" ry="10" />
            <ellipse cx="250" cy="18" rx="40" ry="9" />
          </g>
        )}
        {/* the ground */}
        <rect x="0" y={GROUND} width="360" height="30" fill={agent === 'wind' ? 'url(#tex-sand)' : 'url(#tex-soil)'} />
        {agent !== 'wind' && <rect x="0" y={GROUND - 3} width="360" height="5" fill="url(#tex-grass)" />}

        {agent === 'wind' ? (
          <g>
            {/* the wind blasts sand low across the ground, so the rock's foot wears away first */}
            <path d={`M${180 - (60 - time * 44)} ${GROUND} Q${180 - (54 - time * 40)} ${GROUND - 30} ${180 - (40 - time * 26)} ${GROUND - 46} L${180 + (40 - time * 26)} ${GROUND - 46} Q${180 + (54 - time * 40)} ${GROUND - 30} ${180 + (60 - time * 44)} ${GROUND} Z`} fill="url(#tex-sandstone)" />
            {/* a lumpy, layered cap of harder rock */}
            <path d={CAP} fill="url(#tex-sandstone)" />
            <path d={CAP} fill="none" stroke="#7c2d12" strokeOpacity="0.45" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M126 92 Q170 86 232 94 M122 100 Q176 96 240 102" fill="none" stroke="#7c2d12" strokeOpacity="0.25" />
            <path d={`M240 ${GROUND} Q${262 + time * 30} ${GROUND - 6 - time * 12} ${290 + time * 50} ${GROUND} Z`} fill="url(#tex-sand)" />
            <g stroke="#d6a35c" strokeWidth="1.6" strokeLinecap="round">
              {Array.from({ length: 14 }, (_, i) => (
                <line key={i} x1={20 + ((i * 37) % 120)} y1={GROUND - 4 - ((i * 7) % 26)} x2={30 + ((i * 37) % 120)} y2={GROUND - 4 - ((i * 7) % 26)} className="wl-sand" style={{ animationDelay: `${-(i * 0.13) % 0.9}s` }} />
              ))}
            </g>
          </g>
        ) : (
          <g>
            {/* the boulder, in two halves that can be pushed apart */}
            {[
              { clip: 'url(#wl-left)', dx: -split / 2, rot: -split * 0.5 },
              { clip: 'url(#wl-right)', dx: split / 2, rot: split * 0.5 },
            ].map((h, i) => (
              <g key={i} transform={`translate(${h.dx} 0) rotate(${h.rot} ${180 + h.dx} ${GROUND})`}>
                <g clipPath={h.clip}>
                  <g transform={agent === 'rain' ? `translate(180 ${GROUND}) scale(${1 - time * 0.1}) translate(-180 ${-GROUND})` : undefined}>
                    <path d={ROCK} fill="url(#tex-rock)" />
                    <path d={ROCK} fill="#9a3412" opacity={agent === 'rain' ? time * 0.35 : 0} />
                    <path d={ROCK} fill="none" stroke="#44403c" strokeOpacity="0.5" strokeWidth="1.5" />
                    {/* pits dissolved by rain */}
                    {agent === 'rain' &&
                      [[150, 100], [205, 90], [170, 124], [222, 128], [140, 132], [196, 112], [158, 84]]
                        .slice(0, Math.round(time * 7))
                        .map(([x, y]) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="4" ry="2.5" fill="#44403c" opacity="0.6" />)}
                  </g>
                </g>
              </g>
            ))}
            {/* the crack: water by day, ice at night */}
            {agent !== 'rain' && (
              <path d={CRACK} fill="none" stroke={agent === 'frost' ? (night > 0.5 ? '#e0f2fe' : '#38bdf8') : '#44403c'} strokeWidth={1.5 + split * 0.6} strokeLinejoin="round" />
            )}
            {/* roots prying the rock open */}
            {agent === 'roots' && (
              <g>
                <path d={CRACK} fill="none" stroke="#78350f" strokeWidth={1 + time * 4} strokeLinecap="round" opacity={Math.min(1, time * 3)} />
                <TreeSprite cell={49} x={183} y={72} size={10 + time * 40} />
              </g>
            )}
            {agent === 'frost' && night > 0.5 && (
              <g fill="#ffffff">
                {Array.from({ length: 10 }, (_, i) => (
                  <circle key={i} cx={30 + i * 32} cy={40 + ((i * 13) % 20)} r="1.6" className="wl-snow" style={{ animationDelay: `${-(i * 0.27) % 2.6}s` }} />
                ))}
              </g>
            )}
            {agent === 'rain' && (
              <g stroke="#3b82f6" strokeWidth="1.3" strokeLinecap="round">
                {Array.from({ length: 16 }, (_, i) => (
                  <line key={i} x1={40 + i * 18} y1={36} x2={38.5 + i * 18} y2={44} className="wl-rain" style={{ animationDelay: `${-(i * 0.11) % 0.8}s` }} />
                ))}
              </g>
            )}
          </g>
        )}
      </svg>
      <div className="flex items-center gap-2">
        <label className="flex flex-1 flex-col gap-1 text-xs font-black text-[#4a4f68]">
          {t('visuals.weather.time')}
          <input type="range" min={0} max={100} value={Math.round(time * 100)} onChange={(e) => scrub(Number(e.target.value) / 100)} className="w-full accent-[#a16207]" aria-valuetext={`${Math.round(time * 100)}%`} />
          <span className="flex justify-between font-bold">
            <span>{t('visuals.weather.start')}</span>
            <span>{t('visuals.weather.end')}</span>
          </span>
        </label>
        <GameButton color={running ? 'grey' : 'green'} size="sm" onClick={play}>
          {running ? t('visuals.weather.pause') : t('visuals.weather.play')}
        </GameButton>
      </div>
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <p className="font-display text-base font-extrabold" aria-live="polite">
          {t(`visuals.weather.agents.${agent}.name`)} · <span className="text-sm">{t(`visuals.weather.agents.${agent}.kind`)}</span>
        </p>
        <p className="text-sm leading-snug">{t(`visuals.weather.agents.${agent}.text`)}</p>
      </GameWell>
    </section>
  );
}

/** A mountain wearing down while its river carries the pieces to the sea; inside forces can lift it again. */
function MountainToSea() {
  const { t } = useTranslation('learn');
  const [uplift, setUplift] = useState(false);
  const { time, running, play, scrub } = useTimeline(9000);
  const h = 104 - time * 58 + (uplift ? time * 54 : 0);
  const top = 150 - h;
  const mountain = `M0 150 L0 ${150 - h * 0.35} C40 ${150 - h * 0.6} 70 ${top} 100 ${top} C126 ${top} 150 ${150 - h * 0.55} 190 ${150 - h * 0.12} L230 150 Z`;
  const delta = 18 + time * 46;

  return (
    <section aria-labelledby="wl-land" className="flex flex-col gap-2">
      <h3 id="wl-land" className="font-display text-base font-extrabold">{t('visuals.weather.landTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.weather.landLead')}</p>
      <svg viewBox="0 0 360 180" className="w-full rounded-xl" role="img" aria-label={t('visuals.weather.landTitle')}>
        <defs>
          <SvgTextures />
          <linearGradient id="wl-sky2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8cc8f0" />
            <stop offset="1" stopColor="#eaf6ff" />
          </linearGradient>
        </defs>
        <rect width="360" height="180" fill="url(#wl-sky2)" />
        <g fill="#f8fafc" filter="url(#tx-fluffy)" className="wl-cloud">
          <ellipse cx="96" cy={Math.max(16, top - 20)} rx="40" ry="10" />
        </g>
        <g stroke="#3b82f6" strokeWidth="1.2" strokeLinecap="round">
          {Array.from({ length: 6 }, (_, i) => (
            <line key={i} x1={74 + i * 9} y1={Math.max(26, top - 10)} x2={72.5 + i * 9} y2={Math.max(32, top - 4)} className="wl-rain" style={{ animationDelay: `${-(i * 0.15) % 0.8}s` }} />
          ))}
        </g>
        {/* the sea, and new land built by the river at its mouth */}
        <rect x="280" y="146" width="80" height="34" fill="url(#tex-sea)" />
        <path d={`M266 150 Q${280 + delta * 0.6} 146 ${280 + delta} 152 L${280 + delta} 156 Q${280 + delta * 0.5} 158 266 158 Z`} fill="url(#tex-sand)" />
        {/* the land */}
        <rect x="0" y="150" width="290" height="30" fill="url(#tex-soil)" />
        <path d={mountain} fill="url(#tex-rock)" />
        <path d={mountain} fill="none" stroke="#44403c" strokeOpacity="0.35" strokeWidth="1.2" />
        {h > 70 && <path d={`M86 ${top + 8} Q100 ${top - 2} 114 ${top + 8} L108 ${top + 12} L100 ${top + 6} L92 ${top + 12} Z`} fill="#f8fafc" />}
        <rect x="186" y="145" width="96" height="6" fill="url(#tex-grass)" />
        {/* the river carrying silt from the mountain to the sea */}
        <path d={`M112 ${top + 18} Q150 ${150 - h * 0.3} 196 148 L284 150`} fill="none" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
        <path d={`M112 ${top + 18} Q150 ${150 - h * 0.3} 196 148 L284 150`} fill="none" stroke="#a16207" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" className="wl-silt" />
        <TreeSprite cell={37} x={212} y={148} size={18} />
        <TreeSprite cell={44} x={244} y={148} size={14} />
        {uplift && (
          <g fill="#dc2626">
            {[40, 100, 160].map((x) => (
              <path key={x} d={`M${x} 176 l-5 7 h10 z`} transform={`rotate(180 ${x} 179)`} />
            ))}
          </g>
        )}
        {/* the three steps */}
        <g fontSize="8" fontWeight="900" paintOrder="stroke" stroke="#ffffff" strokeWidth="2.5" strokeLinejoin="round">
          <text x="18" y={Math.max(14, top - 4)} fill="#7c2d12">① {t('visuals.weather.steps.weathering')}</text>
          <text x="150" y="128" fill="#1d4ed8">② {t('visuals.weather.steps.erosion')}</text>
          <text x="352" y="138" fill="#a16207" textAnchor="end">③ {t('visuals.weather.steps.deposition')}</text>
        </g>
        <text x="6" y="176" fontSize="7" fontWeight="700" fill="#ffffff" paintOrder="stroke" stroke="#1f2937" strokeWidth="2">{t('visuals.weather.notToScale')}</text>
      </svg>
      <label className="flex items-center gap-2 text-sm font-bold">
        <input type="checkbox" checked={uplift} onChange={(e) => setUplift(e.target.checked)} className="h-5 w-5 accent-[#dc2626]" />
        {t('visuals.weather.uplift')}
      </label>
      <div className="flex items-center gap-2">
        <label className="flex flex-1 flex-col gap-1 text-xs font-black text-[#4a4f68]">
          {t('visuals.weather.time')}
          <input type="range" min={0} max={100} value={Math.round(time * 100)} onChange={(e) => scrub(Number(e.target.value) / 100)} className="w-full accent-[#a16207]" aria-valuetext={`${Math.round(time * 100)}%`} />
        </label>
        <GameButton color={running ? 'grey' : 'green'} size="sm" onClick={play}>
          {running ? t('visuals.weather.pause') : t('visuals.weather.play')}
        </GameButton>
      </div>
      <GameWell className="flex items-center gap-2 px-3 py-2">
        <span className="text-xs font-black text-[#4a4f68]">{t('visuals.weather.height')}</span>
        <span className="h-3 flex-1 overflow-hidden rounded-full bg-[#e2e8f0]">
          <span className="block h-full rounded-full bg-[#78716c]" style={{ width: `${(h / 160) * 100}%` }} />
        </span>
      </GameWell>
    </section>
  );
}

/** Weathering and erosion: how ice, roots, rain and wind break rock, and how the land is worn down to the sea. */
export default function WeatheringLab() {
  return (
    <div className="flex flex-col gap-4">
      <style>{motionCss(STYLE)}</style>
      <BreakRock />
      <MountainToSea />
    </div>
  );
}
