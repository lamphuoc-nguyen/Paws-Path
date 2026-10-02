import { useCallback, useEffect, useRef, useState } from 'react';

import { shopApi } from '../services/shopApi';
import type { FrameCode, ShopItemCode, ShopState } from '../services/shopApi';

/**
 * Paw Coins balance and shop. `gain` changes whenever the balance goes up (for the "+N" chip).
 * Buying/equipping throws on failure so the caller can show the reason.
 */
export function useShop(enabled: boolean) {
    const [state, setState] = useState<ShopState | null>(null);
    const [gain, setGain] = useState<{ id: number; amount: number } | null>(null);
    const balanceRef = useRef<number | null>(null);

    const apply = useCallback((next: ShopState) => {
        const prev = balanceRef.current;
        balanceRef.current = next.balance;
        if (prev !== null && next.balance > prev) setGain({ id: Date.now(), amount: next.balance - prev });
        setState(next);
    }, []);

    const refresh = useCallback(async () => {
        if (!enabled) return;
        try {
            apply(await shopApi.get());
        } catch {
            // keep the last known balance
        }
    }, [enabled, apply]);

    useEffect(() => {
        if (!enabled) return;
        let cancelled = false;
        shopApi
            .get()
            .then((s) => {
                if (!cancelled) apply(s);
            })
            .catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, [enabled, apply]);

    const buy = useCallback(async (code: ShopItemCode) => apply(await shopApi.buy(code)), [apply]);
    const equipFrame = useCallback(async (code: FrameCode | null) => apply(await shopApi.equipFrame(code)), [apply]);
    const spendHint = useCallback(async () => apply(await shopApi.useHint()), [apply]);

    const owned = useCallback((code: ShopItemCode) => state?.items.find((i) => i.code === code)?.owned ?? 0, [state]);

    return { state, gain, refresh, buy, equipFrame, spendHint, owned };
}
