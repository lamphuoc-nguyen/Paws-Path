import apiClient from "./apiClient";
import type { ProgressResponse } from "./progressApi";

export type DailyDayStatus = "CLAIMED" | "TODAY" | "UPCOMING";
export type DailyQuestCode = "LOGIN" | "DISCOVER" | "PROVINCES";

export type DailyGiftKind = "COINS" | "ITEM" | "CHEST";

/**
 * One day of the 7-day login cycle. COINS: rewardAmount Paw Coins. ITEM: one rewardCode helper
 * (SPARKLE_HINT, STREAK_SHIELD). CHEST: the avatar frame rewardCode, or rewardAmount coins when
 * every frame is owned. rewardXp is the small XP every claim also gives.
 */
export interface DailyDay {
    day: number;
    rewardXp: number;
    status: DailyDayStatus;
    rewardKind: DailyGiftKind;
    rewardCode: string | null;
    rewardAmount: number;
}

/** What a login claim gave; coinsInstead > 0 when the bag was full and the item's price was paid in coins. */
export interface DailyGrant {
    kind: DailyGiftKind;
    code: string | null;
    amount: number;
    coinsInstead: number;
}

export interface DailyQuest {
    code: DailyQuestCode;
    target: number;
    progress: number;
    rewardXp: number;
    completed: boolean;
    claimed: boolean;
}

export interface DailyState {
    today: string;
    secondsUntilReset: number;
    login: {
        streak: number;
        bestStreak: number;
        claimedToday: boolean;
        canClaim: boolean;
        todayRewardXp: number;
        week: DailyDay[];
        /** Streak shields held; each covers one missed day. */
        shields: number;
        maxShields: number;
        /** Missed days the shields will cover on the next claim (0 when nothing was missed). */
        missedDaysCovered: number;
        /** Shields consumed by the claim that returned this state. */
        shieldsUsed: number;
        /** What the claim that returned this state gave (null otherwise). */
        granted: DailyGrant | null;
    };
    quests: DailyQuest[];
    /** grantsShield: claiming also adds a streak shield (false at the cap). */
    bonus: { rewardXp: number; claimable: boolean; claimed: boolean; grantsShield: boolean };
    progress: ProgressResponse;
}

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export const dailyApi = {
    async getState(): Promise<DailyState> {
        const res = await apiClient.get<ApiWrapper<DailyState>>("/daily");
        return res.data.data;
    },

    async claimLogin(): Promise<DailyState> {
        const res = await apiClient.post<ApiWrapper<DailyState>>("/daily/login/claim");
        return res.data.data;
    },

    /** `code` is a quest code or "BONUS" once all quests are claimed. */
    async claimQuest(code: DailyQuestCode | "BONUS"): Promise<DailyState> {
        const res = await apiClient.post<ApiWrapper<DailyState>>(`/daily/quests/${code}/claim`);
        return res.data.data;
    },
};
