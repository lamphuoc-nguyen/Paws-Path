import logo from '../../assets/LOGO.svg';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDailyRewards } from '../../hooks/useDailyRewards';
import { useToast } from '../ui/Toast';
import type { DailyQuestCode } from '../../services/dailyApi';
import type { ProgressResponse } from '../../services/progressApi';
import DailyPanel from './daily/DailyPanel';
import DailyLoginModal from './daily/DailyLoginModal';
import TitleBadge from '../titles/TitleBadge';
import SkinFrame from './skin/SkinFrame';
import GameButton from './skin/GameButton';
import GamePanel, { GameWell } from './skin/GamePanel';
import { buttonPiece, UI_SPRITES } from './skin/uiSkin';
import GameIcon from './skin/GameIcon';
import type { TitleDef } from '../titles/titleCatalog';
import AvatarFrame from '../shop/AvatarFrame';
import BadgePlate from '../shop/BadgePlate';
import type { BadgeCode, FrameCode } from '../../services/shopApi';

interface GameLobbyOverlayProps {
  onPlayNow: () => void;
  username?: string;
  /** Avatar image (DiceBear data URI, see utils/avatar.ts). */
  avatarSrc: string;
  /** Opens the avatar picker. */
  onAvatarClick?: () => void;
  /** Paw Coins balance and the shop (the Shop tab opens it). */
  coins?: number;
  onOpenShop?: () => void;
  avatarFrame?: FrameCode | null;
  /** Worn badge (title plate): shown instead of the title pill. */
  wornBadge?: BadgeCode | null;
  /** Bumped when something outside the lobby changed the daily state (e.g. a shield bought). */
  dailyRefreshKey?: number;
  level?: number;
  /** Called with the new XP/level after a daily reward is claimed. */
  onProgress?: (progress: ProgressResponse) => void;
  /** Equipped title shown next to the profile; click opens the title gallery. */
  title?: TitleDef;
  onOpenTitles?: () => void;
  /** Opens Memory Trip, the map review game (the Memory Trip tab). */
  onOpenReview?: () => void;
  /** Opens Memory Quiz, the multiple-choice review (the Quiz tab). */
  onOpenQuiz?: () => void;
}

const LOGIN_PROMPT_KEY = 'pawpaths_daily_login_prompt';

