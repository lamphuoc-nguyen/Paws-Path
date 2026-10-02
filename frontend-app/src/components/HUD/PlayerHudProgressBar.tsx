import { useTranslation } from 'react-i18next';

import type { ProgressResponse } from '../../services/progressApi';
import GameIcon from './skin/GameIcon';
import SkinFrame, { skinStyle } from './skin/SkinFrame';

interface PlayerHudProgressBarProps {
  progressData: ProgressResponse;
}

/** XP bar from the UI pack: white input field as the track, glossy yellow bar as the fill. */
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

  const label = isMaxLevel ? t('hud.max') : t('hud.xp', { current: currentTierXp, target: nextTierXp });

  return (
    <div className="flex w-full flex-col gap-1">
      <div className="flex items-end justify-between px-0.5 leading-none">
        <span className="font-game text-xs text-[#9a4a06]">
          {t('hud.lv')} {currentLevel}
        </span>
        {/* Inter, not Kenney Future: in that font "XP" reads as "HP" and 5 looks like S */}
        <span className="inline-flex items-center gap-0.5 text-xs font-bold tabular-nums text-[#3b3f58]">
          {!isMaxLevel && <GameIcon name="xp" size={14} />}
          {label}
        </span>
      </div>

      <SkinFrame
        skin="barTrack"
        role="progressbar"
        aria-label={t('hud.xpLabel')}
        aria-valuemin={0}
        aria-valuemax={isMaxLevel ? 100 : nextTierXp}
        aria-valuenow={isMaxLevel ? 100 : currentTierXp}
        aria-valuetext={label}
        className="relative h-[26px] w-full"
      >
        {progressPercentage > 0 && (
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 transition-[width] duration-500 ease-out"
            style={{ ...skinStyle('barFill'), width: `${progressPercentage}%`, minWidth: 8 }}
          />
        )}
      </SkinFrame>
    </div>
  );
}
