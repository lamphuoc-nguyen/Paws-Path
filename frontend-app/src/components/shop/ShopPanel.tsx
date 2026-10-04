import { useState } from 'react';
import type { ReactNode } from 'react';
import { isAxiosError } from 'axios';
import { useTranslation } from 'react-i18next';

import Modal from '../ui/Modal';
import GameButton from '../HUD/skin/GameButton';
import GameIcon from '../HUD/skin/GameIcon';
import type { GameIconName } from '../HUD/skin/gameIcons';
import { GameWell } from '../HUD/skin/GamePanel';
import SkinFrame from '../HUD/skin/SkinFrame';
import { playSfx } from '../../utils/uiSound';
import { GLOBE_BACKGROUNDS } from '../../config/globeBackgrounds';
import type { BackgroundCode, BadgeCode, FrameCode, HatCode, PetCode, ShopItem, ShopItemCode, ShopSlot, ShopState } from '../../services/shopApi';
import AvatarFrame from './AvatarFrame';
import { PawsArt } from '../companion/PawsCompanion';
import BadgePlate from './BadgePlate';

type Tab = 'helpers' | 'badges' | 'frames' | 'hats' | 'pets' | 'backgrounds';
const TABS: Tab[] = ['helpers', 'badges', 'frames', 'hats', 'pets', 'backgrounds'];

const HELPER_ICON: Record<string, GameIconName> = { SPARKLE_HINT: 'target', WONDER_WHISPER: 'star', STREAK_SHIELD: 'shield' };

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
 * The Paw Coins shop: helpers, badges, avatar frames, hats, accessories for Paws and globe backgrounds. Coins are only earned
 * by playing; there is nothing to buy with real money and no random rewards. Geology badges are
 * earned by learning and shown here with their progress.
 */
