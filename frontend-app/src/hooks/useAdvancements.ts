import { useCallback, useEffect, useRef, useState } from "react";

import { booksApi } from "../services/booksApi";
import type { Advancement, AdvancementClaimResult, AdvancementState } from "../services/booksApi";

const seenKey = (userId: string) => `pawpaths_adv_seen_${userId}`;

function readSeen(userId: string): Set<string> | null {
    try {
        const raw = localStorage.getItem(seenKey(userId));
        return raw ? new Set(JSON.parse(raw) as string[]) : null;
    } catch {
        return null;
    }
}

function writeSeen(userId: string, codes: Iterable<string>) {
    try {
        localStorage.setItem(seenKey(userId), JSON.stringify([...codes]));
    } catch {
        // preference only
    }
}

/**
 * Advancement trees. After each refresh, advancements reached since the last time this device saw
 * them are reported through `onNewlyReached` (the "Advancement made!" toast). The very first load
 * on a device only records the current state, so existing players aren't flooded with toasts.
 */
export function useAdvancements(userId: string | undefined, enabled: boolean, onNewlyReached?: (items: Advancement[]) => void) {
    const [state, setState] = useState<AdvancementState | null>(null);
    const [error, setError] = useState(false);
    const [claiming, setClaiming] = useState<string | null>(null);
    const onNewRef = useRef(onNewlyReached);
    useEffect(() => {
        onNewRef.current = onNewlyReached;
    });

    const apply = useCallback(
        (next: AdvancementState) => {
            setState(next);
            if (!userId) return;
            const reached = next.advancements.filter((a) => a.reached);
            const seen = readSeen(userId);
            if (seen) {
                const fresh = reached.filter((a) => !seen.has(a.code));
                if (fresh.length > 0) onNewRef.current?.(fresh);
            }
            writeSeen(userId, reached.map((a) => a.code));
        },
        [userId]
    );

    const refresh = useCallback(
        () =>
            booksApi
                .advancements()
                .then((s) => {
                    apply(s);
                    setError(false);
                })
                .catch(() => setError(true)),
        [apply]
    );

    useEffect(() => {
        if (enabled && userId) void refresh();
    }, [enabled, userId, refresh]);

    const claim = useCallback(
        async (code: string): Promise<AdvancementClaimResult> => {
            setClaiming(code);
            try {
                const result = await booksApi.claimAdvancement(code);
                apply(result.state);
                return result;
            } finally {
                setClaiming(null);
            }
        },
        [apply]
    );

    const claimable = state?.advancements.filter((a) => a.reached && !a.claimed).length ?? 0;
    return { state, error, claiming, claimable, refresh, claim };
}
