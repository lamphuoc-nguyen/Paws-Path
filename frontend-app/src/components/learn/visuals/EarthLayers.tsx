import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures from './SvgTextures';
import { motionCss } from './motion';

/**
 * Outer radius of each layer on a 100-unit Earth. The mantle and cores are to scale (core-mantle
 * boundary at ~2,900 km depth, inner core ~1,220 km radius, of 6,371 km); the crust is drawn about
 * ten times too thick so it can be seen at all. `fill` is the swatch colour, `tex` what the drawing uses.
 */
const LAYERS = [
  { id: 'crust', r: 100, fill: '#8b5a2b', tex: 'url(#tex-crust)' },
  { id: 'mantle', r: 94, fill: '#d9542b', tex: 'url(#tex-mantle)' },
  { id: 'outer', r: 54.5, fill: '#f59e0b', tex: 'url(#tex-lava)' },
  { id: 'inner', r: 19.2, fill: '#fde68a', tex: 'url(#el-core)' },
] as const;

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .el-convect { animation: el-spin 30s linear infinite; transform-box: view-box; transform-origin: 110px 110px; }
  .el-glow { animation: el-glow 1.8s ease-in-out infinite alternate; }
  .el-bob { animation: el-bob 1.2s ease-in-out infinite alternate; }
}
@keyframes el-spin { to { transform: rotate(360deg); } }
@keyframes el-glow { from { opacity: 0.45; } to { opacity: 0.95; } }
@keyframes el-bob { from { translate: 0 -2px; } to { translate: 0 2px; } }
`;

/** "Peel away Earth's layers": dig from the surface to the centre and read about each layer. */
export default function EarthLayers() {
  const { t } = useTranslation('learn');
  const [depth, setDepth] = useState(0);
  const [litho, setLitho] = useState(false);
  const layer = LAYERS[depth];
  const name = (id: string) => t(`visuals.layers.items.${id}.name`);
  const row = (key: 'depth' | 'temp' | 'state' | 'madeOf') => (
    <div className="flex flex-col">
      <dt className="text-[11px] font-black uppercase tracking-wide text-[#4a4f68]">{t(`visuals.layers.${key}`)}</dt>
      <dd className="text-sm font-bold leading-snug">{t(`visuals.layers.items.${layer.id}.${key}`)}</dd>
    </div>
  );

  return (
    <div className="flex flex-col gap-2">
      <style>{motionCss(STYLE)}</style>
      <h3 className="font-display text-base font-extrabold">{t('visuals.layers.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.layers.lead')}</p>
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        <svg viewBox="0 0 220 220" className="w-full max-w-[240px] shrink-0" role="img" aria-label={t('visuals.layers.title')}>
          <defs>
            <SvgTextures />
            <radialGradient id="el-core" cx="0.4" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#fffbeb" />
              <stop offset="0.5" stopColor="#fde047" />
              <stop offset="1" stopColor="#f59e0b" />
            </radialGradient>
            {/* sphere shading: lit from the top left */}
            <radialGradient id="el-shade" cx="0.35" cy="0.3" r="0.75">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
              <stop offset="0.6" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="1" stopColor="#000000" stopOpacity="0.35" />
            </radialGradient>
            <filter id="el-blur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          {LAYERS.map((l, i) => {
            const peeled = i < depth;
            return (
              <circle
                key={l.id}
                cx="110"
                cy="110"
                r={l.r}
                fill={l.tex}
                fillOpacity={peeled ? 0.15 : 1}
                stroke={i === depth ? '#ffffff' : '#2b2f45'}
                strokeWidth={i === depth ? 3 : 1.5}
                strokeDasharray={peeled ? '4 3' : undefined}
                className="cursor-pointer transition-[fill-opacity] duration-500"
                onClick={() => setDepth(i)}
              />
            );
          })}
          {/* slow convection currents in the mantle, a hot glow around the core, and shading */}
          {depth <= 1 && (
            <circle cx="110" cy="110" r="74" fill="none" stroke="#fff7ed" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="10 9" pointerEvents="none" className="el-convect" />
          )}
          <circle cx="110" cy="110" r="30" fill="#fde047" opacity="0.7" filter="url(#el-blur)" pointerEvents="none" className="el-glow" />
          <circle cx="110" cy="110" r="100" fill="url(#el-shade)" pointerEvents="none" />
          {litho && (
            <g pointerEvents="none">
              <circle cx="110" cy="110" r="94" fill="none" stroke="#3b82f6" strokeOpacity="0.55" strokeWidth="12" />
              <circle cx="110" cy="110" r="84" fill="none" stroke="#ec4899" strokeOpacity="0.45" strokeWidth="8" strokeDasharray="3 2" />
            </g>
          )}
          {/* the digger: a pin at the top of the selected layer */}
          <g pointerEvents="none" className="transition-transform duration-500" style={{ transform: `translateY(${110 - layer.r + 6}px)` }}>
            <circle cx="110" cy="0" r="5" fill="#ffffff" stroke="#2b2f45" strokeWidth="2" className="el-bob" />
          </g>
        </svg>

        <GameWell className="w-full px-3 py-2">
          <p className="font-display text-lg font-extrabold">{name(layer.id)}</p>
          <dl className="mt-1 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {row('depth')}
            {row('temp')}
            {row('state')}
            {row('madeOf')}
          </dl>
          <p className="mt-2 text-sm leading-snug">{t(`visuals.layers.items.${layer.id}.note`)}</p>
        </GameWell>
      </div>

      <label className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
        <span>{t('visuals.layers.dig')}</span>
        <input
          type="range"
          min={0}
          max={LAYERS.length - 1}
          step={1}
          value={depth}
          aria-valuetext={name(layer.id)}
          onChange={(e) => setDepth(Number(e.target.value))}
          className="min-h-[44px] flex-1 accent-[#d9542b]"
        />
        <span className="min-w-[6rem]">{name(layer.id)}</span>
      </label>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('visuals.layers.dig')}>
        {LAYERS.map((l, i) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={i === depth}
            onClick={() => setDepth(i)}
            className={`flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${
              i === depth ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'
            }`}
          >
            <span aria-hidden="true" className="h-3 w-3 rounded-full ring-1 ring-black/30" style={{ background: l.fill }} />
            {name(l.id)}
          </button>
        ))}
      </div>

      <label className="flex min-h-[44px] items-center gap-2 text-sm font-bold">
        <input type="checkbox" checked={litho} onChange={(e) => setLitho(e.target.checked)} className="h-5 w-5 accent-[#3b82f6]" />
        {t('visuals.layers.showLitho')}
      </label>
      {litho && (
        <ul className="flex flex-col gap-1 text-xs leading-snug">
          <li className="flex items-start gap-2"><span aria-hidden="true" className="mt-0.5 h-3 w-5 shrink-0 rounded bg-[#3b82f6]/60" />{t('visuals.layers.litho')}</li>
          <li className="flex items-start gap-2"><span aria-hidden="true" className="mt-0.5 h-3 w-5 shrink-0 rounded bg-[#ec4899]/50" />{t('visuals.layers.astheno')}</li>
        </ul>
      )}
      <p className="text-[11px] italic text-[#4a4f68]">{t('visuals.layers.notToScale')}</p>
    </div>
  );
}
