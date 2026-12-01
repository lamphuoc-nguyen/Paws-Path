import type { MouseEvent as ReactMouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import type { CrossSectionTheme } from '../../config/crossSectionThemes';
import type { SpeciesReason } from '../../services/earthService';
import GameIcon from '../HUD/skin/GameIcon';
import { DRILL_POD_ASSETS } from './drillpod/drillPodAssets';
import { depthRangeText, FALLBACK_ICON, LAYERS, SECTION_ICON, speciesSections, speciesText, type GeoItem, type GeoKind } from './crossSectionData';

/**
 * Brass Drill-Pod Specimen Scanner Card:
 * riveted midnight-navy & brushed-brass outer console framing an aged-parchment scientific
 * field readout so plants, animals, minerals, and soil strata feel like genuine logged specimens.
 */
export default function ItemDetailCard({ item, theme, discovered, reason, onClose }: {
  item: GeoItem;
  theme: CrossSectionTheme;
  discovered: boolean;
  reason?: SpeciesReason;
  onClose: () => void;
}) {
  const { t, i18n } = useTranslation('geology');
  const depthRange = (layer: (typeof LAYERS)[number]) => depthRangeText(layer, t, i18n.language);
  const selectedKind: GeoKind | undefined = item.species.type;
  const selectedName = item.layerKey ? t(`layers.${item.layerKey}.name`) : speciesText(item, i18n.language).name;
  const selectedDescription = item.layerKey
    ? t(`layers.${item.layerKey}.description`)
    : speciesText(item, i18n.language).description || t('fallbackDescription', { kind: t(`fallbackKind.${selectedKind ?? 'unknown'}`) });
  const selectedSections = item.layerKey ? [] : speciesSections(item, i18n.language);
  const vi = i18n.language.startsWith('vi');

  const isUnderground = selectedKind === 'MINERAL' || selectedKind === 'LAYER';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="geo-item-title"
        className="dp-modal-card w-full max-w-md p-4"
        onClick={(e: ReactMouseEvent) => e.stopPropagation()}
      >
        {/* Brass corner rivets */}
        <span aria-hidden="true" className="dp-rivet left-2.5 top-2.5" />
        <span aria-hidden="true" className="dp-rivet right-2.5 top-2.5" />
        <span aria-hidden="true" className="dp-rivet bottom-2.5 left-2.5" />
        <span aria-hidden="true" className="dp-rivet bottom-2.5 right-2.5" />

        {/* Cockpit Header Strip */}
        <div className="mb-3 flex items-center justify-between gap-2 pl-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-display text-xs font-black uppercase tracking-wider leading-normal ${
              isUnderground
                ? 'border-amber-300/75 bg-amber-400/20 text-amber-200'
                : 'border-emerald-300/75 bg-emerald-400/20 text-emerald-200'
            }`}
          >
            <img src={DRILL_POD_ASSETS.podSprite} alt="" aria-hidden="true" className="h-4 w-4 object-contain" />
            <span>{t(`kind.${selectedKind ?? 'unknown'}`)}</span>
          </span>

          <button
            type="button"
            aria-label={t('close')}
            title={t('close')}
            autoFocus
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-200/80 bg-gradient-to-b from-[#e64646] to-[#9b1c1c] text-white shadow-md transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
          >
            <X className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
          </button>
        </div>

        {/* Specimen Core-Sample Lens + Name + Discovery Seal */}
        <div className="mb-3 flex items-center gap-3.5 px-1">
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#f2ca6b] bg-[#081226] p-1.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.7),0_4px_12px_rgba(0,0,0,0.45)]">
            {item.layerKey ? (
              <span
                aria-hidden="true"
                className="block h-full w-full rounded-full"
                style={{
                  backgroundImage: `url("${DRILL_POD_ASSETS.strata[item.layerKey]}")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  filter: theme.soil[item.layerKey] || undefined,
                }}
              />
            ) : item.species.iconUrl ? (
              <img src={item.species.iconUrl} alt="" className="h-full w-full object-contain drop-shadow-md" />
            ) : (
              <span aria-hidden="true" className="text-3xl">{FALLBACK_ICON[selectedKind ?? 'FLORA']}</span>
            )}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{ background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.28), transparent 55%)' }}
            />
          </div>

          <div className="min-w-0 flex-1">
            <h3 id="geo-item-title" className="break-words font-display text-lg font-extrabold leading-snug text-amber-50">
              {selectedName}
            </h3>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-extrabold leading-normal text-emerald-200">
              {discovered ? (
                <GameIcon name="checked" size={18} />
              ) : (
                <span aria-hidden="true" className="inline-block h-3.5 w-3.5 rounded-full border-2 border-amber-300/60" />
              )}
              <span>{discovered ? t('discovered') : t('notDiscovered')}</span>
            </p>
          </div>
        </div>

        {/* Aged-Parchment Scientific Field Readout Well */}
        <div className="dp-parchment-well scroll-slim max-h-[min(56vh,26rem)] overflow-y-auto px-3.5 py-3 text-sm leading-relaxed">
          {!item.layerKey && item.regionalDescription && (
            <span className="mb-2 inline-flex items-center gap-1 rounded-full border border-amber-700/35 bg-amber-300/45 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-[#5a3208]">
              <span aria-hidden="true">📍</span>
              <span>{t('localFact')}</span>
            </span>
          )}
          <p className="font-semibold text-[#2f1f0e]">{selectedDescription}</p>

          {selectedSections.map((section) => (
            <div key={section.key} className="mt-3 border-t border-dashed border-[#c49244]/50 pt-2.5">
              <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-[#6d4518]">
                <span aria-hidden="true">{SECTION_ICON[section.key]}</span>
                <span>{t(`sections.${section.key}`)}</span>
              </p>
              <p className="mt-0.5 text-sm leading-snug text-[#2f1f0e]">{section.text}</p>
            </div>
          ))}

          {reason && (
            <div className="mt-3 rounded-xl border border-emerald-600/40 bg-emerald-100/75 px-3 py-2.5">
              <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-emerald-900">
                <span aria-hidden="true">🌏</span>
                <span>{t('whyHere')}</span>
              </p>
              <p className="mt-0.5 text-sm font-extrabold text-[#1c2e22]">{vi ? reason.reasonVi : reason.reasonEn}</p>
              <p className="mt-1 text-sm leading-snug text-[#263a2c]">{vi ? reason.factVi : reason.factEn}</p>
            </div>
          )}

          {item.layerKey && (
            <p className="mt-3 border-t border-dashed border-[#c49244]/50 pt-2 text-xs font-bold leading-normal text-[#6d4518]">
              {t('depthLine', { range: depthRange(LAYERS.find((l) => l.key === item.layerKey)!) })}
              {theme.region && ` · ${t('regionNote', { soil: t(`regions.${theme.region}.soil`) })}`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
