import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

/**
 * A squeezed cross-section of Vietnam's sea zones under the 2012 Law of the Sea (after the textbook's
 * Hình 21.1). Each zone gets its own stretch of the drawing, so distances inside a zone are scaled
 * to that zone: 12 nautical miles of territorial sea get more room than 176 of the economic zone.
 */
const SURFACE = 100;
const BASELINE_X = 80;
const ZONES = [
  { id: 'internal', x0: 52, x1: BASELINE_X, nm0: 0, nm1: 0, colour: '#0ea5e9' },
  { id: 'territorial', x0: BASELINE_X, x1: 135, nm0: 0, nm1: 12, colour: '#2563eb' },
  { id: 'contiguous', x0: 135, x1: 180, nm0: 12, nm1: 24, colour: '#7c3aed' },
  { id: 'eez', x0: 180, x1: 320, nm0: 24, nm1: 200, colour: '#0d9488' },
] as const;
type ZoneId = (typeof ZONES)[number]['id'] | 'shelf';
const SHELF_EDGE = 334;
/** The sea floor, from the shore out across the continental shelf and down its edge. */
const SEABED = `M44 ${SURFACE} L60 112 L80 124 L200 136 L320 146 L${SHELF_EDGE} 150`;
const GROUND = `M0 76 L26 76 L38 90 ${SEABED.slice(1)} Q342 170 352 200 L0 200 Z`;

