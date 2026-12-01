import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { isAxiosError } from 'axios';
import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import GameIcon from '../HUD/skin/GameIcon';
import SkinFrame from '../HUD/skin/SkinFrame';
import { MAI_CHIBI } from '../HUD/skin/uiSkin';
import type { MaiExpression } from '../HUD/skin/uiSkin';
import { useGamePrefs } from '../../utils/gamePrefs';
import { playSfx, playUiSound } from '../../utils/uiSound';
import { GLOBE_BACKGROUNDS } from '../../config/globeBackgrounds';
import type { BackgroundCode, BadgeCode, FrameCode, HatCode, PetCode, ShopItem, ShopItemCode, ShopSlot, ShopState } from '../../services/shopApi';
import AvatarFrame from './AvatarFrame';
import { PawsArt } from '../companion/PawsCompanion';
import BadgePlate from './BadgePlate';
import {
    EquippedSealSvg,
    HelperArtSvg,
    ShopCabinetFrame,
    ShopCloseStud,
    ShopTabIconSvg,
    SpinningPawCoinSvg,
} from './bazaar/ShopBazaarArt';
import './bazaar/shopBazaar.css';

type Tab = 'helpers' | 'badges' | 'frames' | 'hats' | 'pets' | 'backgrounds';
const TABS: Tab[] = ['helpers', 'badges', 'frames', 'hats', 'pets', 'backgrounds'];

const MAI_MOODS: readonly MaiExpression[] = ['starry', 'cheer', 'amazed', 'smile', 'cozy'];
const COIN_SPARKS: ReadonlyArray<{ dx: string; dy: string }> = [
    { dx: '-28px', dy: '-22px' },
    { dx: '28px', dy: '-20px' },
    { dx: '-34px', dy: '4px' },
    { dx: '34px', dy: '6px' },
    { dx: '-16px', dy: '-30px' },
    { dx: '18px', dy: '-28px' },
];

const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type Props = {
    open: boolean;
    onClose: () => void;
    state: ShopState | null;
    avatarSrc: string;
    onBuy: (code: ShopItemCode) => Promise<unknown>;
    onEquip: (slot: ShopSlot, code: ShopItemCode | null) => Promise<unknown>;
    /** Uses a helper on the globe (closes the shop and flies there); absent outside the globe. */
    onUseHelper?: (code: 'SPARKLE_HINT' | 'WONDER_WHISPER') => void;
};

/** Paw Coins amount with the coin icon. */
export function Coins({ amount, size = 18, className = '' }: { amount: number; size?: number; className?: string }) {
    return (
        <span className={`inline-flex items-center gap-1 font-black tabular-nums ${className}`}>
            <GameIcon name="pawCoin" size={size} />
            {amount.toLocaleString()}
        </span>
    );
}

/**
 * The Paw Coins Explorer Bazaar (`ShopPanel.tsx`):
 *   - Mahogany & Riveted Brass Bazaar Cabinet sized cleanly at `max-w-3xl` / `max-h-[86vh]`
 *   - Sapphire-Gold Treasury Banner with interactive spinning Paw Coin & Mai shopkeeper
 *   - 6 bespoke Brass Category Tabs (Helpers, Badges/Titles, Frames, Hats, Paws, Skies)
 *   - Showcases our brand-new handcrafted bilingual SVG Explorer Title Crests (`BadgePlate`)
 */