export default function ShopPanel({ open, onClose, state, avatarSrc, onBuy, onEquip, onUseHelper }: Props) {
    const { t } = useTranslation('shop');
    const [tab, setTab] = useState<Tab>('helpers');
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const run = async (key: string, action: () => Promise<unknown>, sfx: 'reward' | 'pop' = 'reward') => {
        setBusy(key);
        setError(null);
        try {
            await action();
            playSfx(sfx, 0.5);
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
        <GameButton
            size="sm"
            color="yellow"
            loading={busy === item.code}
            disabled={busy !== null || full || balance < item.price}
            onClick={() => void run(item.code, () => onBuy(item.code))}
            aria-label={t('buyAria', { name: t(`items.${item.code}.name`), price: item.price })}
        >
            <Coins amount={item.price} size={16} />
        </GameButton>
    );

    /** Buy / Wear / Take off for a wearable. */
    const wearControls = (slot: ShopSlot, item: ShopItem) => {
        if (item.owned === 0) return buyButton(item);
        return item.equipped ? (
            <GameButton size="sm" color="grey" loading={busy === item.code} disabled={busy !== null} onClick={() => void run(item.code, () => onEquip(slot, null), 'pop')}>
                {t('takeOff')}
            </GameButton>
        ) : (
            <GameButton size="sm" color="green" loading={busy === item.code} disabled={busy !== null} onClick={() => void run(item.code, () => onEquip(slot, item.code), 'pop')}>
                {t('wear')}
            </GameButton>
        );
    };

    const card = (key: string, children: ReactNode, worn = false) => (
        <GameWell as="li" key={key} className={`flex flex-col items-center gap-2 px-2 pb-2 pt-3 text-center ${worn ? 'ring-2 ring-[#1f9d55]' : ''}`}>
            {children}
            {worn && <p className="text-[11px] font-bold text-[#047857]">{t('wearing')}</p>}
        </GameWell>
    );

    return (
        <Modal open={open} onClose={onClose} title={t('title')} size="lg" tone="game">
            <div className="flex flex-col gap-3 text-[#2b2f45]">
                {/* Balance */}
                <GameWell className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                    <div>
                        <p className="text-xs font-extrabold uppercase tracking-wide text-[#4a4f68]">{t('balance')}</p>
                        <Coins amount={balance} size={28} className="text-2xl" />
                    </div>
                    <p className="max-w-[24rem] text-xs leading-snug text-[#4a4f68]">{t('howToEarn')}</p>
                </GameWell>

                {/* Tabs */}
                <div role="tablist" aria-label={t('title')} className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                    {TABS.map((id) => (
                        <GameButton
                            key={id}
                            role="tab"
                            id={`shop-tab-${id}`}
                            aria-selected={tab === id}
                            aria-controls="shop-tabpanel"
                            size="sm"
                            color={tab === id ? 'blue' : 'grey'}
                            onClick={() => setTab(id)}
                            className="!normal-case !tracking-normal"
                        >
                            {t(`tabs.${id}`)}
                        </GameButton>
                    ))}
                </div>

                {!state && (
                    <p role="status" className="text-sm font-semibold">
                        {t('loading')}
                    </p>
                )}
                {error && (
                    <p role="alert" className="text-sm font-bold text-[#b91c1c]">
                        {error}
                    </p>
                )}

                <div role="tabpanel" id="shop-tabpanel" aria-labelledby={`shop-tab-${tab}`} className="flex flex-col gap-3">
                    {tab === 'helpers' && (
                        <ul className="grid gap-2 sm:grid-cols-2">
                            {items('HELPER').map((item) => {
                                const usable = (item.code === 'SPARKLE_HINT' || item.code === 'WONDER_WHISPER') && item.owned > 0 && onUseHelper;
                                return (
                                    <GameWell as="li" key={item.code} className="flex items-center gap-3 px-3 py-2">
                                        <GameIcon name={HELPER_ICON[item.code] ?? 'star'} size={40} />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-extrabold">{t(`items.${item.code}.name`)}</p>
                                            <p className="text-xs leading-snug text-[#4a4f68]">{t(`items.${item.code}.desc`)}</p>
                                            <p className="mt-0.5 text-xs font-bold text-[#0b4f8a]">{t('owned', { count: item.owned, max: item.maxOwned })}</p>
                                        </div>
                                        <div className="flex shrink-0 flex-col items-end gap-1">
                                            {buyButton(item, item.owned >= item.maxOwned)}
                                            {usable && (
                                                <GameButton size="sm" color="blue" disabled={busy !== null} onClick={() => onUseHelper(item.code as 'SPARKLE_HINT' | 'WONDER_WHISPER')}>
                                                    {t('use')}
                                                </GameButton>
                                            )}
                                        </div>
                                    </GameWell>
                                );
                            })}
                        </ul>
                    )}

                    {tab === 'badges' && (
                        <>
                            <p className="text-xs leading-snug text-[#4a4f68]">{t('badgesIntro')}</p>
                            <section aria-labelledby="shop-fun-badges">
                                <h3 id="shop-fun-badges" className="mb-1.5 text-xs font-extrabold uppercase tracking-wide">{t('funBadges')}</h3>
                                <ul className="grid gap-2 sm:grid-cols-2">
                                    {items('BADGE').map((item) =>
                                        card(item.code, <>
                                            <BadgePlate code={item.code as BadgeCode} height={58} alt={t(`items.${item.code}.name`)} />
                                            {wearControls('BADGE', item)}
                                        </>, item.equipped)
                                    )}
                                </ul>
                            </section>
                            <section aria-labelledby="shop-geo-badges">
                                <h3 id="shop-geo-badges" className="mb-1.5 text-xs font-extrabold uppercase tracking-wide">{t('geologyBadges')}</h3>
                                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                    {(state?.geologyBadges ?? []).map((b) =>
                                        card(b.code, <>
                                            <BadgePlate code={b.code} height={64} locked={!b.unlocked} alt={t(`items.${b.code}.name`)} />
                                            {b.unlocked ? (
                                                b.equipped ? (
                                                    <GameButton size="sm" color="grey" loading={busy === b.code} disabled={busy !== null} onClick={() => void run(b.code, () => onEquip('BADGE', null), 'pop')}>
                                                        {t('takeOff')}
                                                    </GameButton>
                                                ) : (
                                                    <GameButton size="sm" color="green" loading={busy === b.code} disabled={busy !== null} onClick={() => void run(b.code, () => onEquip('BADGE', b.code), 'pop')}>
                                                        {t('wear')}
                                                    </GameButton>
                                                )
                                            ) : (
                                                <div className="w-full px-1">
                                                    <p className="text-[11px] leading-snug text-[#4a4f68]">{t(`badgeHow.${b.code}`)}</p>
                                                    <div
                                                        role="progressbar"
                                                        aria-label={t(`items.${b.code}.name`)}
                                                        aria-valuemin={0}
                                                        aria-valuemax={b.target}
                                                        aria-valuenow={b.value}
                                                        className="mt-1 h-2 overflow-hidden rounded-full bg-[#d4d7e2]"
                                                    >
                                                        <div className="h-full rounded-full bg-gradient-to-r from-[#3b82f6] to-[#22d3ee]" style={{ width: `${(b.value / b.target) * 100}%` }} />
                                                    </div>
                                                    <p className="mt-0.5 text-[11px] font-bold tabular-nums text-[#0b4f8a]">{b.value} / {b.target}</p>
                                                </div>
                                            )}
                                        </>, b.equipped)
                                    )}
                                </ul>
                            </section>
                        </>
                    )}

                    {tab === 'frames' && (
                        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {items('FRAME').map((item) =>
                                card(item.code, <>
                                    <AvatarFrame frame={item.code as FrameCode} size={64} inset={9} thickness={5} className="my-3">
                                        <SkinFrame skin="portrait" className="h-16 w-16 overflow-hidden bg-[#2b2f45]">
                                            <img src={avatarSrc} alt="" aria-hidden="true" className="h-full w-full" />
                                        </SkinFrame>
                                    </AvatarFrame>
                                    <p className="text-sm font-extrabold">{t(`items.${item.code}.name`)}</p>
                                    {wearControls('FRAME', item)}
                                </>, item.equipped)
                            )}
                        </ul>
                    )}

                    {tab === 'hats' && (
                        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {items('HAT').map((item) =>
                                card(item.code, <>
                                    <AvatarFrame frame={null} hat={item.code as HatCode} size={64} inset={9} className="mb-1 mt-9">
                                        <SkinFrame skin="portrait" className="h-16 w-16 overflow-hidden bg-[#2b2f45]">
                                            <img src={avatarSrc} alt="" aria-hidden="true" className="h-full w-full" />
                                        </SkinFrame>
                                    </AvatarFrame>
                                    <p className="text-sm font-extrabold">{t(`items.${item.code}.name`)}</p>
                                    {wearControls('HAT', item)}
                                </>, item.equipped)
                            )}
                        </ul>
                    )}

                    {tab === 'pets' && (
                        <>
                            <p className="text-xs leading-snug text-[#4a4f68]">{t('petsIntro')}</p>
                            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {items('PET').map((item) =>
                                    card(item.code, <>
                                        <PawsArt stage={1} accessory={item.code as PetCode} size={84} />
                                        <p className="text-sm font-extrabold">{t(`items.${item.code}.name`)}</p>
                                        {wearControls('PET', item)}
                                    </>, item.equipped)
                                )}
                            </ul>
                        </>
                    )}

                    {tab === 'backgrounds' && (
                        <>
                            <p className="text-xs leading-snug text-[#4a4f68]">{t('backgroundsIntro')}</p>
                            <ul className="grid grid-cols-2 gap-2">
                                {items('BACKGROUND').map((item) =>
                                    card(item.code, <>
                                        <span aria-hidden="true" className="relative block h-24 w-full overflow-hidden rounded-lg" style={GLOBE_BACKGROUNDS[item.code as BackgroundCode]}>
                                            <span className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#7dd3fc,#1d4ed8_55%,#0b2559)] shadow-[0_0_18px_rgba(125,211,252,0.6)]" />
                                        </span>
                                        <p className="text-sm font-extrabold">{t(`items.${item.code}.name`)}</p>
                                        {wearControls('BACKGROUND', item)}
                                    </>, item.equipped)
                                )}
                            </ul>
                        </>
                    )}
                </div>

                {/* Recent coins */}
                {state && state.history.length > 0 && (
                    <details className="rounded-lg">
                        <summary className="cursor-pointer text-xs font-extrabold uppercase tracking-wide">{t('history')}</summary>
                        <ul className="mt-1.5 space-y-1 text-sm">
                            {state.history.map((h, i) => (
                                <li key={`${h.at}-${i}`} className="flex items-center justify-between gap-2">
                                    <span>{t(`reasons.${h.reason}`, { defaultValue: h.reason })}</span>
                                    <span className={`font-black tabular-nums ${h.amount > 0 ? 'text-[#047857]' : 'text-[#b91c1c]'}`}>
                                        {h.amount > 0 ? `+${h.amount}` : h.amount}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </details>
                )}
            </div>
        </Modal>
    );
}
