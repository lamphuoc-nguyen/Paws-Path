import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import PixelImg from './PixelImg';
import { DiscoveredBadge, GroundShadow, NameTag } from './CrossSectionBits';
import {
  animalSheet, ANIMAL_GRID, FALLBACK_ICON, FOCUS_RING, itemKey, PLANT_BOX, PLANT_GRID, PLANT_SIZE, speciesText,
  type GeoItem, type ItemClickHandler,
} from './crossSectionData';

// ─── Surface Life Overlay (Flora + Fauna) ──────────────────────────────────────

interface SurfaceLifeOverlayProps {
  lifeList: GeoItem[];
  discoveredItems: Set<string>;
  onLifeClick: ItemClickHandler;
}

/** Plants stand in a back row and sway from the base; animals stand in front of them. */
const SurfaceLifeOverlay = memo(function SurfaceLifeOverlay({ lifeList, discoveredItems, onLifeClick }: SurfaceLifeOverlayProps) {
  const { t, i18n } = useTranslation('geology');
  if (!lifeList || lifeList.length === 0) return null;
  const plants = lifeList.filter((item) => item.species.type === 'FLORA');
  const animals = lifeList.filter((item) => item.species.type !== 'FLORA');

  // Busy provinces shrink their plants so they share the width.
  const plantBox = `min(var(--plant), calc((100vw - 2rem) / ${Math.max(plants.length, 1)}))`;

  const lifeButton = (item: GeoItem, i: number, isFlora: boolean) => {
    const isDiscovered = discoveredItems.has(itemKey(item) ?? '');
    const name = speciesText(item, i18n.language).name;
    const size = PLANT_SIZE[item.species.name] ?? 'medium';
    const sheet = !isFlora && item.species.iconUrl ? animalSheet(item.species.iconUrl) : undefined;
    const glow = `filter transition-[filter] duration-200 ${
      isDiscovered ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'drop-shadow-lg group-hover:drop-shadow-[0_0_12px_rgba(134,239,172,0.8)]'
    }`;
    return (
      <button
        type="button"
        key={item.id || `${item.species.name}-${i}`}
        aria-label={t('itemLabel', { name, status: isDiscovered ? t('discovered') : t('notDiscovered') })}
        className={`group pointer-events-auto relative flex min-h-[44px] min-w-[44px] cursor-pointer flex-col items-center justify-end rounded-xl transition-transform hover:scale-110 ${isFlora ? PLANT_BOX[size] : ''} ${FOCUS_RING}`}
        onClick={(e) => {
          e.stopPropagation();
          onLifeClick(item, e);
        }}
      >
        <NameTag name={name} />
        {/* The art has transparent padding below the plant: the shadow sits at its visible base. */}
        <GroundShadow className={isFlora ? 'bottom-[9%] h-3 w-1/2' : 'bottom-[6%] h-2.5 w-3/4'} />
        <span
          className="relative block origin-bottom"
          style={{
            animation: isFlora
              ? `geo-sway ${4 + (i % 3)}s ease-in-out ${-i * 0.9}s infinite`
              : sheet
                ? undefined
                : `geo-breathe ${2.2 + (i % 3) * 0.4}s ease-in-out ${-i * 0.7}s infinite`,
          }}
        >
          {sheet ? (
            // Overflow clips the strip to one frame; steps() moves it a whole frame at a time.
            <span className={`block h-20 w-20 overflow-hidden md:h-28 md:w-28 ${glow}`}>
              <img
                src={sheet.src}
                alt=""
                draggable={false}
                className="block h-full max-w-none"
                style={{
                  width: `${sheet.frames * 100}%`,
                  imageRendering: 'pixelated',
                  animation: `geo-frames ${sheet.ms}ms steps(${sheet.frames}) ${-i * 0.6}s infinite`,
                }}
              />
            </span>
          ) : item.species.iconUrl ? (
            <PixelImg
              src={item.species.iconUrl}
              grid={isFlora ? PLANT_GRID[size] : ANIMAL_GRID}
              className={`object-contain ${glow} ${isFlora ? '' : 'h-20 w-20 md:h-28 md:w-28'}`}
              style={isFlora ? { width: plantBox, height: plantBox } : undefined}
              draggable={false}
            />
          ) : (
            <span
              aria-hidden="true"
              className={`${isFlora ? 'text-5xl md:text-7xl' : 'text-4xl md:text-5xl'} filter ${isDiscovered ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'drop-shadow-md'}`}
            >
              {isFlora ? FALLBACK_ICON.FLORA : FALLBACK_ICON.FAUNA}
            </span>
          )}
          {/* Plant art is padded: tick it near the base, where the plant actually is. */}
          {isDiscovered && <DiscoveredBadge className={isFlora ? 'bottom-[14%] right-[16%]' : '-right-2 -top-2'} />}
        </span>
      </button>
    );
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30">
      <div
        className="grid w-full translate-y-2 items-end justify-items-center px-4 sm:translate-y-4 sm:px-12"
        style={{ gridTemplateColumns: `repeat(${Math.max(plants.length, 1)}, minmax(0, 1fr))` }}
      >
        {plants.map((item, i) => lifeButton(item, i, true))}
      </div>
      {animals.length > 0 && (
        <div className="absolute inset-x-0 bottom-1 z-10 flex items-end justify-evenly px-8 sm:bottom-2 sm:px-24">
          {animals.map((item, i) => lifeButton(item, i, false))}
        </div>
      )}
    </div>
  );
});


export default SurfaceLifeOverlay;
