import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GameWell } from '../../HUD/skin/GamePanel';
import { ROCKS } from '../../../config/lessons';
import type { RockFamily } from '../../../config/lessons';

const FAMILY_COLOR: Record<RockFamily, string> = {
  igneous: 'bg-[#fde2d4] ring-[#e0622d]',
  sedimentary: 'bg-[#fdf1d6] ring-[#c98c4e]',
  metamorphic: 'bg-[#e6e3f5] ring-[#6d5fb3]',
};

const rockSrc = (id: string) => `/images/rocks/${id}.png`;

/** Rock explorer: the three families with four samples each; tap a rock to read its story. */
export default function RockExplorer() {
  const { t } = useTranslation('learn');
  const [selected, setSelected] = useState<{ family: RockFamily; id: string }>({ family: 'igneous', id: 'granite' });
  const field = (key: 'forms' | 'looks' | 'where' | 'fact') => (
    <div>
      <dt className="text-[11px] font-black uppercase tracking-wide text-[#4a4f68]">{t(`visuals.rocks.${key}`)}</dt>
      <dd className="text-sm leading-snug">{t(`rocks.${selected.id}.${key}`)}</dd>
    </div>
  );

  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-display text-base font-extrabold">{t('visuals.rocks.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.rocks.lead')}</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {(Object.keys(ROCKS) as RockFamily[]).map((family) => (
          <section key={family} aria-labelledby={`family-${family}`} className={`flex flex-col gap-1.5 rounded-xl p-2 ring-2 ${FAMILY_COLOR[family]}`}>
            <h4 id={`family-${family}`} className="leading-tight">
              <span className="block font-display text-sm font-extrabold">{t(`families.${family}.name`)}</span>
              <span className="block text-[11px] font-bold text-[#4a4f68]">{t(`families.${family}.tag`)}</span>
            </h4>
            <ul className="grid grid-cols-4 gap-1 sm:grid-cols-2">
              {ROCKS[family].map((id) => {
                const isSel = selected.id === id;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      aria-pressed={isSel}
                      onClick={() => setSelected({ family, id })}
                      className={`flex w-full flex-col items-center gap-0.5 rounded-lg p-1 text-[11px] font-extrabold leading-tight focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${
                        isSel ? 'bg-white ring-2 ring-[#2b2f45]' : 'hover:bg-white/70'
                      }`}
                    >
                      <img src={rockSrc(id)} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 [image-rendering:pixelated]" />
                      <span className="line-clamp-2 text-center">{t(`rocks.${id}.name`)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <GameWell className="flex gap-3 px-3 py-2">
        <img src={rockSrc(selected.id)} alt="" width={64} height={64} className="h-16 w-16 shrink-0 [image-rendering:pixelated]" />
        <div className="min-w-0">
          <p className="font-display text-lg font-extrabold leading-tight">{t(`rocks.${selected.id}.name`)}</p>
          <p className="text-xs font-black uppercase tracking-wide text-[#4a4f68]">{t(`families.${selected.family}.name`)}</p>
          <dl className="mt-1 flex flex-col gap-1.5">
            {field('forms')}
            {field('looks')}
            {field('where')}
            {field('fact')}
          </dl>
        </div>
      </GameWell>
    </div>
  );
}
