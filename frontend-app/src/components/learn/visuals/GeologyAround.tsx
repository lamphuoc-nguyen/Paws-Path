import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { textureUrl } from './textures';
import type { TextureId } from './textures';
import { motionCss } from './motion';

/** Everyday things, each shown on a badge of the Earth material it comes from. */
const ITEMS: { id: string; icon: string; material: TextureId }[] = [
  { id: 'phone', icon: '📱', material: 'rock' },
  { id: 'house', icon: '🏠', material: 'roof' },
  { id: 'bulb', icon: '💡', material: 'crust' },
  { id: 'pencil', icon: '✏️', material: 'basalt' },
  { id: 'salt', icon: '🧂', material: 'concrete' },
  { id: 'road', icon: '🛣️', material: 'road' },
  { id: 'water', icon: '💧', material: 'sea' },
  { id: 'volcano', icon: '🌋', material: 'lava' },
];

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .ga-flip { animation: ga-flip 0.45s ease-out; }
  .ga-card:hover .ga-badge { animation: ga-bob 0.6s ease-in-out; }
}
@keyframes ga-flip { from { transform: perspective(500px) rotateY(90deg); } to { transform: perspective(500px) rotateY(0deg); } }
@keyframes ga-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
`;

/** "Geology all around you": cards that turn over to show how an everyday thing comes from rock. */
export default function GeologyAround() {
  const { t } = useTranslation('learn');
  const [open, setOpen] = useState<Set<string>>(new Set());
  return (
    <div className="flex flex-col gap-2">
      <style>{motionCss(STYLE)}</style>
      <h3 className="font-display text-base font-extrabold">{t('visuals.around.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.around.lead')}</p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ITEMS.map(({ id, icon, material }) => {
          const isOpen = open.has(id);
          return (
            <li key={id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                  setOpen((s) => {
                    const n = new Set(s);
                    if (n.has(id)) n.delete(id);
                    else n.add(id);
                    return n;
                  })
                }
                className={`ga-card flex h-full min-h-[112px] w-full flex-col items-center justify-start gap-1 rounded-xl p-2 text-center ring-2 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${
                  isOpen ? 'ga-flip bg-[#fff7e0] ring-[#f2b705]' : 'bg-white ring-[#c7cbd6] hover:-translate-y-0.5'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="ga-badge flex h-12 w-12 items-center justify-center rounded-full text-3xl leading-none shadow-inner ring-2 ring-[#2b2f45]/20"
                  style={{ backgroundImage: `url(${textureUrl(material)})`, backgroundSize: '72px' }}
                >
                  <span className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]">{icon}</span>
                </span>
                <span className="text-sm font-black">{t(`visuals.around.items.${id}.name`)}</span>
                {isOpen && <span className="text-xs leading-snug motion-safe:animate-pop-in">{t(`visuals.around.items.${id}.fact`)}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
