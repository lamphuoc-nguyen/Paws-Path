import apiClient from "./apiClient";
import type { ProgressResponse } from "./progressApi";

// ── Advancement book ────────────────────────────────────────────────────────

export type AdvancementTab = "EXPLORER" | "NATURALIST" | "GEOLOGIST" | "DEDICATION";
export type AdvancementFrame = "TASK" | "GOAL" | "CHALLENGE";

export interface Advancement {
    code: string;
    tab: AdvancementTab;
    parent: string | null;
    frame: AdvancementFrame;
    metric: string;
    target: number;
    value: number;
    rewardXp: number;
    /** Parent reached (or root): visible in the tree. */
    unlocked: boolean;
    reached: boolean;
    claimed: boolean;
}

export interface AdvancementState {
    tabs: AdvancementTab[];
    advancements: Advancement[];
    progress: ProgressResponse;
}

export interface AdvancementClaimResult {
    code: string;
    xpAwarded: number;
    state: AdvancementState;
}

// ── Discovery book ──────────────────────────────────────────────────────────

export type DiscoveryType = "FLORA" | "FAUNA" | "MINERAL";

export interface DiscoveryFind {
    provinceSlug: string;
    provinceName: string;
    discoveredAt: string | null;
}

/** A province where an entry occurs; country and continent let the book group by area. */
export interface DiscoveryPlace {
    slug: string;
    name: string;
    countryIso2: string | null;
    continent: string | null;
}

export interface DiscoveryEntry {
    id: string;
    name: string;
    type: DiscoveryType;
    iconUrl: string | null;
    description: string | null;
    foundIn: DiscoveryPlace[];
    discoveries: DiscoveryFind[];
    /** Vietnamese name/description (null when not translated). */
    nameVi: string | null;
    descriptionVi: string | null;
}

export interface DiscoveryLayer {
    /** Soil layer discovery id, e.g. "Topsoil Horizon (A)". */
    id: string;
    discoveries: DiscoveryFind[];
}

export interface DiscoveryBookData {
    entries: DiscoveryEntry[];
    layers: DiscoveryLayer[];
}

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export const booksApi = {
    async advancements(): Promise<AdvancementState> {
        const res = await apiClient.get<ApiWrapper<AdvancementState>>("/advancements");
        return res.data.data;
    },

    async claimAdvancement(code: string): Promise<AdvancementClaimResult> {
        const res = await apiClient.post<ApiWrapper<AdvancementClaimResult>>(`/advancements/${code}/claim`);
        return res.data.data;
    },

    async discoveryBook(): Promise<DiscoveryBookData> {
        const res = await apiClient.get<ApiWrapper<DiscoveryBookData>>("/discovery-book");
        return res.data.data;
    },
};
