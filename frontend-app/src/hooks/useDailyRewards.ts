import { useCallback, useEffect, useRef, useState } from "react";

import { dailyApi } from "../services/dailyApi";
import type { DailyQuestCode, DailyState } from "../services/dailyApi";
import type { ProgressResponse } from "../services/progressApi";

type ClaimKey = "LOGIN_DAY" | DailyQuestCode | "BONUS";

/**
 * Loads today's daily login + quests and exposes claim actions.
 * `onProgress` receives the updated XP/level after every successful claim.
 */
export function useDailyRewards(onProgress?: (progress: ProgressResponse) => void) {
    const [state, setState] = useState<DailyState | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [claiming, setClaiming] = useState<ClaimKey | null>(null);
    const onProgressRef = useRef(onProgress);
    useEffect(() => {
        onProgressRef.current = onProgress;
    });

    const load = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        setError(null);
        try {
            setState(await dailyApi.getState());
        } catch (err) {
            setError(err instanceof Error ? err.message : "error");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    const run = useCallback(async (key: ClaimKey, action: () => Promise<DailyState>) => {
        setClaiming(key);
        try {
            const next = await action();
            setState(next);
            onProgressRef.current?.(next.progress);
            return next;
        } finally {
            setClaiming(null);
        }
    }, []);

    const claimLogin = useCallback(() => run("LOGIN_DAY", () => dailyApi.claimLogin()), [run]);
    const claimQuest = useCallback(
        (code: DailyQuestCode | "BONUS") => run(code, () => dailyApi.claimQuest(code)),
        [run]
    );

    return { state, loading, error, claiming, reload: load, claimLogin, claimQuest };
}
