import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import PlayerHudProgressBar from './HUD/PlayerHudProgressBar';
import SkinFrame from './HUD/skin/SkinFrame';
import { UI_SPRITES } from './HUD/skin/uiSkin';
import { playUiSound } from '../utils/uiSound';
import TitleBadge from './titles/TitleBadge';
import type { TitleDef } from './titles/titleCatalog';
import Medal from './mastery/Medal';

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
  /** Passport stamp progress; shows the passport button when set. */
  passport?: { count: number; total: number };
  onPassportClick?: () => void;
  /** Mastery rewards ready to claim; shows the mastery button when onMasteryClick is set. */
  masteryClaimable?: number;
  onMasteryClick?: () => void;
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
  passport,
  onPassportClick,
  masteryClaimable = 0,
  onMasteryClick,
}: PlayerHudProps) {
  const { t } = useTranslation('game');
  const { t: tTitles } = useTranslation('titles');
  const { t: tPassport } = useTranslation('passport');
  const { t: tMastery } = useTranslation('mastery');

  const safeXp = Math.max(0, xp);
  const safeMaxXp = Math.max(1, maxXp);
  const progressPercent = Math.min(100, (safeXp / safeMaxXp) * 100);

  const finalAvatarUrl = avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed || name}&backgroundColor=1e293b`;

  const badge = <TitleBadge title={title} size="sm" />;

  return (
    <SkinFrame
      skin="panel"
      role="group"
      aria-label={t('hud.aria', { name, level })}
      className="fixed left-3 top-3 z-50 flex items-center gap-3 py-1.5 pl-1.5 pr-2.5 drop-shadow-[0_6px_16px_rgba(0,0,0,0.35)] sm:left-6 sm:top-6"
    >
      {/* Portrait: avatar in the pack's bordered frame, round level badge pinned below */}
      <div className="relative shrink-0">
        <SkinFrame skin="portrait" className="h-[76px] w-[76px] overflow-hidden bg-[#2b2f45]">
          <img src={finalAvatarUrl} alt="" className="h-full w-full object-cover" />
        </SkinFrame>

        <div className="absolute -bottom-3 left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center">
          <img src={UI_SPRITES.levelBadge} alt="" aria-hidden="true" width={36} height={36} className="absolute inset-0 h-full w-full" />
          {progressPercent > 90 && (
            <img
              src={UI_SPRITES.star}
              alt=""
              aria-hidden="true"
              className="absolute -right-2 -top-2 h-4 w-4 animate-twinkle"
            />
          )}
          <span className="relative -mt-1 font-game text-lg leading-none text-[#5a3200] [text-shadow:0_1px_0_rgba(255,255,255,0.6)]">{level}</span>
        </div>
      </div>

      {/* Title, name and XP */}
      <div className="flex min-w-[180px] flex-col gap-1">
        {onTitleClick ? (
          <button
            type="button"
            onClick={() => {
              playUiSound('click');
              onTitleClick();
            }}
            aria-label={`${tTitles(`names.${title.id}`)} · ${tTitles('change')}`}
            className="-ml-1 self-start rounded-full transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            {badge}
          </button>
        ) : (
          <span className="-ml-1 self-start">{badge}</span>
        )}

        <h2 className="max-w-[220px] truncate text-sm font-extrabold tracking-wide text-[#2b2f45]">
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

        {((passport && onPassportClick && passport.total > 0) || onMasteryClick) && (
          <div className="-ml-0.5 flex items-center gap-1">
            {passport && onPassportClick && passport.total > 0 && (
              <button
                type="button"
                onClick={() => {
                  playUiSound('click');
                  onPassportClick();
                }}
                aria-label={tPassport('hudAria', { count: passport.count, total: passport.total })}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-1.5 text-xs font-extrabold text-[#0b4f8a] transition hover:bg-[#0b4f8a]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <img src="/images/passport/passport.svg" alt="" aria-hidden="true" width={22} height={22} />
                <span className="tabular-nums">
                  {passport.count}/{passport.total}
                </span>
              </button>
            )}
            {onMasteryClick && (
              <button
                type="button"
                onClick={() => {
                  playUiSound('click');
                  onMasteryClick();
                }}
                aria-label={masteryClaimable > 0 ? tMastery('openAriaClaimable', { count: masteryClaimable }) : tMastery('openAria')}
                className="relative inline-flex min-h-[32px] items-center gap-1 rounded-lg px-1.5 text-xs font-extrabold text-[#0b4f8a] transition hover:bg-[#0b4f8a]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <Medal tier={3} earned size={18} />
                {tMastery('open')}
                {masteryClaimable > 0 && (
                  <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#b91c1c] px-1 text-[10px] font-black leading-none text-white motion-safe:animate-pulse">
                    {masteryClaimable}
                  </span>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </SkinFrame>
  );
});

export default PlayerHud;