export default function ShopPanel({ open, onClose, state, avatarSrc, onBuy, onEquip, onUseHelper }: Props) {
    const { t } = useTranslation('shop');
    const { lessonMotion } = useGamePrefs();
    const motion = lessonMotion || !reducedMotion();

    const [tab, setTab] = useState<Tab>('helpers');
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [coinPulse, setCoinPulse] = useState(0);
    const [maiMoodIdx, setMaiMoodIdx] = useState(0);
    const [maiJump, setMaiJump] = useState(0);

    // Esc closes the Bazaar cleanly.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                playSfx('popupClose', 0.35);
                onClose();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;

    const run = async (key: string, action: () => Promise<unknown>, sfx: 'reward' | 'pop' = 'reward') => {
        setBusy(key);
        setError(null);
        try {
            await action();
            playSfx(sfx, 0.5);
            if (sfx === 'reward') setCoinPulse((c) => c + 1);
        } catch (e) {
            playSfx('error', 0.4);
            const status = isAxiosError(e) ? e.response?.status : undefined;
            setError(status === 400 || status === 409 ? t('errors.cant') : t('errors.generic'));
        } finally {
            setBusy(null);
        }
    };

    const balance = state?.balance ?? 0;
    const items = (kind: ShopItem['kind']) => state?.items.filter((i) => i.kind === kind) ?? [];

    const buyButton = (item: ShopItem, full = false) => (
        <button
            type="button"
            disabled={busy !== null || full || balance < item.price}
            onClick={() => void run(item.code, () => onBuy(item.code))}
            aria-label={t('buyAria', { name: t(`items.${item.code}.name`), price: item.price })}
            className="sb-btn sb-btn-gold"
        >
            {busy === item.code ? (
                <Loader2 size={15} aria-hidden="true" className="animate-spin" />
            ) : (
                <Coins amount={item.price} size={16} />
            )}
        </button>
    );

    /** Buy / Wear / Take off for a wearable. */
    const wearControls = (slot: ShopSlot, item: ShopItem) => {
        if (item.owned === 0) return buyButton(item);
        return item.equipped ? (
            <button
                type="button"
                disabled={busy !== null}
                onClick={() => void run(item.code, () => onEquip(slot, null), 'pop')}
                className="sb-btn sb-btn-parchment"
            >
                {busy === item.code && <Loader2 size={14} aria-hidden="true" className="animate-spin" />}
                <span>{t('takeOff')}</span>
            </button>
        ) : (
            <button
                type="button"
                disabled={busy !== null}
                onClick={() => void run(item.code, () => onEquip(slot, item.code), 'pop')}
                className="sb-btn sb-btn-emerald"
            >
                {busy === item.code && <Loader2 size={14} aria-hidden="true" className="animate-spin" />}
                <span>{t('wear')}</span>
            </button>
        );
    };

    const card = (key: string, children: ReactNode, worn = false) => (
        <li key={key} data-worn={worn ? 'true' : undefined} className="sb-item-card">
            {worn && (
                <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full border border-emerald-700 bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-900 shadow-sm">
                    <EquippedSealSvg size={14} />
                    <span>{t('wearing')}</span>
                </span>
            )}
            {children}
        </li>
    );

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="shop-bazaar-title"
            className={`sb-root fixed inset-0 z-50 flex items-center justify-center bg-[#091224]/70 p-2.5 backdrop-blur-[3px] sm:p-4 ${motion ? 'sb-motion' : ''}`}
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) {
                    playSfx('popupClose', 0.35);
                    onClose();
                }
            }}
        >
            <div className="sb-cabinet sb-cabinet-enter flex max-h-[88vh] w-full max-w-3xl flex-col">
                <ShopCabinetFrame />

                {/* ── 1. Bazaar Brass Header & Close Stud ── */}
                <header className="relative z-[2] mb-2.5 flex items-center justify-between gap-2">
                    <div className="sb-nameplate">
                        <GameIcon name="pawCoin" size={22} />
                        <h2 id="shop-bazaar-title" className="font-display text-sm font-extrabold uppercase tracking-wider sm:text-base">
                            {t('title')}
                        </h2>
                    </div>

                    <button
                        type="button"
                        aria-label={t('close', { defaultValue: 'Close' })}
                        onClick={() => {
                            playSfx('popupClose', 0.35);
                            onClose();
                        }}
                        className="sb-stud-btn border-0 bg-transparent p-0"
                    >
                        <ShopCloseStud size={38} />
                    </button>
                </header>

                {/* ── 2. Scrollable Bazaar Interior ── */}
                <div className="relative z-[2] flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-0.5">
                    {/* Sapphire-Gold Treasury Balance Banner */}
                    <section className="sb-treasury flex flex-col items-center justify-between gap-3 sm:flex-row">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    playSfx('pop', 0.35);
                                    setCoinPulse((c) => c + 1);
                                }}
                                aria-label={t('balance')}
                                className="relative cursor-pointer rounded-full border-0 bg-transparent p-0 transition hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                            >
                                <SpinningPawCoinSvg size={54} pulseKey={coinPulse} />
                                {coinPulse > 0 && (
                                    <span key={coinPulse} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2">
                                        {COIN_SPARKS.map((v, idx) => (
                                            <span
                                                key={idx}
                                                className="sb-splash-dot"
                                                style={{ '--dx': v.dx, '--dy': v.dy, background: idx % 2 === 0 ? '#fde047' : '#38bdf8' } as CSSProperties}
                                            />
                                        ))}
                                    </span>
                                )}
                            </button>
                            <div>
                                <p className="font-display text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                                    {t('balance')}
                                </p>
                                <p className="font-display text-2xl font-black leading-tight text-white tabular-nums sm:text-3xl">
                                    {balance.toLocaleString()}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5 sm:max-w-[23rem]">
                            <p className="text-center text-xs font-medium leading-snug text-amber-100/95 sm:text-right">
                                {t('howToEarn')}
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    playUiSound('click');
                                    setMaiMoodIdx((m) => (m + 1) % MAI_MOODS.length);
                                    setMaiJump((j) => j + 1);
                                }}
                                aria-label={t('title')}
                                className="sb-mai-locket hidden sm:flex"
                            >
                                <img
                                    key={maiJump}
                                    src={MAI_CHIBI[MAI_MOODS[maiMoodIdx]]}
                                    alt=""
                                    aria-hidden="true"
                                    className={`h-12 w-12 object-contain ${maiJump > 0 ? 'sb-mai-hop' : 'sb-mai-bob'}`}
                                />
                            </button>
                        </div>
                    </section>

                    {/* 6 Bespoke Brass Category Tabs */}
                    <div role="tablist" aria-label={t('title')} className="sb-tabs">
                        {TABS.map((id) => (
                            <button
                                key={id}
                                type="button"
                                role="tab"
                                id={`shop-tab-${id}`}
                                aria-selected={tab === id}
                                aria-controls="shop-tabpanel"
                                onClick={() => {
                                    playUiSound('click');
                                    setTab(id);
                                }}
                                className="sb-tab"
                            >
                                <ShopTabIconSvg tab={id} size={16} />
                                <span className="truncate">{t(`tabs.${id}`)}</span>
                            </button>
                        ))}
                    </div>

                    {!state && (
                        <p role="status" className="py-6 text-center text-sm font-bold text-[#653e14]">
                            {t('loading')}
                        </p>
                    )}
                    {error && (
                        <p role="alert" className="rounded-xl border-2 border-red-400 bg-red-50 px-3 py-2 text-sm font-bold text-red-900">
                            {error}
                        </p>
                    )}

                    {/* Active Category Shelf */}
                    <div role="tabpanel" id="shop-tabpanel" aria-labelledby={`shop-tab-${tab}`} className="flex flex-col gap-3">
                        {tab === 'helpers' && (
                            <ul className="grid gap-2.5 sm:grid-cols-2">
                                {items('HELPER').map((item) => {
                                    const usable = (item.code === 'SPARKLE_HINT' || item.code === 'WONDER_WHISPER') && item.owned > 0 && onUseHelper;
                                    return (
                                        <li
                                            key={item.code}
                                            className="flex items-center gap-3 rounded-2xl border-2 border-[#c49752] bg-gradient-to-b from-[#fffef9] to-[#f6e8c8] px-3 py-2.5 shadow-sm"
                                        >
                                            <HelperArtSvg code={item.code} size={46} />
                                            <div className="min-w-0 flex-1">
                                                <p className="font-display text-sm font-extrabold text-[#2c1706]">{t(`items.${item.code}.name`)}</p>
                                                <p className="mt-0.5 text-xs font-medium leading-snug text-[#5c3914]">{t(`items.${item.code}.desc`)}</p>
                                                <p className="mt-1 text-xs font-extrabold text-[#0369a1]">{t('owned', { count: item.owned, max: item.maxOwned })}</p>
                                            </div>
                                            <div className="flex shrink-0 flex-col items-end gap-1.5">
                                                {buyButton(item, item.owned >= item.maxOwned)}
                                                {usable && (
                                                    <button
                                                        type="button"
                                                        disabled={busy !== null}
                                                        onClick={() => onUseHelper(item.code as 'SPARKLE_HINT' | 'WONDER_WHISPER')}
                                                        className="sb-btn sb-btn-cobalt"
                                                    >
                                                        {t('use')}
                                                    </button>
                                                )}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}

                        {tab === 'badges' && (
                            <>
                                <p className="rounded-xl border border-[#cfa766] bg-[#fffaf0] px-3 py-2 text-xs font-semibold leading-snug text-[#5c3914]">
                                    {t('badgesIntro')}
                                </p>

                                {/* 8 Brand-New Shop Explorer Titles */}
                                <section aria-labelledby="shop-fun-badges">
                                    <h3 id="shop-fun-badges" className="mb-2 font-display text-xs font-black uppercase tracking-wider text-[#653e14]">
                                        ★ {t('funBadges')}
                                    </h3>
                                    <ul className="grid gap-2.5 sm:grid-cols-2">
                                        {items('BADGE').map((item) =>
                                            card(
                                                item.code,
                                                <>
                                                    <div className="flex min-h-[54px] w-full items-center justify-center pt-1">
                                                        <BadgePlate code={item.code as BadgeCode} height={46} alt={t(`items.${item.code}.name`)} />
                                                    </div>
                                                    {wearControls('BADGE', item)}
                                                </>,
                                                item.equipped
                                            )
                                        )}
                                    </ul>
                                </section>

                                {/* 16 Earned Geology & Earth-Science Titles */}
                                <section aria-labelledby="shop-geo-badges">
                                    <h3 id="shop-geo-badges" className="mb-2 font-display text-xs font-black uppercase tracking-wider text-[#653e14]">
                                        ★ {t('geologyBadges')}
                                    </h3>
                                    <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                        {(state?.geologyBadges ?? []).map((b) =>
                                            card(
                                                b.code,
                                                <>
                                                    <div className="flex min-h-[52px] w-full items-center justify-center pt-1">
                                                        <BadgePlate code={b.code} height={44} locked={!b.unlocked} alt={t(`items.${b.code}.name`)} />
                                                    </div>
                                                    {b.unlocked ? (
                                                        b.equipped ? (
                                                            <button
                                                                type="button"
                                                                disabled={busy !== null}
                                                                onClick={() => void run(b.code, () => onEquip('BADGE', null), 'pop')}
                                                                className="sb-btn sb-btn-parchment"
                                                            >
                                                                {t('takeOff')}
                                                            </button>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                disabled={busy !== null}
                                                                onClick={() => void run(b.code, () => onEquip('BADGE', b.code), 'pop')}
                                                                className="sb-btn sb-btn-emerald"
                                                            >
                                                                {t('wear')}
                                                            </button>
                                                        )
                                                    ) : (
                                                        <div className="w-full px-1">
                                                            <p className="text-xs font-medium leading-snug text-[#5c3914]">{t(`badgeHow.${b.code}`)}</p>
                                                            <div
                                                                role="progressbar"
                                                                aria-label={t(`items.${b.code}.name`)}
                                                                aria-valuemin={0}
                                                                aria-valuemax={b.target}
                                                                aria-valuenow={b.value}
                                                                className="mt-1.5 h-2.5 overflow-hidden rounded-full border border-[#b4802a] bg-[#24160a]"
                                                            >
                                                                <div
                                                                    className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#4ade80] transition-all duration-500"
                                                                    style={{ width: `${Math.min(100, (b.value / Math.max(1, b.target)) * 100)}%` }}
                                                                />
                                                            </div>
                                                            <p className="mt-1 text-xs font-extrabold tabular-nums text-[#7c4a0d]">
                                                                {b.value} / {b.target}
                                                            </p>
                                                        </div>
                                                    )}
                                                </>,
                                                b.equipped
                                            )
                                        )}
                                    </ul>
                                </section>
                            </>
                        )}

                        {tab === 'frames' && (
                            <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                                {items('FRAME').map((item) =>
                                    card(
                                        item.code,
                                        <>
                                            <AvatarFrame frame={item.code as FrameCode} size={62} inset={9} thickness={5} className="my-2.5">
                                                <SkinFrame skin="portrait" className="h-[62px] w-[62px] overflow-hidden bg-[#2b2f45]">
                                                    <img src={avatarSrc} alt="" aria-hidden="true" className="h-full w-full" />
                                                </SkinFrame>
                                            </AvatarFrame>
                                            <p className="font-display text-xs font-extrabold text-[#2c1706] sm:text-sm">
                                                {t(`items.${item.code}.name`)}
                                            </p>
                                            {wearControls('FRAME', item)}
                                        </>,
                                        item.equipped
                                    )
                                )}
                            </ul>
                        )}

                        {tab === 'hats' && (
                            <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                                {items('HAT').map((item) =>
                                    card(
                                        item.code,
                                        <>
                                            <AvatarFrame frame={null} hat={item.code as HatCode} size={62} inset={9} className="mb-1 mt-8">
                                                <SkinFrame skin="portrait" className="h-[62px] w-[62px] overflow-hidden bg-[#2b2f45]">
                                                    <img src={avatarSrc} alt="" aria-hidden="true" className="h-full w-full" />
                                                </SkinFrame>
                                            </AvatarFrame>
                                            <p className="font-display text-xs font-extrabold text-[#2c1706] sm:text-sm">
                                                {t(`items.${item.code}.name`)}
                                            </p>
                                            {wearControls('HAT', item)}
                                        </>,
                                        item.equipped
                                    )
                                )}
                            </ul>
                        )}

                        {tab === 'pets' && (
                            <>
                                <p className="rounded-xl border border-[#cfa766] bg-[#fffaf0] px-3 py-2 text-xs font-semibold leading-snug text-[#5c3914]">
                                    {t('petsIntro')}
                                </p>
                                <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                                    {items('PET').map((item) =>
                                        card(
                                            item.code,
                                            <>
                                                <PawsArt stage={1} accessory={item.code as PetCode} size={80} />
                                                <p className="font-display text-sm font-extrabold text-[#2c1706]">{t(`items.${item.code}.name`)}</p>
                                                {wearControls('PET', item)}
                                            </>,
                                            item.equipped
                                        )
                                    )}
                                </ul>
                            </>
                        )}

                        {tab === 'backgrounds' && (
                            <>
                                <p className="rounded-xl border border-[#cfa766] bg-[#fffaf0] px-3 py-2 text-xs font-semibold leading-snug text-[#5c3914]">
                                    {t('backgroundsIntro')}
                                </p>
                                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                    {items('BACKGROUND').map((item) =>
                                        card(
                                            item.code,
                                            <>
                                                <span
                                                    aria-hidden="true"
                                                    className="relative block h-24 w-full overflow-hidden rounded-xl border-2 border-[#a8742a] shadow-inner"
                                                    style={GLOBE_BACKGROUNDS[item.code as BackgroundCode]}
                                                >
                                                    <span className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#7dd3fc,#1d4ed8_55%,#0b2559)] shadow-[0_0_18px_rgba(125,211,252,0.6)]" />
                                                </span>
                                                <p className="font-display text-sm font-extrabold text-[#2c1706]">{t(`items.${item.code}.name`)}</p>
                                                {wearControls('BACKGROUND', item)}
                                            </>,
                                            item.equipped
                                        )
                                    )}
                                </ul>
                            </>
                        )}
                    </div>

                    {/* Recent Paw Coins Ledger */}
                    {state && state.history.length > 0 && (
                        <details className="rounded-xl border border-[#cfa766] bg-[#fffaf0] px-3 py-2">
                            <summary className="cursor-pointer font-display text-xs font-black uppercase tracking-wider text-[#653e14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
                                {t('history')}
                            </summary>
                            <ul className="mt-2 space-y-1 border-t border-[#e5cb9b] pt-2 text-sm">
                                {state.history.map((h, i) => (
                                    <li key={`${h.at}-${i}`} className="flex items-center justify-between gap-2">
                                        <span className="font-semibold text-[#3d2107]">{t(`reasons.${h.reason}`, { defaultValue: h.reason })}</span>
                                        <span className={`font-black tabular-nums ${h.amount > 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                                            {h.amount > 0 ? `+${h.amount}` : h.amount}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </details>
                    )}
                </div>
            </div>
        </div>
    );
}