const USES = [
  { id: 'tourism', cx: 40, cy: 90, r: 11 },
  { id: 'port', cx: 22, cy: 60, r: 14 },
  { id: 'fishing', cx: 104, cy: 98, r: 12 },
  { id: 'oil', cx: 250, cy: 104, r: 26 },
  { id: 'salt', cx: 13, cy: 76, r: 10 },
] as const;
type UseId = (typeof USES)[number]['id'];

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .sz-bob { animation: sz-bob 2.2s ease-in-out infinite alternate; }
  .sz-wave { animation: sz-wave 2.4s linear infinite; }
  .sz-fish { animation: sz-fish 6s ease-in-out infinite alternate; }
  .sz-ring { animation: sz-ring 1.5s linear infinite; }
  .sz-flare { animation: sz-flare 0.35s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center bottom; }
  .sz-boat { transition: transform 0.35s ease-out; }
}
@keyframes sz-bob { from { transform: translateY(-1.5px) rotate(-2deg); } to { transform: translateY(1px) rotate(2deg); } }
@keyframes sz-wave { to { stroke-dashoffset: -24; } }
@keyframes sz-fish { from { transform: translateX(-14px); } to { transform: translateX(14px); } }
@keyframes sz-ring { to { stroke-dashoffset: -20; } }
@keyframes sz-flare { from { transform: scale(0.85, 0.8); } to { transform: scale(1.1, 1.15); } }
`;

/** Nautical miles from the baseline at a point on the drawing (negative inside the baseline). */
function nmAt(x: number) {
  if (x < BASELINE_X) return -1;
  const z = ZONES.find((zz) => x >= zz.x0 && x <= zz.x1) ?? ZONES[ZONES.length - 1];
  return z.nm0 + ((x - z.x0) / (z.x1 - z.x0)) * (z.nm1 - z.nm0);
}

function zoneAt(x: number): ZoneId {
  return (ZONES.find((z) => x < z.x1) ?? ZONES[ZONES.length - 1]).id;
}

/** Vietnam's sea zones: drag a boat out from the coast, or tap a zone; then find the sea's riches. */
export default function SeaZones() {
  const { t, i18n } = useTranslation('learn');
  const [boatX, setBoatX] = useState(110);
  const [shelf, setShelf] = useState(false);
  const [use, setUse] = useState<UseId | null>(null);
  const zone: ZoneId = shelf ? 'shelf' : zoneAt(boatX);
  const nm = nmAt(boatX);
  const fmt = (n: number) => n.toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 0 });
  const u = USES.find((x) => x.id === use);

  const pickZone = (id: ZoneId) => {
    if (id === 'shelf') return setShelf(true);
    const z = ZONES.find((zz) => zz.id === id)!;
    setShelf(false);
    setBoatX((z.x0 + z.x1) / 2);
  };

  return (
    <div className="flex flex-col gap-4">
      <style>{motionCss(STYLE)}</style>
      <section aria-labelledby="sz-title" className="flex flex-col gap-2">
        <h3 id="sz-title" className="font-display text-base font-extrabold">{t('visuals.sea.title')}</h3>
        <p className="text-sm leading-snug">{t('visuals.sea.lead')}</p>
        <svg viewBox="0 0 360 200" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.sea.title')}: ${t(`visuals.sea.zones.${zone}.name`)}`}>
          <defs>
            <SvgTextures />
            <linearGradient id="sz-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7cc4f5" />
              <stop offset="1" stopColor="#eef8ff" />
            </linearGradient>
            <linearGradient id="sz-deep" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0c4a6e" stopOpacity="0" />
              <stop offset="1" stopColor="#0c4a6e" stopOpacity="0.6" />
            </linearGradient>
          </defs>
          <rect width="360" height={SURFACE} fill="url(#sz-sky)" />
          {/* the sea, darker as it gets deeper */}
          <rect y={SURFACE} width="360" height={200 - SURFACE} fill="url(#tex-sea)" />
          <rect y={SURFACE} width="360" height={200 - SURFACE} fill="url(#sz-deep)" />
          {/* fish in the open sea */}
          <g fill="#0f172a" opacity="0.45">
            {[
              [150, 118],
              [214, 126],
              [282, 120],
            ].map(([x, y], i) => (
              <path key={x} d={`M${x} ${y} q5 -4 10 0 l4 -3 v6 l-4 -3 q-5 4 -10 0 z`} className="sz-fish" style={{ animationDelay: `${-i * 1.7}s` }} />
            ))}
          </g>
          {/* mainland and sea floor: sand on the shelf, rock beneath */}
          <path d={GROUND} fill="url(#tex-rock)" />
          <path d={SEABED} fill="none" stroke="url(#tex-sand)" strokeWidth="7" />
          <path d="M0 76 L26 76 L38 90 L44 100" fill="none" stroke="url(#tex-grass)" strokeWidth="5" />
          {shelf && <path d={`M${BASELINE_X} 124 L200 136 L320 146 L${SHELF_EDGE} 150`} fill="none" stroke="#facc15" strokeWidth="3.5" strokeDasharray="6 4" className="sz-ring" />}
          {/* an outer island, where the baseline is drawn */}
          <path d={`M66 124 Q70 96 78 90 Q86 88 90 96 Q94 110 96 128 Z`} fill="url(#tex-rock)" />
          <path d="M70 100 Q78 88 88 94" fill="none" stroke="url(#tex-grass)" strokeWidth="4" />
          <TreeSprite cell={37} x={80} y={92} size={12} />
          {/* the surface, with waves */}
          <line x1="44" x2="360" y1={SURFACE} y2={SURFACE} stroke="#e0f2fe" strokeWidth="1.5" strokeDasharray="8 4" className="sz-wave" />
          {/* zone bands and limits */}
          {ZONES.map((z) => (
            <rect key={z.id} x={z.x0} y="70" width={z.x1 - z.x0} height="8" fill={z.colour} opacity={zone === z.id ? 1 : 0.45} />
          ))}
          <g stroke="#1f2937" strokeOpacity="0.35" strokeDasharray="2 3">
            {[135, 180, 320].map((x) => (
              <line key={x} x1={x} x2={x} y1="70" y2="146" />
            ))}
          </g>
          <line x1={BASELINE_X} x2={BASELINE_X} y1="62" y2="124" stroke="#dc2626" strokeWidth="1.5" strokeDasharray="4 2" />
          <g fontSize="7" fontWeight="900" fill="#1f2937" textAnchor="middle" paintOrder="stroke" stroke="#ffffff" strokeWidth="2.2">
            {[
              [BASELINE_X, 0],
              [135, 12],
              [180, 24],
              [320, 200],
            ].map(([x, n]) => (
              <text key={x} x={x} y="66">{n}</text>
            ))}
            <text x="340" y="66" textAnchor="start">{t('visuals.sea.nmShort')}</text>
            <text x={BASELINE_X} y="56" fill="#b91c1c">{t('visuals.sea.labels.baseline')}</text>
            <text x="16" y="96" textAnchor="start">{t('visuals.sea.labels.land')}</text>
            <text x={SHELF_EDGE - 4} y="166" textAnchor="end" fill="#ffffff" stroke="#0c4a6e">{t('visuals.sea.labels.edge')}</text>
          </g>
          {/* uses of the sea: salt fields, a port crane, a beach, fish cages, an oil platform */}
          <g fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6">
            <rect x="4" y="73" width="8" height="3" />
            <rect x="14" y="73" width="8" height="3" />
          </g>
          <g stroke="#b45309" strokeWidth="1.6" fill="none">
            <path d="M18 76 L18 52 L34 52 M18 56 L24 52 M30 52 L30 60" />
          </g>
          <rect x="28" y="60" width="4" height="4" fill="#2563eb" />
          <g>
            <line x1="40" y1="92" x2="40" y2="82" stroke="#57534e" strokeWidth="1" />
            <path d="M34 83 Q40 77 46 83 Z" fill="#ef4444" />
          </g>
          <TreeSprite cell={49} x={32} y={84} size={12} />
          <g fill="none" stroke="#78350f" strokeWidth="1">
            {[98, 106].map((x) => (
              <rect key={x} x={x} y={SURFACE - 2} width="6" height="4" />
            ))}
          </g>
          <g>
            <g stroke="#475569" strokeWidth="1.6">
              <line x1="242" y1="88" x2="240" y2="140" />
              <line x1="258" y1="88" x2="260" y2="141" />
            </g>
            <rect x="236" y="84" width="28" height="5" fill="#dc2626" />
            <path d="M244 84 L248 68 L252 84 Z" fill="none" stroke="#475569" strokeWidth="1.2" />
            <line x1="260" y1="84" x2="268" y2="72" stroke="#475569" strokeWidth="1.2" />
            <path d="M268 72 q-3 -5 0 -10 q3 5 0 10 z" fill="#f97316" className="sz-flare" />
          </g>
          {u && <circle cx={u.cx} cy={u.cy} r={u.r} fill="none" stroke="#facc15" strokeWidth="2.5" strokeDasharray="5 4" className="sz-ring" pointerEvents="none" />}
          {/* the boat */}
          <g className="sz-boat" style={{ transform: `translate(${boatX}px, ${SURFACE}px)` }}>
            <g className="sz-bob">
              <path d="M-10 -2 L10 -2 L7 4 L-7 4 Z" fill="#7c2d12" />
              <path d="M0 -2 L0 -18 L9 -4 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="0.8" />
              <path d="M0 -18 L-4 -16 L0 -14 Z" fill="#dc2626" />
            </g>
          </g>
          <text x="6" y="194" fontSize="7" fontWeight="700" fill="#ffffff" paintOrder="stroke" stroke="#1f2937" strokeWidth="2">{t('visuals.sea.notToScale')}</text>
        </svg>
        <label className="flex flex-col gap-1 text-xs font-black text-[#4a4f68]">
          {t('visuals.sea.boat')}
          <input
            type="range"
            min={56}
            max={318}
            value={boatX}
            onChange={(e) => {
              setShelf(false);
              setBoatX(Number(e.target.value));
            }}
            className="w-full accent-[#0d9488]"
            aria-valuetext={nm < 0 ? t('visuals.sea.insideBaseline') : t('visuals.sea.distance', { nm: fmt(nm), km: fmt(nm * 1.852) })}
          />
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('visuals.sea.title')}>
          {[...ZONES.map((z) => z.id), 'shelf' as const].map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={zone === id}
              onClick={() => pickZone(id)}
              className={`min-h-[40px] rounded-full px-3 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${zone === id ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'}`}
            >
              {t(`visuals.sea.zones.${id}.name`)}
            </button>
          ))}
        </div>
        <GameWell className="flex flex-col gap-1 px-3 py-2">
          <p className="font-display text-base font-extrabold" aria-live="polite">{t(`visuals.sea.zones.${zone}.name`)}</p>
          {!shelf && (
            <p className="text-xs font-black text-[#4a4f68]">{nm < 0 ? t('visuals.sea.insideBaseline') : t('visuals.sea.distance', { nm: fmt(nm), km: fmt(nm * 1.852) })}</p>
          )}
          <p className="text-sm leading-snug">{t(`visuals.sea.zones.${zone}.text`)}</p>
        </GameWell>
      </section>

      <section aria-labelledby="sz-uses" className="flex flex-col gap-2">
        <h3 id="sz-uses" className="font-display text-base font-extrabold">{t('visuals.sea.usesTitle')}</h3>
        <p className="text-sm leading-snug">{t('visuals.sea.usesLead')}</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('visuals.sea.usesTitle')}>
          {USES.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={use === x.id}
              onClick={() => setUse(x.id)}
              className={`min-h-[40px] rounded-full px-3 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${use === x.id ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'}`}
            >
              {t(`visuals.sea.uses.${x.id}.name`)}
            </button>
          ))}
        </div>
        {use && (
          <GameWell className="flex flex-col gap-1 px-3 py-2">
            <p className="font-display text-base font-extrabold" aria-live="polite">{t(`visuals.sea.uses.${use}.name`)}</p>
            <p className="text-sm leading-snug">{t(`visuals.sea.uses.${use}.text`)}</p>
          </GameWell>
        )}
      </section>
    </div>
  );
}
