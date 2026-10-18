import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import { motionCss } from './motion';

const KINDS = ['evergreen', 'dry', 'mangrove', 'pine'] as const;
type Kind = (typeof KINDS)[number];
const COVER = [
  { id: 'y1943', share: 43 },
  { id: 'y1983', share: 22 },
  { id: 'y2024', share: 42 },
] as const;
const USES = ['production', 'protection', 'specialUse'] as const;

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .fk-mist { animation: fk-mist 12s ease-in-out infinite alternate; }
  .fk-bird { animation: fk-bird 8s ease-in-out infinite alternate; }
  .fk-walk { animation: fk-walk 16s linear infinite alternate; }
  .fk-tide { animation: fk-tide 4s ease-in-out infinite alternate; }
  .fk-crab { animation: fk-crab 2.4s ease-in-out infinite alternate; }
  .fk-swing { animation: fk-swing 2.6s ease-in-out infinite alternate; transform-box: view-box; }
  .fk-bar { animation: fk-bar 0.9s cubic-bezier(0.2, 1, 0.4, 1) both; transform-origin: left; }
}
@keyframes fk-mist { from { transform: translateX(-20px); } to { transform: translateX(20px); } }
@keyframes fk-bird { from { transform: translate(-40px, 4px); } to { transform: translate(60px, -6px); } }
@keyframes fk-walk { from { transform: translateX(0); } to { transform: translateX(60px); } }
@keyframes fk-tide { from { transform: translateY(3px); } to { transform: translateY(-4px); } }
@keyframes fk-crab { from { transform: translateX(-6px); } to { transform: translateX(6px); } }
@keyframes fk-swing { from { transform: rotate(-5deg); } to { transform: rotate(5deg); } }
@keyframes fk-bar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
`;

/** One row of trees: [cell, x, foot y, size] per tree, drawn far to near. */
type Row = [number, number, number, number][];

function scene(kind: Kind, wet: boolean): { sky: [string, string]; ground: string; rows: Row } {
  switch (kind) {
    case 'evergreen':
      return {
        sky: ['#8fc9ee', '#dff1e1'],
        ground: 'grass',
        rows: [
          ...Array.from({ length: 12 }, (_, i) => [[21, 38, 46, 47][i % 4], -4 + i * 32, 118, 40] as [number, number, number, number]),
          ...Array.from({ length: 10 }, (_, i) => [[37, 44, 33, 46, 48][i % 5], 10 + i * 38, 150, 56] as [number, number, number, number]),
          ...Array.from({ length: 6 }, (_, i) => [[44, 22, 37][i % 3], 26 + i * 62, 188, 64] as [number, number, number, number]),
        ],
      };
    case 'dry':
      return {
        sky: wet ? ['#8fc9ee', '#eef8ff'] : ['#e9c48f', '#fbe7c6'],
        ground: 'grass',
        rows: [[40, 140, 40], [110, 150, 50], [196, 144, 44], [270, 152, 52], [330, 142, 40], [160, 176, 58], [300, 182, 56]].map(
          ([x, y, s], i) => [wet ? [37, 44, 33][i % 3] : [2, 5, 8, 10][i % 4], x, y, s] as [number, number, number, number],
        ),
      };
    case 'mangrove':
      return {
        sky: ['#8fc9ee', '#eef8ff'],
        ground: 'soil',
        rows: Array.from({ length: 9 }, (_, i) => [[49, 44, 17][i % 3], 20 + i * 40, 130 + (i % 2) * 10, 40 + (i % 3) * 6] as [number, number, number, number]),
      };
    case 'pine':
      return {
        sky: ['#b8c7d6', '#eef2f6'],
        ground: 'grass',
        rows: [
          ...Array.from({ length: 12 }, (_, i) => [68, 6 + i * 31, 104 + (i % 3) * 3, 30] as [number, number, number, number]),
          ...Array.from({ length: 9 }, (_, i) => [68, 18 + i * 40, 150 + (i % 2) * 4, 46] as [number, number, number, number]),
          ...Array.from({ length: 5 }, (_, i) => [68, 40 + i * 72, 192, 62] as [number, number, number, number]),
        ],
      };
  }
}

/** Visit four kinds of Vietnamese forest. */
function Kinds() {
  const { t } = useTranslation('learn');
  const [kind, setKind] = useState<Kind>('evergreen');
  const [wet, setWet] = useState(false);
  const s = scene(kind, wet);
  const base = `visuals.forests.kinds.${kind}`;

  return (
    <section aria-labelledby="fk-kinds" className="flex flex-col gap-2">
      <h3 id="fk-kinds" className="font-display text-base font-extrabold">{t('visuals.forests.kindsTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.forests.kindsLead')}</p>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#2b2f45]/10 p-1 sm:grid-cols-4" role="group">
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={kind === k}
            onClick={() => setKind(k)}
            className={`min-h-[40px] rounded-lg px-1 text-xs font-extrabold leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${kind === k ? 'bg-white shadow' : 'text-[#4a4f68]'}`}
          >
            {t(`visuals.forests.kinds.${k}.name`)}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 360 200" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.forests.kindsTitle')}: ${t(`${base}.name`)}`}>
        <defs>
          <SvgTextures />
          <linearGradient id="fk-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={s.sky[0]} />
            <stop offset="1" stopColor={s.sky[1]} />
          </linearGradient>
        </defs>
        <rect width="360" height="200" fill="url(#fk-sky)" />
        {kind === 'pine' && (
          <g>
            <path d="M0 110 Q60 70 130 96 T260 84 T360 100 L360 200 L0 200 Z" fill="url(#tex-grass)" opacity="0.6" />
            <path d="M0 140 Q90 112 180 136 T360 130 L360 200 L0 200 Z" fill="url(#tex-grass)" />
          </g>
        )}
        {/* the ground */}
        <rect x="0" y={kind === 'mangrove' ? 150 : 120} width="360" height="80" fill={`url(#tex-${s.ground})`} />
        {kind === 'dry' && !wet && <rect x="0" y="120" width="360" height="80" fill="#d6a35c" opacity="0.55" />}
        {kind === 'mangrove' && (
          <g className="fk-tide">
            <rect x="0" y="150" width="360" height="60" fill="url(#tex-sea)" opacity="0.85" />
          </g>
        )}
        {/* mangrove prop roots */}
        {kind === 'mangrove' &&
          s.rows.map(([, x, y]) => (
            <g key={`r${x}`} fill="none" stroke="#5b3a1e" strokeWidth="1.6">
              <path d={`M${x} ${y - 6} Q${x - 10} ${y + 6} ${x - 14} ${y + 22} M${x} ${y - 6} Q${x + 10} ${y + 6} ${x + 14} ${y + 22} M${x} ${y - 4} L${x} ${y + 22}`} />
            </g>
          ))}
        {/* trees */}
        {s.rows.map(([cell, x, y, size], i) => (
          <TreeSprite key={`${kind}-${i}`} cell={cell} x={x} y={y} size={size} grow delay={0.02 * i} />
        ))}
        {/* animals and weather of each forest */}
        {kind === 'evergreen' && (
          <g>
            <g className="fk-mist">
              <rect x="-20" y="98" width="400" height="18" fill="#ffffff" opacity="0.3" filter="url(#tx-fluffy)" />
            </g>
            <g className="fk-swing" style={{ transformOrigin: '250px 96px' }}>
              <line x1="250" y1="96" x2="250" y2="112" stroke="#5b3a1e" strokeWidth="1.4" />
              <ellipse cx="250" cy="118" rx="6" ry="7" fill="#9ca3af" />
              <circle cx="250" cy="109" r="4" fill="#fde68a" />
              <path d="M246 124 L246 132 M254 124 L254 132" stroke="#7f1d1d" strokeWidth="2.5" />
            </g>
          </g>
        )}
        {kind === 'dry' && (
          <g className="fk-walk">
            <path d="M40 176 Q44 156 64 156 Q84 154 88 166 L94 168 Q98 176 92 184 L90 176 L86 190 L80 190 L80 178 L58 178 L58 190 L52 190 L52 178 Q42 182 40 176 Z" fill="#78716c" stroke="#44403c" strokeWidth="1" />
            <path d="M92 168 Q100 176 96 190" stroke="#78716c" strokeWidth="3" fill="none" />
          </g>
        )}
        {kind === 'mangrove' && (
          <g>
            <g className="fk-crab">
              {[[90, 164], [220, 170]].map(([x, y]) => (
                <g key={x}>
                  <ellipse cx={x} cy={y} rx="5" ry="3" fill="#dc2626" />
                  <path d={`M${x - 5} ${y} l-3 -3 M${x + 5} ${y} l3 -3`} stroke="#dc2626" strokeWidth="1.5" />
                </g>
              ))}
            </g>
            <g>
              <path d="M300 128 L300 144 M304 128 L306 144" stroke="#1f2937" strokeWidth="1" />
              <ellipse cx="302" cy="124" rx="6" ry="4" fill="#f8fafc" />
              <path d="M306 122 Q312 112 310 106 L316 104" stroke="#f8fafc" strokeWidth="2" fill="none" />
            </g>
          </g>
        )}
        {kind === 'pine' && (
          <g className="fk-mist">
            <rect x="-20" y="120" width="400" height="22" fill="#ffffff" opacity="0.4" filter="url(#tx-fluffy)" />
          </g>
        )}
        <g className="fk-bird">
          <path d="M80 40 q6 -6 12 0 q6 -6 12 0" fill="none" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
      {kind === 'dry' && (
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#2b2f45]/10 p-1" role="group" aria-label={t('visuals.forests.season')}>
          {[true, false].map((w) => (
            <button key={String(w)} type="button" aria-pressed={wet === w} onClick={() => setWet(w)} className={`min-h-[38px] rounded-lg px-1 text-xs font-extrabold ${wet === w ? 'bg-white shadow' : 'text-[#4a4f68]'}`}>
              {w ? t('visuals.forests.wet') : t('visuals.forests.dryS')}
            </button>
          ))}
        </div>
      )}
      <GameWell className="flex flex-col gap-1 px-3 py-2">
        <p className="font-display text-base font-extrabold" aria-live="polite">{t(`${base}.name`)}</p>
        <p className="text-xs font-black text-[#4a4f68]">{t(`${base}.place`)}</p>
        <p className="text-sm leading-snug">{t(`${base}.text`)}</p>
      </GameWell>
    </section>
  );
}

