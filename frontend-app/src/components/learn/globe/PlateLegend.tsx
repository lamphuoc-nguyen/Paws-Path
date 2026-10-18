import { useTranslation } from 'react-i18next';

import { PLATE_COLORS, PLATE_KINDS } from './plateBoundaries';

/**
 * Key for the plate boundaries layer, with the data's credit line (ODC-BY 1.0 asks for it wherever
 * the layer shows). Sits inside the tour card and the map question banner.
 */
export default function PlateLegend() {
  const { t } = useTranslation('learn');
  return (
    <figure className="flex flex-col gap-1 rounded-md bg-[#1e293b] px-2.5 py-2 text-white">
      <figcaption className="text-[11px] font-black uppercase tracking-wide text-white/80">{t('globe.plates.title')}</figcaption>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-xs font-bold">
        {PLATE_KINDS.map((k) => (
          <li key={k} className="flex items-center gap-1.5">
            <svg width="22" height="8" aria-hidden="true" className="shrink-0">
              <line x1="2" y1="4" x2="20" y2="4" stroke={PLATE_COLORS[k]} strokeWidth="3" strokeLinecap="round" strokeDasharray={k === 'slide' ? '4 3' : undefined} />
            </svg>
            {t(`globe.plates.kinds.${k}`)}
          </li>
        ))}
      </ul>
      <p className="text-[10px] leading-tight text-white/70">
        {t('globe.plates.credit')}{' '}
        <a href="https://github.com/fraxen/tectonicplates" target="_blank" rel="noreferrer" className="underline hover:text-white">
          ODC-BY 1.0
        </a>
      </p>
    </figure>
  );
}
