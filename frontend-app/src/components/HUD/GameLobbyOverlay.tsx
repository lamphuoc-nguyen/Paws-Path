import logo from '../../assets/LOGO.svg';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDailyRewards } from '../../hooks/useDailyRewards';
import { playSfx } from '../../utils/uiSound';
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
import type { BadgeCode, FrameCode, HatCode, PetCode } from '../../services/shopApi';
import { reviewProgressApi, type ReviewSummary } from '../../services/reviewProgressApi';
import { stickerApi, type StickerAlbum as Album } from '../../services/stickerApi';
import PawsCompanion from '../companion/PawsCompanion';
import StickerAlbum from '../review/StickerAlbum';
import EventCard from '../event/EventCard';
import EventPanel from '../event/EventPanel';
import WhatsNewPanel from '../news/WhatsNewPanel';
import { eventApi, type EventMissionCode, type GameEvent } from '../../services/eventApi';
import { markNewsSeen, unreadNewsCount } from '../../config/whatsNew';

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
  avatarHat?: HatCode | null;
  /** Accessory Paws (the companion) wears. */
  petAccessory?: PetCode | null;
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
  /** Opens the Learn panel (geology lessons). */
  onOpenLearn?: () => void;
  /** Bumped when a review game closes, so the "to review" counts refresh. */
  reviewRefreshKey?: number;
  /** Signed-in player: show the current event (Grand Opening...). */
  eventsEnabled?: boolean;
  /** Called after an event reward changed coins or worn items, so the shop state reloads. */
  onShopChanged?: () => void;
  /** Hold the popups that open by themselves (daily login, What's New), e.g. during the tutorial. */
  promptsPaused?: boolean;
  /** True while the Play Now biplane takeoff transition is fading the lobby out. */
  exiting?: boolean;
  /** True right as the Compass Iris reveals the lobby on return from the globe. */
  entering?: boolean;
}

/** Places/facts needed before the review games unlock (ReviewTripService/QuizService MIN). */
const REVIEW_MIN = 3;

/** Small count bubble on a lobby button ("9+" past nine). */
function DueBadge({ count, label }: { count: number; label: string }) {
  if (count <= 0) return null;
  return (
    <span
      aria-label={label}
      className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[11px] font-black leading-none text-white ring-2 ring-white"
    >
      {count > 9 ? '9+' : count}
    </span>
  );
}

const LOGIN_PROMPT_KEY = 'pawpaths_daily_login_prompt';

