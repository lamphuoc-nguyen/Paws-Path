import type { MouseEvent as ReactMouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { CrossSectionTheme } from '../../config/crossSectionThemes';
import type { SpeciesReason } from '../../services/earthService';
import SkinFrame from '../HUD/skin/SkinFrame';
import GameIconButton from '../HUD/skin/GameIconButton';
import GamePanel, { GameWell } from '../HUD/skin/GamePanel';
import { buttonPiece, ON_COLOR, UI_SPRITES } from '../HUD/skin/uiSkin';
import { depthRangeText, FALLBACK_ICON, LAYERS, SECTION_ICON, SOIL_IMG, speciesSections, speciesText, type GeoItem, type GeoKind } from './crossSectionData';

/** The card for a plant, animal, mineral or soil layer: what it is, how it got here, why it lives here. */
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
  const selectedDiscovered = discovered;
  const selectedReason = reason;
  const vi = i18n.language.startsWith('vi');
  return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <GamePanel
            as="div"
            role="dialog"
            aria-modal="true"
            aria-labelledby="geo-item-title"
            title={t(`kind.${selectedKind ?? 'unknown'}`)}
            headerColor={selectedKind === 'MINERAL' || selectedKind === 'LAYER' ? 'yellow' : 'green'}
            headerExtra={
              <GameIconButton label={t('close')} sprite="close" size={44} autoFocus onClick={onClose} />
            }
            className="w-full max-w-sm"
            bodyClassName="flex flex-col gap-3"
            onClick={(e: ReactMouseEvent) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <GameWell className="flex h-16 w-16 shrink-0 items-center justify-center p-1">
                {item.layerKey ? (
                  <span
                    aria-hidden="true"
                    className="block h-full w-full rounded-md"
                    style={{
                      backgroundImage: `url("${SOIL_IMG(item.layerKey)}")`,
                      backgroundSize: '400% auto',
                      backgroundPosition: '40% 70%',
                      filter: theme.soil[item.layerKey] || undefined,
                      imageRendering: 'pixelated',
                    }}
                  />
                ) : item.species.iconUrl ? (
                  <img src={item.species.iconUrl} alt="" className="h-full w-full object-contain drop-shadow-md" />
                ) : (
                  <span aria-hidden="true" className="text-3xl">{FALLBACK_ICON[selectedKind ?? 'FLORA']}</span>
                )}
              </GameWell>
              <div className="min-w-0">
                <h3 id="geo-item-title" className="break-words text-lg font-extrabold leading-tight text-[#2b2f45]">
                  {selectedName}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-[#2b2f45]">
                  <img
                    src={selectedDiscovered ? UI_SPRITES.checkGreen : UI_SPRITES.checkEmpty}
                    alt=""
                    className="h-5 w-5"
                  />
                  {selectedDiscovered ? t('discovered') : t('notDiscovered')}
                </p>
              </div>
            </div>

            <GameWell className="scroll-slim max-h-[min(60vh,28rem)] overflow-y-auto px-3 py-2 text-sm leading-relaxed">
              {!item.layerKey && item.regionalDescription && (
                <SkinFrame
                  skin={buttonPiece('yellow', 'rectangle', 'flat', 0.25)}
                  as="span"
                  className="mb-2 inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-extrabold uppercase"
                  style={{ color: ON_COLOR.yellow }}
                >
                  <span aria-hidden="true">📍</span>
                  {t('localFact')}
                </SkinFrame>
              )}
              <p>{selectedDescription}</p>
              {selectedSections.map((section) => (
                <div key={section.key} className="mt-3">
                  <p className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wide text-[#4a4f68]">
                    <span aria-hidden="true">{SECTION_ICON[section.key]}</span>
                    {t(`sections.${section.key}`)}
                  </p>
                  <p className="mt-0.5 text-[13px] leading-snug text-[#2b2f45]">{section.text}</p>
                </div>
              ))}
              {selectedReason && (
                <div className="mt-3 rounded-lg bg-[#e8f6e9] px-2.5 py-2 ring-1 ring-[#22c55e]/50">
                  <p className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wide text-[#166534]">
                    <span aria-hidden="true">🌏</span>
                    {t('whyHere')}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#2b2f45]">{vi ? selectedReason.reasonVi : selectedReason.reasonEn}</p>
                  <p className="mt-1 text-[13px] leading-snug text-[#2b2f45]">{vi ? selectedReason.factVi : selectedReason.factEn}</p>
                </div>
              )}
              {item.layerKey && (
                <p className="mt-2 text-xs font-semibold text-[#4a4f68]">
                  {t('depthLine', { range: depthRange(LAYERS.find((l) => l.key === item.layerKey)!) })}
                  {theme.region && ` · ${t('regionNote', { soil: t(`regions.${theme.region}.soil`) })}`}
                </p>
              )}
            </GameWell>
          </GamePanel>
        </div>
  );
}
