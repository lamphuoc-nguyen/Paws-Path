import apiClient from "./apiClient";
import type { ProgressResponse } from "./progressApi";

export type MasteryTrackCode = "EXPLORER" | "PROVINCES" | "RESEARCHER" | "DEDICATED";

export interface MasteryTier {
    /** 1 = bronze, 2 = silver, 3 = gold. */
    tier: number;
    target: number;
    rewardXp: number;
    reached: boolean;
    claimed: boolean;
}

export interface MasteryTrack {
    code: MasteryTrackCode;
    value: number;
    tiers: MasteryTier[];
}

export interface MasteryState {
    tracks: MasteryTrack[];
    progress: ProgressResponse;
}

export interface MasteryClaimResult {
    track: MasteryTrackCode;
    tier: number;
    xpAwarded: number;
    state: MasteryState;
}

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export const masteryApi = {
    async get(): Promise<MasteryState> {
        const res = await apiClient.get<ApiWrapper<MasteryState>>("/mastery");
        return res.data.data;
    },

    async claim(track: MasteryTrackCode, tier: number): Promise<MasteryClaimResult> {
        const res = await apiClient.post<ApiWrapper<MasteryClaimResult>>(`/mastery/${track}/tiers/${tier}/claim`);
        return res.data.data;
    },
};

/** Tiers reached but not claimed yet, across all tracks. */
export function claimableCount(state: MasteryState | null): number {
    return state?.tracks.reduce((n, t) => n + t.tiers.filter((x) => x.reached && !x.claimed).length, 0) ?? 0;
}
