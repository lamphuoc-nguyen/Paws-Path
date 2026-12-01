import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { playSfx, playUiSound } from '../../../utils/uiSound';
import { StarGemSvg } from '../lab/LessonQuestArt';
import { textureUrl } from './textures';
import type { TextureId } from './textures';
import { motionCss } from './motion';

type AroundItemId = 'phone' | 'house' | 'bulb' | 'pencil' | 'salt' | 'road' | 'water' | 'volcano';

/** Everyday things, each paired with a bespoke handcrafted SVG illustration & Earth material texture. */
const ITEMS: { id: AroundItemId; material: TextureId; accent: string }[] = [
  { id: 'phone', material: 'rock', accent: '#0284c7' },
  { id: 'house', material: 'roof', accent: '#c2410c' },
  { id: 'bulb', material: 'crust', accent: '#ca8a04' },
  { id: 'pencil', material: 'basalt', accent: '#b45309' },
  { id: 'salt', material: 'concrete', accent: '#475569' },
  { id: 'road', material: 'road', accent: '#334155' },
  { id: 'water', material: 'sea', accent: '#0369a1' },
  { id: 'volcano', material: 'lava', accent: '#dc2626' },
];

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .ga-flip { animation: ga-flip 0.42s cubic-bezier(0.22, 1.25, 0.36, 1) both; }
  .ga-card:hover .ga-badge { animation: ga-bob 0.6s ease-in-out; }
  .ga-scan-line { animation: ga-scan 0.55s ease-out both; }
}
@keyframes ga-flip { from { transform: perspective(520px) rotateY(82deg) scale(0.95); } to { transform: perspective(520px) rotateY(0deg) scale(1); } }
@keyframes ga-bob { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-4px) scale(1.06); } }
@keyframes ga-scan { from { transform: translateY(-100%); opacity: 0.9; } to { transform: translateY(220%); opacity: 0; } }
`;

/** 8 Bespoke Handcrafted SVG Object Illustrations (zero raw Unicode emojis!). */
function ObjectArtSvg({ id }: { id: AroundItemId }) {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true" className="drop-shadow-sm">
      {id === 'phone' && (
        <g>
          <rect x="9" y="3" width="18" height="30" rx="4" fill="#1e293b" stroke="#f8fafc" strokeWidth="1.5" />
          <rect x="11.5" y="7" width="13" height="20" rx="1.5" fill="#38bdf8" />
          <path d="M13 21 L17 15 L20 18 L23 13" fill="none" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="18" cy="29.8" r="1.4" fill="#fde047" />
        </g>
      )}
      {id === 'house' && (
        <g>
          <polygon points="4,17 18,5 32,17" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.4" strokeLinejoin="round" />
          <rect x="8" y="16" width="20" height="15" rx="1.5" fill="#fef3c7" stroke="#92400e" strokeWidth="1.4" />
          <rect x="15" y="21" width="6" height="10" rx="1" fill="#92400e" />
          <rect x="10.5" y="19" width="3.5" height="3.5" fill="#38bdf8" />
          <rect x="22" y="19" width="3.5" height="3.5" fill="#38bdf8" />
        </g>
      )}
      {id === 'bulb' && (
        <g>
          <circle cx="18" cy="14.5" r="9" fill="#fef08a" stroke="#b45309" strokeWidth="1.5" />
          <path d="M14.5 22.5 L21.5 22.5 L20.5 27.5 L15.5 27.5 Z" fill="#94a3b8" stroke="#334155" strokeWidth="1.3" />
          <path d="M16 29.5 L20 29.5" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
          <path d="M15 14 Q18 10 21 14" fill="none" stroke="#ea580c" strokeWidth="1.6" strokeLinecap="round" />
          <g stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round">
            <line x1="18" y1="2" x2="18" y2="4" />
            <line x1="6" y1="14" x2="8" y2="14" />
            <line x1="28" y1="14" x2="30" y2="14" />
          </g>
        </g>
      )}
      {id === 'pencil' && (
        <g transform="rotate(-35 18 18)">
          <rect x="14" y="6" width="8" height="18" rx="1" fill="#f59e0b" stroke="#78350f" strokeWidth="1.4" />
          <rect x="14" y="4" width="8" height="4" rx="1" fill="#f472b6" stroke="#831843" strokeWidth="1.2" />
          <polygon points="14,24 22,24 18,32" fill="#fde68a" stroke="#78350f" strokeWidth="1.3" />
          <polygon points="16.5,29 19.5,29 18,32.5" fill="#1e293b" />
        </g>
      )}
      {id === 'salt' && (
        <g>
          <path d="M12 13 L24 13 L26 30 Q26 32 24 32 L12 32 Q10 32 10 30 Z" fill="#f8fafc" stroke="#475569" strokeWidth="1.5" />
          <rect x="12" y="8" width="12" height="5" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1.4" />
          <rect x="14" y="19" width="4" height="4" transform="rotate(15 16 21)" fill="#bae6fd" stroke="#0284c7" strokeWidth="1" />
          <rect x="19" y="23" width="3.5" height="3.5" transform="rotate(-12 20 24)" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1" />
        </g>
      )}
      {id === 'road' && (
        <g>
          <polygon points="12,5 24,5 32,31 4,31" fill="#334155" stroke="#0f172a" strokeWidth="1.4" strokeLinejoin="round" />
          <line x1="18" y1="8" x2="18" y2="13" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="18" y1="17" x2="18" y2="23" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="18" y1="27" x2="18" y2="30" stroke="#fde047" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}
      {id === 'water' && (
        <g>
          <path
            d="M18 4 C18 4 8 16 8 22.5 C8 28 12.5 32 18 32 C23.5 32 28 28 28 22.5 C28 16 18 4 18 4 Z"
            fill="#38bdf8"
            stroke="#075985"
            strokeWidth="1.6"
          />
          <path d="M13.5 22 Q13.5 26 17 27.5" fill="none" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {id === 'volcano' && (
        <g>
          <polygon points="4,31 14,13 22,13 32,31" fill="#7c2d12" stroke="#431407" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M14 13 Q18 17 22 13 L20 20 L18 17 L16 20 Z" fill="#f97316" />
          <circle cx="15" cy="8" r="3" fill="#fde047" />
          <circle cx="20" cy="6.5" r="3.5" fill="#fb923c" />
          <circle cx="24" cy="9.5" r="2.2" fill="#fde047" />
        </g>
      )}
    </svg>
  );
}

/**
 * Brass X-Ray Mineral Scanner (`GeologyAround.tsx`):
 *   - 8 bespoke custom SVG everyday objects resting on Earth-material specimen medallions
 *   - Tapping any object sweeps a golden X-ray scan beam, flips the card, and reveals its hidden rock/mineral origin
 *   - Live brass scanner counter (`0/8 → 8/8`) with celebratory completion chime
 */
export default function GeologyAround() {
  const { t } = useTranslation('learn');
  const [open, setOpen] = useState<Set<AroundItemId>>(new Set());

  const toggleItem = (id: AroundItemId) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        playUiSound('click');
      } else {
        next.add(id);
        if (next.size === ITEMS.length) playSfx('correct', 0.45);
        else playSfx('swipe', 0.25);
      }
      return next;
    });
  };

  const discovered = open.size;
  const allFound = discovered === ITEMS.length;

  return (
    <div className="flex flex-col gap-3">
      <style>{motionCss(STYLE)}</style>

      {/* Scanner Header & Live Discovery Counter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-extrabold text-[#2c1706] sm:text-lg">
            {t('visuals.around.title')}
          </h3>
          <p className="text-sm font-medium leading-snug text-[#5c3914]">{t('visuals.around.lead')}</p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 font-display text-xs font-extrabold shadow-sm ${
            allFound
              ? 'border-emerald-700 bg-emerald-100 text-emerald-950'
              : 'border-[#b88a44] bg-[#fff9ea] text-[#5c3406]'
          }`}
        >
          <StarGemSvg lit={allFound} size={16} />
          <span>{t('visuals.around.scanned', { count: discovered, total: ITEMS.length })}</span>
        </span>
      </div>

      {/* 8-Tile Brass X-Ray Specimen Grid */}
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {ITEMS.map(({ id, material, accent }) => {
          const isOpen = open.has(id);
          return (
            <li key={id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleItem(id)}
                className={`ga-card relative flex h-full min-h-[124px] w-full flex-col items-center justify-start gap-1.5 overflow-hidden rounded-2xl border-2 p-2.5 text-center transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80 ${
                  isOpen
                    ? 'ga-flip border-amber-500 bg-gradient-to-b from-[#fffbeb] to-[#fef3c7] shadow-md'
                    : 'border-[#c49752] bg-gradient-to-b from-[#fffef9] to-[#f4e4c3] shadow-sm hover:-translate-y-0.5 hover:border-[#9a5b13]'
                }`}
              >
                {isOpen && (
                  <span
                    aria-hidden="true"
                    className="ga-scan-line pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-amber-300/70 to-transparent"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="ga-badge flex h-14 w-14 items-center justify-center rounded-full border-2 shadow-inner"
                  style={{
                    borderColor: isOpen ? '#d97706' : accent,
                    backgroundImage: `url(${textureUrl(material)})`,
                    backgroundSize: '72px',
                  }}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80 backdrop-blur-[1px]">
                    <ObjectArtSvg id={id} />
                  </span>
                </span>
                <span className="font-display text-sm font-extrabold text-[#2c1706]">
                  {t(`visuals.around.items.${id}.name`)}
                </span>
                {isOpen ? (
                  <span className="text-xs font-semibold leading-snug text-[#451a03]">
                    {t(`visuals.around.items.${id}.fact`)}
                  </span>
                ) : (
                  <span className="rounded-full bg-[#e8d2a6]/75 px-2 py-0.5 text-[11px] font-extrabold text-[#653e14]">
                    {t('visuals.around.tapReveal')}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
