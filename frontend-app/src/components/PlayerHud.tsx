import { memo, useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import GameIcon from './HUD/skin/GameIcon';
import AvatarFrame from './shop/AvatarFrame';
import BadgePlate from './shop/BadgePlate';
import type { BadgeCode, FrameCode, HatCode } from '../services/shopApi';
import { playSfx, playUiSound } from '../utils/uiSound';
import { useGamePrefs } from '../utils/gamePrefs';
import TitleBadge from './titles/TitleBadge';
import type { TitleDef } from './titles/titleCatalog';
import { InkStamp, Plane, Postmark, Stickers, TicketPaper, WaxSeal } from './HUD/ticket/TicketArt';
import './HUD/ticket/ticket.css';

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
  /** Passport stamp progress; shows the wax seal (opens the passport) when set. */
  passport?: { count: number; total: number };
  onPassportClick?: () => void;
  /** Postage-stamp buttons under the ticket (lessons, mastery, advancements, discovery book). */
  books?: HudBookButton[];
  /** Paw Coins balance; shows the coin counter (opens the shop) when set. */
  coins?: number;
  /** Last coin gain, for the coin drop and "+N" (a new id replays it). */
  coinGain?: { id: number; amount: number } | null;
  onCoinsClick?: () => void;
  /** Avatar frame bought in the shop. */
  avatarFrame?: FrameCode | null;
  /** Worn hat. */
  avatarHat?: HatCode | null;
  /** Worn badge (title plate): shown instead of the title pill. */
  wornBadge?: BadgeCode | null;
  /** Dark paper, for the dark map style. */
  night?: boolean;
  /** Ambient loops (plane bob, shine, cloud...); off on the Low graphics tier. */
  ambient?: boolean;
  /** Countries discovered: one travel sticker each, up to five. */
  stickers?: number;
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

type Rank = 'bronze' | 'silver' | 'gold';
const rankOf = (level: number): Rank => (level >= 20 ? 'gold' : level >= 10 ? 'silver' : 'bronze');

/** Stamp ink per book; unknown keys fall back to grey. */
const STAMP_COLOURS: Record<string, string> = {
  learn: '#3f86c9', mastery: '#e8a531', advancements: '#8c55b8', discovery: '#3f9a6b', hint: '#e4574a', whisper: '#2a9d9d',
};
const STAMP_TILTS = [-5, 3, -2, 4, -4, 2];

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The player HUD on the globe as a boarding pass: passport photo, signature, XP as a flight path,
 * Paw Coins on the stub, travel stickers; the books are postage stamps below it and the passport
 * is a wax seal. Phones fold the stamps behind a luggage tag.
 */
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
  night = false,
  ambient = true,
  stickers = 0,
}: PlayerHudProps) {
  const { t } = useTranslation('game');
  const { t: tTitles } = useTranslation('titles');
  const { t: tPassport } = useTranslation('passport');
  const { t: tAvatar } = useTranslation('avatar');
  const { t: tShop } = useTranslation('shop');
  const stampsId = useId();
  // Animate unless the device asks for reduced motion, or always with Settings → "Always animate lessons and scenes".
  const { lessonMotion } = useGamePrefs();
  const motion = lessonMotion || !reducedMotion();

  const safeXp = Math.max(0, xp);
  const safeMaxXp = Math.max(1, maxXp);
  const progress = Math.min(1, safeXp / safeMaxXp);
  const xpLabel = t('hud.xp', { current: Math.round(safeXp), target: Math.round(safeMaxXp) });

  // ── Level up: the plane lands, LEVEL UP thuds down, the old ticket tears off and a new one prints.
  const [shownLevel, setShownLevel] = useState(level);
  const [phase, setPhase] = useState<'idle' | 'land' | 'tear'>('idle');
  const [printKey, setPrintKey] = useState(0);
  const mountedAt = useRef(0);
  useEffect(() => {
    mountedAt.current = performance.now();
  }, []);
  useEffect(() => {
    if (level === shownLevel) return;
    // Progress arriving just after the globe opens, a level going down, or motion off: no ceremony.
    if (level < shownLevel || !motion || performance.now() - mountedAt.current < 2000) {
      setShownLevel(level);
      return;
    }
    setPhase('land');
    const tear = setTimeout(() => setPhase('tear'), 1600);
    const reprint = setTimeout(() => {
      setShownLevel(level);
      setPhase('idle');
      setPrintKey((k) => k + 1);
    }, 2050);
    return () => {
      clearTimeout(tear);
      clearTimeout(reprint);
    };
  }, [level, shownLevel, motion]);
  const rank = rankOf(shownLevel);

  // ── Coins roll up to the new balance.
  const [shownCoins, setShownCoins] = useState(coins);
  const coinsFrom = useRef(coins);
  useEffect(() => {
    const from = coinsFrom.current;
    coinsFrom.current = coins;
    if (coins === undefined || from === undefined || from === coins || !motion) {
      setShownCoins(coins);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 700);
      setShownCoins(Math.round(from + (coins - from) * k));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [coins, motion]);

  // ── Stickers: ones earned since the last render pop in.
  const [stickerBase, setStickerBase] = useState(stickers);
  useEffect(() => {
    if (stickers === stickerBase) return;
    const id = setTimeout(() => setStickerBase(stickers), 600);
    return () => clearTimeout(id);
  }, [stickers, stickerBase]);

  // ── Stamp thud: squash, ink splash, stamp sound.
  const [thud, setThud] = useState<{ key: string; n: number } | null>(null);
  const [open, setOpen] = useState(false);

  const badge = wornBadge ? <BadgePlate code={wornBadge} height={24} /> : <TitleBadge title={title} size="sm" />;
  const badgeName = wornBadge ? tShop(`items.${wornBadge}.name`) : tTitles(`names.${title.id}`);
  const nameLength = [...name].length;
  const sigSize = nameLength > 14 ? 'tkt-xlong' : nameLength > 8 ? 'tkt-long' : '';
  const showSeal = !!(passport && onPassportClick && passport.total > 0);

  return (
    <div
      className={[
        'tkt-hud tkt-intro pointer-events-none fixed left-3 top-3 z-50 sm:left-6 sm:top-6',
        // lesson-motion: the global reduced-motion clamp in index.css lets these through when data-motion is on.
        motion ? 'tkt-motion lesson-motion' : '',
        night ? 'tkt-night' : '',
        ambient ? '' : 'tkt-calm',
      ].join(' ')}
      data-rank={rank}
    >
      <div
        key={printKey}
        role="group"
        aria-label={t('hud.aria', { name, level })}
        className={`tkt pointer-events-auto ${phase === 'tear' ? 'tkt-tearout' : 'tkt-print'}`}
      >
        <TicketPaper />
        <span className="tkt-band" aria-hidden="true"><Plane />{t('ticket.boardingPass')}</span>
        <span className="tkt-band tkt-band-stub" aria-hidden="true">{t('ticket.pawCoins')}</span>

        <div className="tkt-title">
          {onTitleClick ? (
            <button
              type="button"
              onClick={() => {
                playUiSound('click');
                onTitleClick();
              }}
              data-track="hud.titles"
              aria-label={`${badgeName} · ${tTitles('change')}`}
              className="rounded-full transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              {badge}
            </button>
          ) : (
            badge
          )}
        </div>

        {/* Passport photo (opens the avatar picker), taped on, with the explorer ink stamp. */}
        {(() => {
          const photo = (
            <AvatarFrame frame={avatarFrame} hat={avatarHat} size={50} thickness={3} radius={3}>
              <img src={avatarSrc} alt="" className="block h-[50px] w-[50px] bg-[#2b2f45] object-cover" />
            </AvatarFrame>
          );
          return onAvatarClick ? (
            <button
              type="button"
              onClick={() => {
                playUiSound('click');
                onAvatarClick();
              }}
              data-track="hud.avatar"
              aria-label={tAvatar('change')}
              title={tAvatar('change')}
              className="tkt-photo focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
            >
              {photo}
              <span className="tkt-tape" />
            </button>
          ) : (
            <div className="tkt-photo">{photo}<span className="tkt-tape" /></div>
          );
        })()}
        <InkStamp word={t('ticket.explorer')} />
        <span className="tkt-lv" aria-hidden="true">{shownLevel}</span>

        <div className="tkt-info">
          <h2 className={`tkt-sig ${sigSize}`} title={name}>
            <span>{name}</span>
            <svg viewBox="0 0 60 8" preserveAspectRatio="none" aria-hidden="true">
              <path d="M1 5 C12 1 20 8 32 4 S50 2 59 5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </h2>
          <div
            role="progressbar"
            aria-label={t('hud.xpLabel')}
            aria-valuemin={0}
            aria-valuemax={safeMaxXp}
            aria-valuenow={safeXp}
            aria-valuetext={xpLabel}
            className="tkt-route"
            style={{ '--p': phase === 'idle' ? progress : 1 } as CSSProperties}
          >
            <span className="tkt-route-line" />
            <span className="tkt-route-done" />
            <span className="tkt-route-dot" style={{ left: 4 }} />
            <span className="tkt-route-dot" style={{ right: 4 }} />
            <Plane className={`tkt-plane${phase === 'land' ? ' tkt-landing' : ''}`} />
          </div>
          <div className="tkt-routelab" aria-hidden="true">
            <span>{t('hud.lv')} {shownLevel}</span>
            <span>{xpLabel}</span>
            <span>{t('hud.lv')} {shownLevel + 1}</span>
          </div>
        </div>

        <Stickers count={stickers} fresh={stickerBase} />

        <div className="tkt-stub">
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
              className="tkt-coins focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <GameIcon name="pawCoin" size={24} />
              <span className="tabular-nums">{(shownCoins ?? coins).toLocaleString()}</span>
              {coinGain && coinGain.amount > 0 && (
                <span
                  key={coinGain.id}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-4 right-0 whitespace-nowrap text-sm font-black text-[#b45309] opacity-0 [text-shadow:0_1px_0_#fff] motion-safe:animate-coin-gain"
                >
                  +{coinGain.amount}
                </span>
              )}
            </button>
          )}
          <span className="tkt-barcode" aria-hidden="true" />
          <span className="tkt-coinlab" aria-hidden="true">{t(`ticket.rank.${rank}`)}</span>
        </div>

        {coinGain && coinGain.amount > 0 && (
          <span key={coinGain.id} aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <img
                key={i}
                src="/icons/game/pawCoin-64.png"
                alt=""
                className="tkt-coinfx"
                style={{ left: 280 + i * 6, animationDelay: `${i * 70}ms` }}
              />
            ))}
          </span>
        )}

        {phase !== 'idle' && <span className="tkt-lvlstamp" aria-hidden="true">{t('ticket.levelUp')}</span>}
      </div>

      <div className="mt-3 flex flex-wrap items-start gap-x-2 gap-y-3 pl-1.5">
        {books.length > 0 && (
          <button
            type="button"
            onClick={() => {
              playUiSound('click');
              setOpen((v) => !v);
            }}
            aria-expanded={open}
            aria-controls={stampsId}
            data-track="hud.stamps_toggle"
            className="tkt-tag pointer-events-auto inline-flex sm:hidden"
          >
            <GameIcon name="book" size={20} />
            {t('ticket.stamps')}
            <span aria-hidden="true">{open ? '▴' : '▾'}</span>
          </button>
        )}

        {showSeal && passport && (
          <button
            type="button"
            onClick={() => {
              playUiSound('click');
              onPassportClick?.();
            }}
            data-track="hud.passport"
            aria-label={tPassport('hudAria', { count: passport.count, total: passport.total })}
            title={tPassport('hudAria', { count: passport.count, total: passport.total })}
            className="tkt-seal pointer-events-auto order-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 sm:order-3 sm:-mr-8"
          >
            <WaxSeal count={passport.count} total={passport.total} />
          </button>
        )}

        {books.length > 0 && (
          <nav
            id={stampsId}
            aria-label={t('ticket.stamps')}
            className={`relative order-3 basis-full items-start gap-[7px] sm:order-2 sm:flex sm:basis-auto ${open ? 'tkt-unfold flex' : 'hidden'}`}
          >
            {books.map((book, i) => {
              const thudding = thud?.key === book.key;
              const colour = STAMP_COLOURS[book.key] ?? '#6b7280';
              return (
                <div key={book.key} className="tkt-stampwrap pointer-events-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setThud({ key: book.key, n: performance.now() });
                      playSfx('stamp', 0.35);
                      book.onClick();
                    }}
                    data-track={`hud.book.${book.key}`}
                    aria-label={book.label}
                    title={book.label}
                    className="tkt-stamp"
                    style={{ transform: `rotate(${STAMP_TILTS[i % STAMP_TILTS.length]}deg)` }}
                  >
                    <span
                      key={thudding ? thud.n : 0}
                      className={`tkt-stamp-art${thudding ? ' tkt-thud' : ''}`}
                      style={{ background: colour }}
                    >
                      {book.icon}
                    </span>
                  </button>
                  {thudding &&
                    Array.from({ length: 8 }, (_, d) => {
                      const a = (d / 8) * Math.PI * 2;
                      return (
                        <span
                          key={`${thud.n}-${d}`}
                          className="tkt-splash"
                          style={{ background: colour, '--dx': `${Math.cos(a) * 34}px`, '--dy': `${Math.sin(a) * 34}px` } as CSSProperties}
                        />
                      );
                    })}
                  {!!book.badge && book.badge > 0 && (
                    <span
                      aria-hidden="true"
                      className="tkt-badge absolute -right-1.5 -top-1.5 z-[3] flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-[#b91c1c] px-1 text-[11px] font-black leading-none text-white ring-2 ring-white"
                    >
                      {book.badge}
                    </span>
                  )}
                </div>
              );
            })}
            <Postmark city={t('ticket.postmark')} />
          </nav>
        )}
      </div>
    </div>
  );
});

export default PlayerHud;
