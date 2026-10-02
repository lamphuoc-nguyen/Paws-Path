import { useTranslation } from 'react-i18next';

import { skinStyle } from './HUD/skin/SkinFrame';
import { UI_SKIN, UI_SPRITES } from './HUD/skin/uiSkin';
import type { UiSkinPiece } from './HUD/skin/uiSkin';

export interface ProvinceProgressMarkerProps {
  provinceName: string;
  discoveredCount: number;
  totalCount: number;
  onClick: () => void;
}

/** Mini XP-style bar: the pack's white field and yellow gloss bar, scaled down for map markers. */
const MINI_TRACK: UiSkinPiece = { ...UI_SKIN.barTrack, scale: 0.25 };
const MINI_FILL: UiSkinPiece = { ...UI_SKIN.barFill, scale: 0.15 };

export default function ProvinceProgressMarker({
  provinceName,
  discoveredCount,
  totalCount,
  onClick,
}: ProvinceProgressMarkerProps) {
  const { t } = useTranslation('geology');
  const isComplete = totalCount > 0 && discoveredCount === totalCount;

  // Safe calculation for progress percent
  const safeTotal = Math.max(1, totalCount);
  const safeDiscovered = Math.max(0, Math.min(discoveredCount, totalCount));
  const progressPercent = (safeDiscovered / safeTotal) * 100;

  const label = isComplete
    ? t('marker.labelComplete', { name: provinceName, total: safeTotal })
    : t('marker.label', { name: provinceName, found: safeDiscovered, total: safeTotal });

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="pointer-events-auto flex min-h-[44px] cursor-pointer items-center gap-1.5 pl-1 pr-1.5 text-[#2b2f45] drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)] transition-[transform,filter] hover:scale-105 hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80"
      style={skinStyle('panel')}
    >
      {/* Completion star: gold when every item is found, outline otherwise */}
      <img
        src={isComplete ? UI_SPRITES.star : UI_SPRITES.starOutline}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="h-5 w-5 shrink-0"
      />

      <span className="flex min-w-0 flex-col items-start gap-0.5" aria-hidden="true">
        <span className="max-w-[140px] truncate text-xs font-bold leading-tight tracking-wide">
          {provinceName}
        </span>
        {!isComplete && (
          <span className="flex items-center gap-1">
            <span className="relative block h-[12px] w-12" style={skinStyle(MINI_TRACK)}>
              {progressPercent > 0 && (
                <span
                  className="absolute inset-y-0 left-0 block transition-[width] duration-500 ease-out"
                  style={{ ...skinStyle(MINI_FILL), width: `${progressPercent}%`, minWidth: 6 }}
                />
              )}
            </span>
            <span className="font-game text-[10px] leading-none tabular-nums">
              {safeDiscovered}/{safeTotal}
            </span>
          </span>
        )}
      </span>
    </button>
  );
}
