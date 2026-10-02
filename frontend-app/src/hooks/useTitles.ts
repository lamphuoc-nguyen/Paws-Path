import { useCallback, useState } from "react";

import { DEFAULT_TITLE_ID, getTitle, isUnlocked, TITLES } from "../components/titles/titleCatalog";
import type { PlayerStats, TitleDef } from "../components/titles/titleCatalog";
import { dailyApi } from "../services/dailyApi";
import { fetchAllProvincesProgress } from "../services/progressApi";

const STORAGE_KEY = "pawpaths_title";

function readStored(): string {
    try {
        return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_TITLE_ID;
    } catch {
        return DEFAULT_TITLE_ID;
    }
}

/**
 * Equipped title + unlock stats. The equipped choice is a per-device preference
 * (localStorage); unlocks are computed from server data (level, best streak, provinces, stamps,
 * discoveries, medals). Each extra counter is null until its source (passport, mastery) has loaded.
 */
export type TitleExtraStats = { stamps: number | null; discoveries: number | null; medals: number | null };

export function useTitles(userId: string | undefined, level: number, extra: TitleExtraStats) {
    const [equippedId, setEquippedId] = useState<string>(readStored);
    const [stats, setStats] = useState<Omit<PlayerStats, "level" | keyof TitleExtraStats> | null>(null);
    const [loadingStats, setLoadingStats] = useState(false);
    const [statsError, setStatsError] = useState(false);

    const loadStats = useCallback(async () => {
        if (!userId) return;
        setLoadingStats(true);
        setStatsError(false);
        const [daily, provinces] = await Promise.allSettled([
            dailyApi.getState(),
            fetchAllProvincesProgress(userId),
        ]);
        setStats({
            bestStreak: daily.status === "fulfilled" ? daily.value.login.bestStreak : 0,
            provincesDiscovered:
                provinces.status === "fulfilled" ? provinces.value.filter((p) => p.currentDiscoveries > 0).length : 0,
        });
        setStatsError(daily.status === "rejected" || provinces.status === "rejected");
        setLoadingStats(false);
    }, [userId]);

    const fullStats: PlayerStats = {
        level,
        bestStreak: stats?.bestStreak ?? 0,
        provincesDiscovered: stats?.provincesDiscovered ?? 0,
        stamps: extra.stamps ?? 0,
        discoveries: extra.discoveries ?? 0,
        medals: extra.medals ?? 0,
    };

    const equip = useCallback((title: TitleDef) => {
        setEquippedId(title.id);
        try {
            localStorage.setItem(STORAGE_KEY, title.id);
        } catch {
            // preference only; ignore storage failures
        }
    }, []);

    // Never show a title the player hasn't earned (e.g. stale storage from another account).
    const equippedTitle = getTitle(equippedId);
    const reqType = equippedTitle.requirement.type;
    const statsUnknown =
        reqType === "stamps" || reqType === "discoveries" || reqType === "medals"
            ? extra[reqType] === null
            : stats === null && reqType !== "level";
    const shown =
        statsUnknown
            ? equippedTitle
            : isUnlocked(equippedTitle, fullStats)
              ? equippedTitle
              : getTitle(DEFAULT_TITLE_ID);

    return {
        titles: TITLES,
        equipped: shown,
        stats: fullStats,
        statsLoaded: stats !== null,
        loadingStats,
        statsError,
        loadStats,
        equip,
    };
}
