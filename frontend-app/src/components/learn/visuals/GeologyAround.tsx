import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const ITEMS: { id: string; icon: string }[] = [
  { id: 'phone', icon: '📱' },
  { id: 'house', icon: '🏠' },
  { id: 'bulb', icon: '💡' },
  { id: 'pencil', icon: '✏️' },
  { id: 'salt', icon: '🧂' },
  { id: 'road', icon: '🛣️' },
  { id: 'water', icon: '💧' },
  { id: 'volcano', icon: '🌋' },
];

/** "Geology all around you": cards that turn over to show how an everyday thing comes from rock. */
export default function GeologyAround() {
  const { t } = useTranslation('learn');
  const [open, setOpen] = useState<Set<string>>(new Set());
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-display text-base font-extrabold">{t('visuals.around.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.around.lead')}</p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ITEMS.map(({ id, icon }) => {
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
                className={`flex h-full min-h-[112px] w-full flex-col items-center justify-start gap-1 rounded-xl p-2 text-center ring-2 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${
                  isOpen ? 'bg-[#fff7e0] ring-[#f2b705]' : 'bg-white ring-[#c7cbd6] hover:-translate-y-0.5'
                }`}
              >
                <span aria-hidden="true" className="text-3xl leading-none">{icon}</span>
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