/** Forest cover over the years, and the three kinds of forest by use. */
function Cover() {
  const { t } = useTranslation('learn');
  const [use, setUse] = useState<(typeof USES)[number]>('protection');
  return (
    <section aria-labelledby="fk-cover" className="flex flex-col gap-2">
      <h3 id="fk-cover" className="font-display text-base font-extrabold">{t('visuals.forests.coverTitle')}</h3>
      <p className="text-sm leading-snug">{t('visuals.forests.coverLead')}</p>
      <ul className="flex flex-col gap-1.5">
        {COVER.map((c, i) => (
          <li key={c.id} className="grid grid-cols-[3rem_1fr_3rem] items-center gap-2 text-sm font-black">
            <span>{t(`visuals.forests.years.${c.id}`)}</span>
            <span className="h-5 overflow-hidden rounded-full bg-[#e2e8f0]">
              <span className="fk-bar block h-full rounded-full bg-[#15803d]" style={{ width: `${c.share}%`, animationDelay: `${i * 0.15}s` }} />
            </span>
            <span className="text-right">{c.share}%</span>
          </li>
        ))}
      </ul>
      <p className="text-[11px] text-[#4a4f68]">{t('visuals.forests.coverNote')}</p>
      <h3 className="font-display text-base font-extrabold">{t('visuals.forests.usesTitle')}</h3>
      <div className="grid grid-cols-3 gap-1" role="group" aria-label={t('visuals.forests.usesTitle')}>
        {USES.map((u) => (
          <button
            key={u}
            type="button"
            aria-pressed={use === u}
            onClick={() => setUse(u)}
            className={`min-h-[40px] rounded-lg px-1 text-[11px] font-extrabold leading-tight ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${use === u ? 'bg-[#2b2f45] text-white ring-[#2b2f45]' : 'bg-white ring-[#c7cbd6]'}`}
          >
            {t(`visuals.forests.uses.${u}.name`)}
          </button>
        ))}
      </div>
      <GameWell className="px-3 py-2">
        <p className="text-sm leading-snug" aria-live="polite">{t(`visuals.forests.uses.${use}.text`)}</p>
      </GameWell>
    </section>
  );
}

/** Vietnam's forests: four kinds to visit, how forest cover changed, and how forests are used. */
export default function ForestKinds() {
  return (
    <div className="flex flex-col gap-4">
      <style>{motionCss(STYLE)}</style>
      <Kinds />
      <Cover />
    </div>
  );
}
