import { useCallback, useEffect, useState } from "react";

import { masteryApi } from "../services/masteryApi";
import type { MasteryClaimResult, MasteryState, MasteryTrackCode } from "../services/masteryApi";

/** Mastery tracks for the signed-in player; `refresh` after anything that can move progress. */
export function useMastery(enabled: boolean) {
    const [state, setState] = useState<MasteryState | null>(null);
    const [error, setError] = useState(false);
    const [claiming, setClaiming] = useState<string | null>(null);

    const fetchState = useCallback(
        () =>
            masteryApi
                .get()
                .then((s) => {
                    setState(s);
                    setError(false);
                })
                .catch(() => setError(true)),
        []
    );

    useEffect(() => {
        if (enabled) void fetchState();
    }, [enabled, fetchState]);

    const claim = useCallback(async (track: MasteryTrackCode, tier: number): Promise<MasteryClaimResult> => {
        setClaiming(`${track}#${tier}`);
        try {
            const result = await masteryApi.claim(track, tier);
            setState(result.state);
            return result;
        } finally {
            setClaiming(null);
        }
    }, []);

    return { state, error, claiming, refresh: fetchState, claim };
}
