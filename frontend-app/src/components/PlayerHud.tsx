import { memo } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import PlayerHudProgressBar from './HUD/PlayerHudProgressBar';
import SkinFrame from './HUD/skin/SkinFrame';
import { UI_SPRITES } from './HUD/skin/uiSkin';
import GameIcon from './HUD/skin/GameIcon';
import AvatarFrame from './shop/AvatarFrame';
import BadgePlate from './shop/BadgePlate';
import type { BadgeCode, FrameCode } from '../services/shopApi';
import { playUiSound } from '../utils/uiSound';
import TitleBadge from './titles/TitleBadge';
import type { TitleDef } from './titles/titleCatalog';

export interface PlayerHudProps {
  name: string;
  /** Avatar image (DiceBear data URI, see utils/avatar.ts). */
  avatarSrc: string;
  /** Opens the avatar picker when the portrait is clicked. */
  onAvatarClick?: () => void;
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
  /** Icon buttons next to the passport (mastery, advancements, discovery book). */
  books?: HudBookButton[];
  /** Paw Coins balance; shows the coin counter (opens the shop) when set. */
  coins?: number;
  /** Last coin gain, for the floating "+N" (a new id replays it). */
  coinGain?: { id: number; amount: number } | null;
  onCoinsClick?: () => void;
  /** Avatar frame bought in the shop. */
  avatarFrame?: FrameCode | null;
  /** Worn badge (title plate): shown instead of the title pill. */
  wornBadge?: BadgeCode | null;
}

export interface HudBookButton {
  key: string;
  /** Accessible name and tooltip. */
  label: string;
  icon: ReactNode;
  /** Rewards ready to claim: shown as a red badge. */
  badge?: number;
  onClick: () => void;
}

const PlayerHud = memo(function PlayerHud({
  name,
  avatarSrc,
  onAvatarClick,
  level,
  xp,
  maxXp,
  title,
  onTitleClick,
  passport,
  onPassportClick,
  books = [],
  coins,
  coinGain,
  onCoinsClick,
  avatarFrame,
  wornBadge,
}: PlayerHudProps) {
  const { t } = useTranslation('game');
  const { t: tTitles } = useTranslation('titles');
  const { t: tPassport } = useTranslation('passport');
  const { t: tAvatar } = useTranslation('avatar');
  const { t: tShop } = useTranslation('shop');

  const safeXp = Math.max(0, xp);
  const safeMaxXp = Math.max(1, maxXp);
  const progressPercent = Math.min(100, (safeXp / safeMaxXp) * 100);

  const badge = wornBadge ? <BadgePlate code={wornBadge} height={46} /> : <TitleBadge title={title} size="sm" />;
  const badgeName = wornBadge ? tShop(`items.${wornBadge}.name`) : tTitles(`names.${title.id}`);

  return (
    <SkinFrame
      skin="panel"
      role="group"
      aria-label={t('hud.aria', { name, level })}
      className="fixed left-3 top-3 z-50 flex items-center gap-3 py-1.5 pl-1.5 pr-2.5 drop-shadow-[0_6px_16px_rgba(0,0,0,0.35)] sm:left-6 sm:top-6"
    >
      {/* Portrait: avatar in the pack's bordered frame, round level badge pinned below */}
      <div className="relative shrink-0">
        <AvatarFrame frame={avatarFrame} thickness={5} radius={12}>
        <SkinFrame skin="portrait" className="h-[76px] w-[76px] overflow-hidden bg-[#2b2f45]">
          {onAvatarClick ? (
            <button
              type="button"
              onClick={() => {
                playUiSound('click');
                onAvatarClick();
              }}
              aria-label={tAvatar('change')}
              title={tAvatar('change')}
              className="block h-full w-full transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-300"
            >
              <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
            </button>
          ) : (
            <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
          )}
        </SkinFrame>
        </AvatarFrame>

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
            aria-label={`${badgeName} · ${tTitles('change')}`}
            className="-ml-1 self-start rounded-full transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            {badge}
          </button>
        ) : (
          <span className="-ml-1 self-start">{badge}</span>
        )}

        <div className="flex items-center justify-between gap-2">
          <h2 className="max-w-[150px] truncate text-sm font-extrabold tracking-wide text-[#2b2f45]">
            {name}
          </h2>
          {coins !== undefined && (
            <button
              type="button"
              onClick={() => {
                playUiSound('click');
                onCoinsClick?.();
              }}
              aria-label={tShop('hud', { count: coins })}
              title={tShop('hud', { count: coins })}
              className="relative inline-flex min-h-[28px] items-center gap-1 rounded-full bg-[#fff7d6] px-2 text-xs font-black tabular-nums text-[#7c4a03] ring-1 ring-[#f5b301] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <GameIcon name="pawCoin" size={18} />
              {coins.toLocaleString()}
              {coinGain && (
                <span
                  key={coinGain.id}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-4 right-0 opacity-0 animate-coin-gain whitespace-nowrap text-sm font-black text-[#b45309] [text-shadow:0_1px_0_#fff]"
                >
                  +{coinGain.amount}
                </span>
              )}
            </button>
          )}
        </div>

        <PlayerHudProgressBar
          progressData={{
            currentLevel: level,
            totalXp: safeXp,
            xpRequiredForCurrentLevel: 0,
            xpRequiredForNextLevel: safeMaxXp,
          }}
        />

        {((passport && onPassportClick && passport.total > 0) || books.length > 0) && (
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
                <GameIcon name="pin" size={24} />
                <span className="tabular-nums">
                  {passport.count}/{passport.total}
                </span>
              </button>
            )}
            {books.map((book) => (
              <button
                key={book.key}
                type="button"
                onClick={() => {
                  playUiSound('click');
                  book.onClick();
                }}
                aria-label={book.label}
                title={book.label}
                className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-[#0b4f8a]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                {book.icon}
                {!!book.badge && book.badge > 0 && (
                  <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#b91c1c] px-1 text-[10px] font-black leading-none text-white motion-safe:animate-pulse">
                    {book.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </SkinFrame>
  );
});

export default PlayerHud;
