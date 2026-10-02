import { useState } from 'react';
import { isAxiosError } from 'axios';
import { useTranslation } from 'react-i18next';

import Modal from '../ui/Modal';
import GameButton from '../HUD/skin/GameButton';
import GameIcon from '../HUD/skin/GameIcon';
import { GameWell } from '../HUD/skin/GamePanel';
import SkinFrame from '../HUD/skin/SkinFrame';
import { playSfx } from '../../utils/uiSound';
import type { FrameCode, ShopItem, ShopItemCode, ShopState } from '../../services/shopApi';
import AvatarFrame from './AvatarFrame';

type Props = {
    open: boolean;
    onClose: () => void;
    state: ShopState | null;
    avatarSrc: string;
    onBuy: (code: ShopItemCode) => Promise<unknown>;
    onEquip: (code: FrameCode | null) => Promise<unknown>;
    /** Uses a sparkle hint (closes the shop and flies to a hidden landmark). */
    onUseHint?: () => void;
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
 * The Paw Coins shop: search helpers and avatar frames. Coins are only earned by playing; there
 * is nothing to buy with real money and no random rewards.
 */
export default function ShopPanel({ open, onClose, state, avatarSrc, onBuy, onEquip, onUseHint }: Props) {
    const { t } = useTranslation('shop');
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const run = async (key: string, action: () => Promise<unknown>, sfx: 'reward' | 'click' = 'reward') => {
        setBusy(key);
        setError(null);
        try {
            await action();
            playSfx(sfx === 'reward' ? 'reward' : 'pop', 0.5);
        } catch (e) {
            playSfx('error', 0.4);
            const status = isAxiosError(e) ? e.response?.status : undefined;
            setError(status === 400 || status === 409 ? t('errors.cant') : t('errors.generic'));
        } finally {
            setBusy(null);
        }
    };

    const balance = state?.balance ?? 0;
    const helpers = state?.items.filter((i) => i.kind === 'HELPER') ?? [];
    const frames = state?.items.filter((i) => i.kind === 'FRAME') ?? [];

    const buyButton = (item: ShopItem, full: boolean) => (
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

    return (
        <Modal open={open} onClose={onClose} title={t('title')} size="lg" tone="game">
            <div className="flex flex-col gap-4 text-[#2b2f45]">
                {/* Balance */}
                <GameWell className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                    <div>
                        <p className="text-xs font-extrabold uppercase tracking-wide text-[#4a4f68]">{t('balance')}</p>
                        <Coins amount={balance} size={28} className="text-2xl" />
                    </div>
                    <p className="max-w-[24rem] text-xs leading-snug text-[#4a4f68]">{t('howToEarn')}</p>
                </GameWell>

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

                {/* Helpers */}
                {helpers.length > 0 && (
                    <section aria-labelledby="shop-helpers">
                        <h3 id="shop-helpers" className="mb-1.5 text-xs font-extrabold uppercase tracking-wide">
                            {t('helpers')}
                        </h3>
                        <ul className="grid gap-2 sm:grid-cols-2">
                            {helpers.map((item) => {
                                const full = item.owned >= item.maxOwned;
                                return (
                                    <GameWell as="li" key={item.code} className="flex items-center gap-3 px-3 py-2">
                                        <GameIcon name={item.code === 'SPARKLE_HINT' ? 'target' : 'shield'} size={40} />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-extrabold">{t(`items.${item.code}.name`)}</p>
                                            <p className="text-xs leading-snug text-[#4a4f68]">{t(`items.${item.code}.desc`)}</p>
                                            <p className="mt-0.5 text-xs font-bold text-[#0b4f8a]">
                                                {t('owned', { count: item.owned, max: item.maxOwned })}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 flex-col items-end gap-1">
                                            {buyButton(item, full)}
                                            {item.code === 'SPARKLE_HINT' && item.owned > 0 && onUseHint && (
                                                <GameButton size="sm" color="blue" disabled={busy !== null} onClick={onUseHint}>
                                                    {t('useHint')}
                                                </GameButton>
                                            )}
                                        </div>
                                    </GameWell>
                                );
                            })}
                        </ul>
                    </section>
                )}

                {/* Avatar frames */}
                {frames.length > 0 && (
                    <section aria-labelledby="shop-frames">
                        <h3 id="shop-frames" className="mb-1.5 text-xs font-extrabold uppercase tracking-wide">
                            {t('frames')}
                        </h3>
                        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {frames.map((item) => {
                                const code = item.code as FrameCode;
                                const owned = item.owned > 0;
                                const wearing = state?.equippedFrame === code;
                                return (
                                    <GameWell as="li" key={code} className="flex flex-col items-center gap-2 px-2 pb-2 pt-3 text-center">
                                        <AvatarFrame frame={code} thickness={5}>
                                            <SkinFrame skin="portrait" className="h-16 w-16 overflow-hidden bg-[#2b2f45]">
                                                <img src={avatarSrc} alt="" aria-hidden="true" className="h-full w-full" />
                                            </SkinFrame>
                                        </AvatarFrame>
                                        <p className="text-sm font-extrabold">{t(`items.${code}.name`)}</p>
                                        {!owned ? (
                                            buyButton(item, false)
                                        ) : wearing ? (
                                            <GameButton size="sm" color="grey" loading={busy === code} disabled={busy !== null} onClick={() => void run(code, () => onEquip(null), 'click')}>
                                                {t('takeOff')}
                                            </GameButton>
                                        ) : (
                                            <GameButton size="sm" color="green" loading={busy === code} disabled={busy !== null} onClick={() => void run(code, () => onEquip(code), 'click')}>
                                                {t('wear')}
                                            </GameButton>
                                        )}
                                        {wearing && <p className="text-[11px] font-bold text-[#047857]">{t('wearing')}</p>}
                                    </GameWell>
                                );
                            })}
                        </ul>
                    </section>
                )}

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
