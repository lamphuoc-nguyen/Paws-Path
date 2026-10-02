import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import PlayerHudProgressBar from './HUD/PlayerHudProgressBar';
import PixelFrame from './HUD/pixel/PixelFrame';
import { PIXEL_SPRITES } from './HUD/pixel/pixelSkin';
import TitleBadge from './titles/TitleBadge';
import type { TitleDef } from './titles/titleCatalog';

export interface PlayerHudProps {
  name: string;
  avatarSeed?: string;
  avatarUrl?: string;
  level: number;
  xp: number;
  maxXp: number;
  /** Equipped title (see components/titles/titleCatalog.ts). */
  title: TitleDef;
  /** Opens the title gallery when the badge is clicked. */
  onTitleClick?: () => void;
}

const PlayerHud = memo(function PlayerHud({
  name,
  avatarSeed,
  avatarUrl,
  level,
  xp,
  maxXp,
  title,
  onTitleClick,
}: PlayerHudProps) {
  const { t } = useTranslation('game');
  const { t: tTitles } = useTranslation('titles');

  const safeXp = Math.max(0, xp);
  const safeMaxXp = Math.max(1, maxXp);
  const progressPercent = Math.min(100, (safeXp / safeMaxXp) * 100);

  const finalAvatarUrl = avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed || name}&backgroundColor=1e293b`;

  const badge = <TitleBadge title={title} size="sm" />;

  return (
    <PixelFrame
      skin="panel"
      role="group"
      aria-label={t('hud.aria', { name, level })}
      className="fixed left-3 top-3 z-50 flex items-center gap-3 pr-1 drop-shadow-[0_6px_0_rgba(27,21,48,0.45)] sm:left-6 sm:top-6"
    >
      {/* Portrait: avatar inside a gem-cornered frame, level badge pinned below */}
      <div className="relative shrink-0">
        <PixelFrame skin="portrait" className="h-[76px] w-[76px] bg-[#1e2647]">
          <img src={finalAvatarUrl} alt="" className="h-full w-full object-cover" />
        </PixelFrame>

        <div className="absolute -bottom-3 left-1/2 flex h-[34px] w-[34px] -translate-x-1/2 items-center justify-center">
          <img
            src={PIXEL_SPRITES.badge.src}
            alt=""
            aria-hidden="true"
            width={PIXEL_SPRITES.badge.width * 2}
            height={PIXEL_SPRITES.badge.height * 2}
            className="absolute inset-0 h-full w-full [image-rendering:pixelated]"
          />
          {progressPercent > 90 && (
            <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 h-2 w-2 animate-ping bg-[#ffe28a]" />
          )}
          <span className="relative font-pixel text-base font-bold leading-none text-[#1b1530]">{level}</span>
        </div>
      </div>

      {/* Title, name and XP */}
      <div className="flex min-w-[180px] flex-col gap-1">
        {onTitleClick ? (
          <button
            type="button"
            onClick={onTitleClick}
            aria-label={`${tTitles(`names.${title.id}`)} · ${tTitles('change')}`}
            className="-ml-1 self-start rounded-full transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            {badge}
          </button>
        ) : (
          <span className="-ml-1 self-start">{badge}</span>
        )}

        <h2 className="max-w-[220px] truncate text-sm font-bold tracking-wide text-white [text-shadow:1px_1px_0_#1b1530]">
          {name}
        </h2>

        <PlayerHudProgressBar
          progressData={{
            currentLevel: level,
            totalXp: safeXp,
            xpRequiredForCurrentLevel: 0,
            xpRequiredForNextLevel: safeMaxXp,
          }}
        />
      </div>
    </PixelFrame>
  );
});

export default PlayerHud;
