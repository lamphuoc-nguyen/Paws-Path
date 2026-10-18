import { memo } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import PlayerHudProgressBar from './HUD/PlayerHudProgressBar';
import SkinFrame from './HUD/skin/SkinFrame';
import { UI_SPRITES } from './HUD/skin/uiSkin';
import GameIcon from './HUD/skin/GameIcon';
import AvatarFrame from './shop/AvatarFrame';
import BadgePlate from './shop/BadgePlate';
import type { BadgeCode, FrameCode, HatCode } from '../services/shopApi';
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
  /** Worn hat. */
  avatarHat?: HatCode | null;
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
  avatarHat,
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
      className="fixed left-3 top-3 z-50 flex w-[min(360px,calc(100vw-24px))] flex-col gap-2.5 p-3 drop-shadow-[0_6px_16px_rgba(0,0,0,0.35)] sm:left-6 sm:top-6"
    >
      <div className="flex items-center gap-6">
        {/* Portrait: avatar in its frame, level badge on the corner */}
        <div className="relative ml-1 mt-1 shrink-0">
          <AvatarFrame frame={avatarFrame} hat={avatarHat} size={84} inset={9} thickness={5} radius={12}>
            <SkinFrame skin="portrait" className="h-[84px] w-[84px] overflow-hidden bg-[#2b2f45]">
              {onAvatarClick ? (
                <button
                  type="button"
                  onClick={() => {
                    playUiSound('click');
                    onAvatarClick();
                  }}
                  data-track="hud.avatar"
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

          <div className="absolute -bottom-2 -right-3 flex h-10 w-10 items-center justify-center drop-shadow-[0_2px_2px_rgba(0,0,0,0.3)]">
            <img src={UI_SPRITES.levelBadge} alt="" aria-hidden="true" width={40} height={40} className="absolute inset-0 h-full w-full" />
            {progressPercent > 90 && (
              <img src={UI_SPRITES.star} alt="" aria-hidden="true" className="absolute -right-2 -top-2 h-4 w-4 animate-twinkle" />
            )}
            <span className="relative -mt-1 font-game text-xl leading-none text-[#5a3200] [text-shadow:0_1px_0_rgba(255,255,255,0.6)]">{level}</span>
          </div>
        </div>

        {/* Title, name and coins */}
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          {onTitleClick ? (
            <button
              type="button"
              onClick={() => {
                playUiSound('click');
                onTitleClick();
              }}
              data-track="hud.titles"
              aria-label={`${badgeName} · ${tTitles('change')}`}
              className="-ml-1 max-w-full rounded-full transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              {badge}
            </button>
          ) : (
            <span className="-ml-1 max-w-full">{badge}</span>
          )}

          <h2 className="max-w-full truncate text-base font-extrabold tracking-wide text-[#2b2f45]">{name}</h2>

          {coins !== undefined && (
            <button
              type="button"
              onClick={() => {
                playUiSound('click');
                onCoinsClick?.();
              }}
              data-track="hud.coins"
              aria-label={tShop('hud', { count: coins })}
              title={tShop('hud', { count: coins })}
              className="relative inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-[#fff7d6] py-0.5 pl-1 pr-3 text-sm font-black tabular-nums text-[#7c4a03] ring-2 ring-[#f5b301] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
            >
              <GameIcon name="pawCoin" size={24} />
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
        <div className="flex flex-wrap items-center gap-1 border-t-2 border-dashed border-[#c7cbd6] pt-2">
          {passport && onPassportClick && passport.total > 0 && (
            <button
              type="button"
              onClick={() => {
                playUiSound('click');
                onPassportClick();
              }}
              data-track="hud.passport"
              aria-label={tPassport('hudAria', { count: passport.count, total: passport.total })}
              className="mr-auto inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-[#e3effb] pl-1 pr-2.5 text-sm font-extrabold text-[#0b4f8a] ring-1 ring-[#9cc3ea] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <GameIcon name="pin" size={28} />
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
              data-track={`hud.book.${book.key}`}
              aria-label={book.label}
              title={book.label}
              className="relative inline-flex h-10 w-[38px] items-center justify-center rounded-xl bg-white/70 ring-1 ring-[#c7cbd6] transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              {book.icon}
              {!!book.badge && book.badge > 0 && (
                <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#b91c1c] px-1 text-[11px] font-black leading-none text-white ring-2 ring-white motion-safe:animate-pulse">
                  {book.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </SkinFrame>
  );
});

export default PlayerHud;
