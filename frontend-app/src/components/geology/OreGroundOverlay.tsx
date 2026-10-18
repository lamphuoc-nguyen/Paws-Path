import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import PixelImg from './PixelImg';
import { DiscoveredBadge, NameTag } from './CrossSectionBits';
import { FALLBACK_ICON, FOCUS_RING, itemKey, ORE_GRID, speciesText, type GeoItem, type ItemClickHandler } from './crossSectionData';

// ─── Ore Ground Overlay ───────────────────────────────────────────────────────

interface OreGroundOverlayProps {
  minerals: GeoItem[];
  discoveredItems: Set<string>;
  /** Found during this visit: plays the dig-up animation once. */
  justFound: Set<string>;
  onOreClick: ItemClickHandler;
}

/** Space kept free for the layer labels (left) and the depth ruler (right). */
const ORE_LEFT = 'max(220px, 40%)';
const ORE_RIGHT = '72px';

/**
 * Minerals buried in the parent material and bedrock: dark shapes with a sparkle until found,
 * then dug up in colour. Each gets its own slice of the width so they never pile up or cover a label.
 */
const OreGroundOverlay = memo(function OreGroundOverlay({ minerals, discoveredItems, justFound, onOreClick }: OreGroundOverlayProps) {
  const { t, i18n } = useTranslation('geology');
  const positions = useMemo(() => {
    return minerals.map((item, i) => {
      const seed = (item.id || item.species.name).split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
      const rand = (offset: number) => {
        const x = Math.sin(seed + offset) * 10000;
        return x - Math.floor(x);
      };
      const slot = (i + 0.5 + (rand(2) - 0.5) * 0.5) / minerals.length;
      return {
        top: 57 + rand(1) * 36,
        left: `calc(${ORE_LEFT} + (100% - ${ORE_LEFT} - ${ORE_RIGHT}) * ${slot.toFixed(3)})`,
        rotate: rand(3) * 24 - 12,
        size: 46 + rand(4) * 18,
      };
    });
  }, [minerals]);

  if (!minerals || minerals.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {minerals.map((item, i) => {
        const pos = positions[i];
        const key = itemKey(item) ?? '';
        const isDiscovered = discoveredItems.has(key);
        const name = speciesText(item, i18n.language).name;

        return (
          <button
            type="button"
            key={item.id || i}
            aria-label={t('itemLabel', { name, status: isDiscovered ? t('discovered') : t('notDiscovered') })}
            className={`group pointer-events-auto absolute flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl transition-transform hover:scale-110 ${FOCUS_RING}`}
            style={{ top: `${pos.top}%`, left: pos.left, transform: `translate(-50%, -50%) rotate(${pos.rotate}deg)` }}
            onClick={(e) => {
              e.stopPropagation();
              onOreClick(item, e);
            }}
          >
            {isDiscovered && <NameTag name={name} offset="-top-9" />}

            <span className={`relative block ${justFound.has(key) ? 'geo-dig-up' : ''}`}>
              {item.species.iconUrl ? (
                <PixelImg
                  src={item.species.iconUrl}
                  grid={ORE_GRID}
                  style={{ width: pos.size, height: pos.size }}
                  className={`object-contain transition-[filter] duration-300 ${
                    isDiscovered
                      ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                      : 'opacity-80 [filter:brightness(0.15)_saturate(0)] group-hover:[filter:brightness(0.35)_saturate(0)_drop-shadow(0_0_8px_rgba(251,191,36,0.8))]'
                  }`}
                  draggable={false}
                />
              ) : (
                <span aria-hidden="true" className={`text-3xl ${isDiscovered ? '' : 'opacity-60 grayscale'}`}>
                  {FALLBACK_ICON.MINERAL}
                </span>
              )}
              {isDiscovered ? (
                <DiscoveredBadge size={20} />
              ) : (
                // Something is buried here.
                <span aria-hidden="true" className="geo-twinkle absolute -right-1 -top-2 text-lg leading-none text-[#fde68a] drop-shadow-[0_0_4px_rgba(253,230,138,0.9)]">
                  ✦
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
});


export default OreGroundOverlay;
