import apiClient from "./apiClient";
import type { ProgressResponse } from "./progressApi";

export type WonderKind = "NATURAL" | "ANCIENT";

export interface Wonder {
    code: string;
    kind: WonderKind;
    nameEn: string;
    nameVi: string;
    latitude: number;
    longitude: number;
    /** Radar "you're on it" distance. */
    radiusKm: number;
    /** Camera zoom for the 3D reveal. */
    revealZoom: number;
    riddleEn: string;
    riddleVi: string;
    factEn: string;
    factVi: string;
    imageUrl: string | null;
    imagePageUrl: string | null;
    imageLicense: string | null;
    imageArtist: string | null;
    /** ISO instant; null until discovered. */
    foundAt: string | null;
}

export interface WonderDiscoverResult {
    newFind: boolean;
    xpAwarded: number;
    wonder: Wonder;
    foundCount: number;
    progress: ProgressResponse;
}

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export const wondersApi = {
    async list(): Promise<Wonder[]> {
        const res = await apiClient.get<ApiWrapper<{ wonders: Wonder[] }>>("/wonders");
        return res.data.data.wonders;
    },

    /** Idempotent: re-discovering returns the original find and grants no XP. */
    async discover(code: string): Promise<WonderDiscoverResult> {
        const res = await apiClient.post<ApiWrapper<WonderDiscoverResult>>(`/wonders/${code}/discover`);
        return res.data.data;
    },
};

/** Great-circle distance in km. */
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const r = Math.PI / 180;
    const dLat = (lat2 - lat1) * r;
    const dLng = (lng2 - lng1) * r;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLng / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(a)));
}