export default function GameLobbyOverlay({ onPlayNow, username, avatarSrc, onAvatarClick, coins, onOpenShop, avatarFrame, avatarHat, petAccessory, wornBadge, dailyRefreshKey = 0, level, onProgress, title, onOpenTitles, onOpenReview, onOpenQuiz, onOpenLearn, reviewRefreshKey = 0, eventsEnabled = false, onShopChanged, promptsPaused = false, exiting = false, entering = false }: GameLobbyOverlayProps) {
  const { t: tTitles } = useTranslation('titles');
  const { t } = useTranslation('game');
  const { t: tAvatar } = useTranslation('avatar');
  const { t: tShop } = useTranslation('shop');
  const { t: tEvent } = useTranslation('event');
  const { t: tNews } = useTranslation('news');
  const toast = useToast();
  const daily = useDailyRewards(onProgress);
  const [loginOpen, setLoginOpen] = useState(false);

  // What's New: unread posts get a dot; the panel opens by itself once, after the login reward.
  const [unreadNews, setUnreadNews] = useState(unreadNewsCount);
  const [newsOpen, setNewsOpen] = useState(false);
  const [newsUnreadAtOpen, setNewsUnreadAtOpen] = useState(0);
  const openNews = useCallback(() => {
    playSfx('bookOpen');
    setNewsUnreadAtOpen(unreadNewsCount());
    markNewsSeen();
    setUnreadNews(0);
    setNewsOpen(true);
  }, []);
  const [dailyChecked, setDailyChecked] = useState(false);

  // Offer the login reward once per day when the lobby first shows it as claimable.
  useEffect(() => {
    const state = daily.state;
    if (!state || promptsPaused) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDailyChecked(true);
    if (!state.login.canClaim) return;
    try {
      if (sessionStorage.getItem(LOGIN_PROMPT_KEY) === state.today) return;
      sessionStorage.setItem(LOGIN_PROMPT_KEY, state.today);
    } catch {
      // storage unavailable: still show the prompt
    }
    setLoginOpen(true);
  }, [daily.state, promptsPaused]);

  // Then (once the login prompt is closed, or when there is none) open What's New by itself, at
  // most once per visit, if there are unread posts.
  const newsPromptedRef = useRef(false);
  const dailySettled = dailyChecked || !!daily.error;
  useEffect(() => {
    if (!dailySettled || loginOpen || promptsPaused || newsPromptedRef.current) return;
    newsPromptedRef.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (unreadNewsCount() > 0) openNews();
  }, [dailySettled, loginOpen, promptsPaused, openNews]);

  // The current event (Grand Opening): missions, claims and the grand prize.
  const [event, setEvent] = useState<GameEvent | null>(null);
  const [eventOpen, setEventOpen] = useState(false);
  const [eventClaiming, setEventClaiming] = useState<string | null>(null);
  const loadEvent = useCallback(() => eventApi.current().then(setEvent, () => undefined), []);
  useEffect(() => {
    if (!eventsEnabled) return;
    let cancelled = false;
    eventApi.current()
      .then((e) => !cancelled && setEvent(e))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [eventsEnabled, reviewRefreshKey]);
  const eventReady = event
    ? event.missions.filter((m) => !m.claimed && m.progress >= m.target).length + (event.prize.claimable ? 1 : 0)
    : 0;
  const openEvent = useCallback(() => {
    playSfx('bookOpen');
    setEventOpen(true);
    void loadEvent();
  }, [loadEvent]);
  const claimEvent = async (code: EventMissionCode | 'PRIZE') => {
    if (!event || eventClaiming) return;
    setEventClaiming(code);
    try {
      const result = await eventApi.claim(event.code, code);
      setEvent(result.event);
      playSfx(result.itemCode ? 'medal' : 'reward', 0.5);
      toast.success(result.itemCode
        ? tEvent('toast.prize')
        : tEvent('toast.mission', { xp: result.xpAwarded, coins: result.coinsAwarded }));
      if (result.xpAwarded > 0) onProgress?.(result.progress);
      onShopChanged?.();
    } catch {
      playSfx('error', 0.4);
      toast.error(tEvent('claimError'));
      void loadEvent();
    } finally {
      setEventClaiming(null);
    }
  };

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

  // What's due for review (learned but not remembered lately), for the badges and the nudge.
  const [review, setReview] = useState<ReviewSummary | null>(null);
  const reviewEnabled = !!(onOpenReview || onOpenQuiz);
  useEffect(() => {
    if (!reviewEnabled) return;
    let cancelled = false;
    reviewProgressApi.mine()
      .then((s) => !cancelled && setReview(s))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [reviewEnabled, reviewRefreshKey]);
  // Sticker album and Paws (the companion grows with the album).
  const [album, setAlbum] = useState<Album | null>(null);
  const [albumError, setAlbumError] = useState(false);
  const [albumOpen, setAlbumOpen] = useState(false);
  const loadAlbum = useCallback(() => {
    setAlbumError(false);
    return stickerApi.album().then(setAlbum, () => setAlbumError(true));
  }, []);
  useEffect(() => {
    if (!reviewEnabled) return;
    let cancelled = false;
    stickerApi.album()
      .then((a) => !cancelled && setAlbum(a))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [reviewEnabled, reviewRefreshKey]);

  const placesDue = review && review.placesLearned >= REVIEW_MIN ? review.placesDue : 0;
  const thingsDue = review && review.thingsLearned >= REVIEW_MIN ? review.thingsDue : 0;
  const dueBadge = (key: string) =>
    key === 'review' ? <DueBadge count={placesDue} label={t('lobby.reviewNudge.badge', { count: placesDue })} />
      : key === 'quiz' ? <DueBadge count={thingsDue} label={t('lobby.reviewNudge.badge', { count: thingsDue })} />
        : null;

  const navItems = [
    { key: 'single', active: true },
    { key: 'multi' },
    { key: 'party' },
    { key: 'review' },
    { key: 'quiz' },
    { key: 'learn' },
    { key: 'community' },
    { key: 'shop' },
  ];
  const promo = t('lobby.promo', { returnObjects: true }) as string[];

  return (
    <div className={`pointer-events-none fixed inset-0 z-40 flex select-none flex-col font-sans ${exiting ? 'pft-essential pft-lobby-exit' : entering ? 'pft-essential tr-lobby-enter' : ''}`}>

      {/* ── TOP BAR: pack header strip ── */}
      <SkinFrame
        skin={buttonPiece('blue', 'rectangle', 'depth_flat')}
        className="pointer-events-auto mx-2 mt-2 flex min-h-[56px] items-center justify-between gap-2 px-2 sm:mx-4 sm:gap-3 sm:px-3"
      >
        <img src={logo} alt="Paw & Paths" className="hidden h-8 w-auto shrink-0 object-contain md:block drop-shadow-[0_1px_0_rgba(0,0,0,0.3)]" />

        <nav aria-label={t('lobby.nav.label')} className="hidden items-center gap-1.5 xl:flex">
          {navItems.map((item) => {
            const shop = item.key === 'shop' && !!onOpenShop;
            const review = item.key === 'review' && !!onOpenReview;
            const quiz = item.key === 'quiz' && !!onOpenQuiz;
            const learn = item.key === 'learn' && !!onOpenLearn;
            const opens = shop || review || quiz || learn;
            // "Coming soon" modes only fit next to the rest of the top bar on very wide screens.
            const comingSoon = !item.active && !opens;
            return (
            <GameButton
              key={item.key}
              size="sm"
              color={item.active ? 'yellow' : review || quiz || learn ? 'green' : 'grey'}
              disabled={comingSoon}
              aria-current={item.active ? 'page' : undefined}
              title={item.active || opens ? undefined : t('lobby.nav.comingSoon')}
              sound={opens}
              onClick={shop ? onOpenShop : review ? onOpenReview : quiz ? onOpenQuiz : learn ? onOpenLearn : undefined}
              data-tour={item.key === 'review' ? 'review' : undefined}
              data-track={`lobby.nav.${item.key}`}
              className={`relative min-w-[96px] whitespace-nowrap ${comingSoon ? 'hidden 2xl:inline-flex' : ''}`}
            >
              {t(`lobby.nav.${item.key}`)}
              {dueBadge(item.key)}
            </GameButton>
            );
          })}
        </nav>

        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          <GameButton
            size="sm"
            color="yellow"
            onClick={openNews}
            data-tour="news"
            data-track="lobby.news"
            aria-label={unreadNews > 0 ? tNews('openAria', { count: unreadNews }) : tNews('open')}
            icon={<GameIcon name="scroll" size={22} />}
            className="relative whitespace-nowrap !normal-case !tracking-normal max-md:!px-2"
          >
            <span className="hidden md:inline">{tNews('open')}</span>
            {unreadNews > 0 && (
              <span aria-hidden="true" className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full bg-[#ef4444] ring-2 ring-white motion-safe:animate-pulse" />
            )}
          </GameButton>
          {event && (
            // Phones: the event card is below the fold, so the top bar has a way in (tablets have room for the card).
            <GameButton
              size="sm"
              color="red"
              onClick={openEvent}
              data-track="lobby.event"
              aria-label={`${tEvent(`${event.code}.title`)} · ${tEvent('cardOpen')}`}
              icon={<GameIcon name="gift" size={22} />}
              className="relative max-md:!px-2 md:hidden"
            >
              {eventReady > 0 && (
                <span aria-hidden="true" className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full bg-[#22c55e] ring-2 ring-white motion-safe:animate-pulse" />
              )}
            </GameButton>
          )}
          {title && onOpenTitles && (
            <button
              type="button"
              onClick={onOpenTitles}
              data-track="lobby.titles"
              aria-label={`${wornBadge ? tShop(`items.${wornBadge}.name`) : tTitles(`names.${title.id}`)} · ${tTitles('change')}`}
              className="hidden rounded-full transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 sm:inline-flex"
            >
              {wornBadge ? <BadgePlate code={wornBadge} height={46} /> : <TitleBadge title={title} size="sm" />}
            </button>
          )}
          <SkinFrame skin="field" className="flex items-center gap-2 py-0.5 pl-0.5 pr-2" aria-label={t('lobby.profile')}>
            <AvatarFrame frame={avatarFrame} hat={avatarHat} size={32} thickness={3} radius={8}>
              {onAvatarClick ? (
                <button
                  type="button"
                  onClick={onAvatarClick}
                  data-track="lobby.avatar"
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
            <span className="hidden max-w-[120px] truncate text-sm sm:inline font-extrabold text-[#2b2f45]">{username || t('lobby.guest')}</span>
            <span className="relative flex h-8 w-8 items-center justify-center">
              <img src={UI_SPRITES.levelBadge} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full" />
              <span className="relative -mt-0.5 font-game text-sm text-[#5a3200]">{level || 1}</span>
            </span>
            {coins !== undefined && (
              <button
                type="button"
                onClick={onOpenShop}
                data-tour="coins"
                data-track="lobby.coins"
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
      {/* Phones: one column with the globe showing through the middle and Play at the bottom. */}
      <div className="grid w-full flex-1 grid-cols-12 items-center gap-6 p-4 max-lg:pointer-events-auto max-lg:overflow-y-auto max-lg:overscroll-contain max-md:flex max-md:flex-col max-md:items-stretch max-md:gap-3 max-md:p-3 lg:p-8">

        {/* Left: the current event, then the subscription promo */}
        <div className="scroll-slim pointer-events-auto col-span-12 flex flex-col gap-4 self-center max-md:self-stretch lg:col-span-3 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto">
        {/* Phones reach the event from the top bar. */}
        {event && <div className="max-md:hidden"><EventCard event={event} onOpen={openEvent} /></div>}
        <GamePanel
          as="aside"
          title={t('lobby.promoTitle')}
          headerColor="yellow"
          bodyClassName="flex flex-col gap-3"
        >
          <SkinFrame skin="portrait" className="h-36 w-full overflow-hidden bg-[#2b2f45] max-md:hidden [@media(max-height:760px)]:hidden">
            <img src="/images/lobby/lobby1.gif" alt="" className="h-full w-full object-cover" />
          </SkinFrame>
          <ul className="flex flex-col gap-1.5 text-sm font-semibold max-md:hidden">
            {promo.map((line) => (
              <li key={line} className="flex items-center gap-2">
                <GameIcon name="checked" size={22} />
                {line}
              </li>
            ))}
          </ul>
          <GameButton color="green" className="w-full" onClick={() => (window.location.href = '/#pricing')} data-track="lobby.view_plans">
            {t('lobby.viewPlans')}
          </GameButton>
        </GamePanel>
        </div>

        {/* Centre: globe space + hint */}
        <div className="col-span-12 flex h-full flex-col items-center justify-end gap-3 pb-6 max-md:mt-auto max-md:h-auto max-md:pb-0 lg:col-span-6">
          {(onOpenReview || onOpenQuiz || onOpenLearn) && (
            // The top nav only fits on wide screens: offer the review games and lessons here too.
            <div className="pointer-events-auto flex flex-wrap justify-center gap-2 xl:hidden" data-tour="review">
              {onOpenReview && <GameButton color="green" onClick={onOpenReview} data-track="lobby.nav.review" className="relative">{t('lobby.nav.review')}{dueBadge('review')}</GameButton>}
              {onOpenQuiz && <GameButton color="green" onClick={onOpenQuiz} data-track="lobby.nav.quiz" className="relative">{t('lobby.nav.quiz')}{dueBadge('quiz')}</GameButton>}
              {onOpenLearn && <GameButton color="green" onClick={onOpenLearn} data-track="lobby.nav.learn">{t('lobby.nav.learn')}</GameButton>}
            </div>
          )}
          {album && (
            <div className="pointer-events-auto flex items-end gap-3">
              <PawsCompanion companion={album.companion} accessory={petAccessory} size={92} />
              <GameButton
                color="yellow"
                onClick={() => {
                  playSfx('bookOpen');
                  setAlbumOpen(true);
                  void loadAlbum();
                }}
                data-track="lobby.album"
                className="relative mb-6"
              >
                {t('lobby.album', { earned: album.earned, total: album.total })}
              </GameButton>
            </div>
          )}
          {(placesDue > 0 || thingsDue > 0) && (
            // Spaced repetition nudge: open the game with the most to review.
            <button
              type="button"
              onClick={placesDue >= thingsDue ? onOpenReview : onOpenQuiz}
              data-track="lobby.review_nudge"
              className="pointer-events-auto rounded-xl transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 max-md:hidden"
            >
              <GameWell className="flex items-center gap-2 px-3 py-2 text-left text-sm font-bold motion-safe:animate-pop-in">
                <GameIcon name="book" size={26} />
                {placesDue >= thingsDue
                  ? t('lobby.reviewNudge.places', { count: placesDue })
                  : t('lobby.reviewNudge.things', { count: thingsDue })}
              </GameWell>
            </button>
          )}
          {/* Phones: the badges on Memory Trip / Quiz carry the review nudge, and Play needs no hint. */}
          <GameWell className="pointer-events-auto px-3 py-1 text-xs font-bold max-md:hidden">{t('lobby.hint')}</GameWell>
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

      {albumOpen && (
        <StickerAlbum
          open
          onClose={() => setAlbumOpen(false)}
          album={album}
          error={albumError}
          onRetry={() => void loadAlbum()}
          onOpenQuiz={onOpenQuiz}
          accessory={petAccessory}
        />
      )}

      {daily.state && (
        <DailyLoginModal
          open={loginOpen}
          state={daily.state}
          claiming={daily.claiming === 'LOGIN_DAY'}
          onClaim={daily.claimLogin}
          onClose={() => setLoginOpen(false)}
        />
      )}

      {event && eventOpen && (
        <EventPanel
          open
          onClose={() => setEventOpen(false)}
          event={event}
          claiming={eventClaiming}
          onClaim={(code) => void claimEvent(code)}
          onGo={{ play: onPlayNow, review: onOpenReview, quiz: onOpenQuiz }}
          avatarSrc={avatarSrc}
        />
      )}

      {newsOpen && (
        <WhatsNewPanel
          open
          onClose={() => setNewsOpen(false)}
          unread={newsUnreadAtOpen}
          actions={{
            event: event ? openEvent : undefined,
            quiz: onOpenQuiz,
            review: onOpenReview,
            album: album ? () => { setAlbumOpen(true); void loadAlbum(); } : undefined,
            play: onPlayNow,
          }}
        />
      )}
    </div>
  );
}
