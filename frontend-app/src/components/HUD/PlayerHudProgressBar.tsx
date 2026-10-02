import { useTranslation } from 'react-i18next';

import type { ProgressResponse } from '../../services/progressApi';
import { pixelFrameStyle } from './pixel/PixelFrame';
import { BAR_TRACK_INSET, PIXEL_SKINS } from './pixel/pixelSkin';

interface PlayerHudProgressBarProps {
  progressData: ProgressResponse;
}

/** Pixel-art XP bar: gold housing sprite with a segmented amber fill inside the track. */
export default function PlayerHudProgressBar({ progressData }: PlayerHudProgressBarProps) {
  const { t } = useTranslation('game');
  const {
    currentLevel,
    totalXp,
    xpRequiredForCurrentLevel,
    xpRequiredForNextLevel,
  } = progressData;

  // The backend returns -1 if the player has hit the maximum level cap
  const isMaxLevel = xpRequiredForNextLevel === -1;

  let progressPercentage = 100;
  let currentTierXp = 0;
  let nextTierXp = 0;

  if (!isMaxLevel) {
    currentTierXp = totalXp - xpRequiredForCurrentLevel;
    nextTierXp = xpRequiredForNextLevel - xpRequiredForCurrentLevel;

    // Bounds check to ensure rendering stays between 0 and 100 percent
    const rawPercentage = nextTierXp > 0 ? (currentTierXp / nextTierXp) * 100 : 0;
    progressPercentage = Math.min(Math.max(rawPercentage, 0), 100);
  }

  const { scale } = PIXEL_SKINS.bar;
  const inset = BAR_TRACK_INSET * scale;
  const label = isMaxLevel ? t('hud.max') : t('hud.xp', { current: currentTierXp, target: nextTierXp });

  return (
    <div className="flex w-full flex-col gap-1">
      <div className="flex items-end justify-between px-0.5 font-pixel leading-none">
        <span className="text-xs font-bold tracking-wide text-[#ffe28a] [text-shadow:1px_1px_0_#1b1530]">
          {t('hud.lv')} {currentLevel}
        </span>
        <span className="text-xs font-medium tracking-wide text-white [text-shadow:1px_1px_0_#1b1530]">{label}</span>
      </div>

      <div
        role="progressbar"
        aria-label={t('hud.xpLabel')}
        aria-valuemin={0}
        aria-valuemax={isMaxLevel ? 100 : nextTierXp}
        aria-valuenow={isMaxLevel ? 100 : currentTierXp}
        aria-valuetext={label}
        className="relative h-5 w-full"
      >
        {/* Housing sprite (decorative) */}
        <div aria-hidden="true" className="absolute inset-0" style={pixelFrameStyle('bar')} />

        {/* Fill, clipped to the sprite's inner track */}
        <div aria-hidden="true" className="absolute overflow-hidden" style={{ top: inset, bottom: inset, left: inset, right: inset }}>
          <div
            className="h-full transition-[width] duration-500 ease-out"
            style={{
              width: `${progressPercentage}%`,
              // 3 flat bands (highlight / body / shade) + dark 2px notches every 8px: reads as pixel blocks
              backgroundImage:
                'repeating-linear-gradient(90deg, transparent 0 6px, rgba(27,21,48,0.35) 6px 8px),' +
                'linear-gradient(180deg, #ffe28a 0 30%, #f2b33d 30% 75%, #b06a1f 75% 100%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