export default function GameLobbyOverlay({ onPlayNow, username, avatarSrc, onAvatarClick, coins, onOpenShop, avatarFrame, wornBadge, dailyRefreshKey = 0, level, onProgress, title, onOpenTitles, onOpenReview, onOpenQuiz }: GameLobbyOverlayProps) {
  const { t: tTitles } = useTranslation('titles');
  const { t } = useTranslation('game');
  const { t: tAvatar } = useTranslation('avatar');
  const { t: tShop } = useTranslation('shop');
  const toast = useToast();
  const daily = useDailyRewards(onProgress);
  const [loginOpen, setLoginOpen] = useState(false);

  // Offer the login reward once per day when the lobby first shows it as claimable.
  useEffect(() => {
    const state = daily.state;
    if (!state?.login.canClaim) return;
    try {
      if (sessionStorage.getItem(LOGIN_PROMPT_KEY) === state.today) return;
      sessionStorage.setItem(LOGIN_PROMPT_KEY, state.today);
    } catch {
      // storage unavailable: still show the prompt
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoginOpen(true);
  }, [daily.state]);

  const { reload: reloadDaily, claimQuest: claimDailyQuest } = daily;
  const reloadSilently = useCallback(() => void reloadDaily(true), [reloadDaily]);
  useEffect(() => {
    if (dailyRefreshKey > 0) void reloadDaily(true);
  }, [dailyRefreshKey, reloadDaily]);

  const claimQuest = useCallback(
    (code: DailyQuestCode | 'BONUS') => {
      claimDailyQuest(code).catch(() => toast.error(t('daily.claimError')));
    },
    [claimDailyQuest, toast, t]
  );

  const navItems = [
    { key: 'single', active: true },
    { key: 'multi' },
    { key: 'party' },
    { key: 'review' },
    { key: 'quiz' },
    { key: 'community' },
    { key: 'shop' },
  ];
  const promo = t('lobby.promo', { returnObjects: true }) as string[];

  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex select-none flex-col font-sans">

      {/* ── TOP BAR: pack header strip ── */}
      <SkinFrame
        skin={buttonPiece('blue', 'rectangle', 'depth_flat')}
        className="pointer-events-auto mx-2 mt-2 flex min-h-[56px] items-center justify-between gap-3 px-3 sm:mx-4"
      >
        <img src={logo} alt="Paw & Paths" className="h-8 w-auto object-contain drop-shadow-[0_1px_0_rgba(0,0,0,0.3)]" />

        <nav aria-label={t('lobby.nav.label')} className="hidden items-center gap-1.5 xl:flex">
          {navItems.map((item) => {
            const shop = item.key === 'shop' && !!onOpenShop;
            const review = item.key === 'review' && !!onOpenReview;
            const quiz = item.key === 'quiz' && !!onOpenQuiz;
            const opens = shop || review || quiz;
            return (
            <GameButton
              key={item.key}
              size="sm"
              color={item.active ? 'yellow' : review || quiz ? 'green' : 'grey'}
              disabled={!item.active && !opens}
              aria-current={item.active ? 'page' : undefined}
              title={item.active || opens ? undefined : t('lobby.nav.comingSoon')}
              sound={opens}
              onClick={shop ? onOpenShop : review ? onOpenReview : quiz ? onOpenQuiz : undefined}
              className="min-w-[96px] whitespace-nowrap"
            >
              {t(`lobby.nav.${item.key}`)}
            </GameButton>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {title && onOpenTitles && (
            <button
              type="button"
              onClick={onOpenTitles}
              aria-label={`${wornBadge ? tShop(`items.${wornBadge}.name`) : tTitles(`names.${title.id}`)} · ${tTitles('change')}`}
              className="hidden rounded-full transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 sm:inline-flex"
            >
              {wornBadge ? <BadgePlate code={wornBadge} height={46} /> : <TitleBadge title={title} size="sm" />}
            </button>
          )}
          <SkinFrame skin="field" className="flex items-center gap-2 py-0.5 pl-0.5 pr-2" aria-label={t('lobby.profile')}>
            <AvatarFrame frame={avatarFrame} size={32} thickness={3} radius={8}>
              {onAvatarClick ? (
                <button
                  type="button"
                  onClick={onAvatarClick}
                  aria-label={tAvatar('change')}
                  title={tAvatar('change')}
                  className="block rounded-md transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                >
                  <img src={avatarSrc} alt="" className="h-8 w-8 rounded-md bg-[#2b2f45] object-cover" />
                </button>
              ) : (
                <img src={avatarSrc} alt="" className="block h-8 w-8 rounded-md bg-[#2b2f45] object-cover" />
              )}
            </AvatarFrame>
            <span className="max-w-[120px] truncate text-sm font-extrabold text-[#2b2f45]">{username || t('lobby.guest')}</span>
            <span className="relative flex h-8 w-8 items-center justify-center">
              <img src={UI_SPRITES.levelBadge} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full" />
              <span className="relative -mt-0.5 font-game text-sm text-[#5a3200]">{level || 1}</span>
            </span>
            {coins !== undefined && (
              <button
                type="button"
                onClick={onOpenShop}
                aria-label={tShop('hud', { count: coins })}
                title={tShop('hud', { count: coins })}
                className="inline-flex min-h-[28px] items-center gap-1 rounded-full bg-[#fff7d6] px-2 text-xs font-black tabular-nums text-[#7c4a03] ring-1 ring-[#f5b301] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <GameIcon name="pawCoin" size={18} />
                {coins.toLocaleString()}
              </button>
            )}
          </SkinFrame>
        </div>
      </SkinFrame>

      {/* ── MAIN GRID ── */}
      <div className="grid w-full flex-1 grid-cols-12 items-center gap-6 p-4 max-lg:pointer-events-auto max-lg:overflow-y-auto max-lg:overscroll-contain lg:p-8">

        {/* Left: subscription promo */}
        <GamePanel
          as="aside"
          title={t('lobby.promoTitle')}
          headerColor="yellow"
          className="pointer-events-auto col-span-12 self-center lg:col-span-3"
          bodyClassName="flex flex-col gap-3"
        >
          <SkinFrame skin="portrait" className="h-36 w-full overflow-hidden bg-[#2b2f45]">
            <img src="/images/lobby/lobby1.gif" alt="" className="h-full w-full object-cover" />
          </SkinFrame>
          <ul className="flex flex-col gap-1.5 text-sm font-semibold">
            {promo.map((line) => (
              <li key={line} className="flex items-center gap-2">
                <GameIcon name="checked" size={22} />
                {line}
              </li>
            ))}
          </ul>
          <GameButton color="green" className="w-full" onClick={() => (window.location.href = '/#pricing')}>
            {t('lobby.viewPlans')}
          </GameButton>
        </GamePanel>

        {/* Centre: globe space + hint */}
        <div className="col-span-12 flex h-full flex-col items-center justify-end gap-3 pb-6 lg:col-span-6">
          {(onOpenReview || onOpenQuiz) && (
            // The top nav only fits on wide screens: offer the review games here too.
            <div className="pointer-events-auto flex gap-2 xl:hidden">
              {onOpenReview && <GameButton color="green" onClick={onOpenReview}>{t('lobby.nav.review')}</GameButton>}
              {onOpenQuiz && <GameButton color="green" onClick={onOpenQuiz}>{t('lobby.nav.quiz')}</GameButton>}
            </div>
          )}
          <GameWell className="pointer-events-auto px-3 py-1 text-xs font-bold">{t('lobby.hint')}</GameWell>
        </div>

        {/* Right: daily login, daily quests & play */}
        <DailyPanel
          state={daily.state}
          loading={daily.loading}
          error={!!daily.error}
          claiming={daily.claiming}
          onRetry={() => void daily.reload()}
          onOpenLogin={() => setLoginOpen(true)}
          onClaimQuest={claimQuest}
          onNewDay={reloadSilently}
          onPlayNow={onPlayNow}
        />
      </div>

      {daily.state && (
        <DailyLoginModal
          open={loginOpen}
          state={daily.state}
          claiming={daily.claiming === 'LOGIN_DAY'}
          onClaim={daily.claimLogin}
          onClose={() => setLoginOpen(false)}
        />
      )}
    </div>
  );
}
