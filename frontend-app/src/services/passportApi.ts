import apiClient from "./apiClient";
import type { ProgressResponse } from "./progressApi";

/** XP for a first visit (mirrors PassportService.STAMP_XP); shown in copy only, the server decides. */
export const PASSPORT_STAMP_XP = 30;

export interface PassportStamp {
    landmarkId: string;
    countryIso2: string;
    /** ISO instant of the first visit. */
    stampedAt: string;
}

export interface Passport {
    totalLandmarks: number;
    stamps: PassportStamp[];
}

export interface StampResult {
    /** False when the landmark was already stamped (then xpAwarded is 0). */
    newStamp: boolean;
    xpAwarded: number;
    stamp: PassportStamp;
    stampCount: number;
    progress: ProgressResponse;
}

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export const passportApi = {
    async get(): Promise<Passport> {
        const res = await apiClient.get<ApiWrapper<Passport>>("/passport");
        return res.data.data;
    },

    /** Idempotent: re-stamping returns the original stamp and grants no XP. */
    async stamp(landmarkId: string): Promise<StampResult> {
        const res = await apiClient.post<ApiWrapper<StampResult>>(`/passport/stamps/${landmarkId}`);
        return res.data.data;
    },
};
