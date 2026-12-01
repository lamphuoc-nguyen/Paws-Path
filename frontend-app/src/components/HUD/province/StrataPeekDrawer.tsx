import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ProvinceMineral } from '../../../hooks/useProvinceGeoData';
import { playSfx } from '../../../utils/uiSound';
import type { StrataLayerKey } from '../skin/uiSkin';
import { StrataCoreChamberArt } from './ProvinceAtlasArt';

interface StrataPeekDrawerProps {
  minerals: ProvinceMineral[];
}

const LAYERS: ReadonlyArray<{ key: StrataLayerKey; dotColor: string }> = [
  { key: 'organic', dotColor: '#bef264' },
  { key: 'topsoil', dotColor: '#fde68a' },
  { key: 'subsoil', dotColor: '#fdba74' },
  { key: 'bedrock', dotColor: '#a5b4fc' },
];

/**
 * Riveted Brass Geological Core-Sample Chamber!
 * Displays all 4 bespoke SVG strata layers in full view (humus leaves, roots, ammonite fossil,
 * twinkling turquoise crystals, glowing bedrock veins), a live sliding brass depth-gauge bead,
 * and a sweeping cyan sonar scan beam.
 */
export default function StrataPeekDrawer({ minerals }: StrataPeekDrawerProps) {
  const { t } = useTranslation('province');
  const [selectedIdx, setSelectedIdx] = useState(2); // Subsoil (fossil + crystal) by default

  const selectedKey = LAYERS[selectedIdx].key;

  const selectLayer = (idx: number) => {
    playSfx('select', 0.34);
    setSelectedIdx(idx);
  };

  const subsoilMineral = minerals[0]?.mineral ?? null;
  const bedrockMineral = minerals[1]?.mineral ?? null;

  return (
    <section aria-label={t('panel.strata.chamberTitle')} className="pv-strata-chamber pv-card-flip">
      {/* Riveted Mahogany & Brass Chamber Nameplate */}
      <div className="pv-strata-header cursor-default font-display text-xs font-extrabold uppercase leading-snug tracking-wider">
        <span className="flex items-center gap-2">
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" className="shrink-0">
            <rect x="2" y="2" width="16" height="4" rx="1.5" fill="#84cc16" stroke="#361a05" strokeWidth="1" />
            <rect x="2" y="6.5" width="16" height="4" rx="1.5" fill="#d97706" stroke="#361a05" strokeWidth="1" />
            <rect x="2" y="11" width="16" height="4" rx="1.5" fill="#c2410c" stroke="#361a05" strokeWidth="1" />
            <rect x="2" y="15.5" width="16" height="3.5" rx="1.5" fill="#6366f1" stroke="#361a05" strokeWidth="1" />
          </svg>
          <span>{t('panel.strata.chamberTitle')}</span>
        </span>
        <span
          aria-hidden="true"
          className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#4ade80]"
        />
      </div>

      <div className="space-y-2 p-2">
        {/* Brass Core-Sample Viewport: Left Depth Rail + Custom Illustrated Strata Window */}
        <div className="flex items-stretch gap-1.5">
          {/* Sliding Brass Depth Gauge Rail */}
          <div
            aria-hidden="true"
            className="relative flex w-4 shrink-0 flex-col items-center justify-between rounded-full border border-amber-500/50 bg-[#0a0f24] py-2"
          >
            <span className="h-1 w-1.5 rounded-full bg-amber-300/60" />
            <span className="h-1 w-1.5 rounded-full bg-amber-300/60" />
            <span className="h-1 w-1.5 rounded-full bg-amber-300/60" />
            <span className="h-1 w-1.5 rounded-full bg-amber-300/60" />
            <span
              className="absolute left-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#422006] bg-gradient-to-b from-[#fef08a] to-[#d97706] shadow-[0_0_8px_rgba(250,204,21,0.85)] transition-all duration-300"
              style={{ top: `${selectedIdx * 25 + 12.5}%` }}
            />
          </div>

          {/* Interactive Glass Specimen Chamber */}
          <div className="relative flex-1 overflow-hidden rounded-xl border-2 border-[#b8832c]/70 shadow-inner">
            <StrataCoreChamberArt activeIndex={selectedIdx} />

            {/* Animated Cyan Geological Sonar Beam */}
            <div
              aria-hidden="true"
              className="pv-strata-scan pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-cyan-300 shadow-[0_0_10px_#67e8f9]"
            />

            {/* 4 Clickable Strata Hit-Rows */}
            <div className="relative z-10 flex flex-col">
              {LAYERS.map(({ key, dotColor }, idx) => {
                const isSelected = selectedIdx === idx;
                const embedded =
                  key === 'subsoil' ? subsoilMineral : key === 'bedrock' ? bedrockMineral : null;

                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => selectLayer(idx)}
                    className={`flex h-9 w-full cursor-pointer items-center justify-between gap-2 border-b border-black/30 px-2.5 text-left transition last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-yellow-300 ${
                      isSelected
                        ? 'bg-black/20 ring-2 ring-inset ring-amber-300/90'
                        : 'bg-black/30 hover:bg-black/15'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5 text-xs font-extrabold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/50"
                        style={{ backgroundColor: isSelected ? '#fde047' : dotColor }}
                      />
                      <span className="truncate">{t(`panel.strata.${key}.name`)}</span>
                    </span>

                    <span className="flex shrink-0 items-center gap-1.5">
                      {embedded?.iconUrl && (
                        <img
                          src={embedded.iconUrl}
                          alt=""
                          aria-hidden="true"
                          title={embedded.name}
                          className="h-4 w-4 object-contain drop-shadow-[0_0_5px_rgba(253,224,71,0.85)]"
                        />
                      )}
                      <span className="font-game text-xs font-bold text-amber-100 drop-shadow">
                        {t(`panel.strata.${key}.depth`)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Brass Specimen Plaque Readout */}
        <div className="flex items-start gap-1.5 rounded-xl border border-amber-400/30 bg-white/10 px-2.5 py-1.5 text-xs leading-snug">
          <span className="shrink-0 font-extrabold text-amber-200">
            {t(`panel.strata.${selectedKey}.name`)}:
          </span>
          <span className="text-sky-100">{t(`panel.strata.${selectedKey}.note`)}</span>
        </div>
      </div>
    </section>
  );
}
