import apiClient from "./apiClient";
import type { ProgressResponse } from "./progressApi";

export type ReviewKind = "LANDMARK" | "WONDER" | "PROVINCE";
/** The starting map: the world, Vietnam, or the rest of Southeast Asia (provinces of its other countries). */
export type ReviewScope = "WORLD" | "VIETNAM" | "COUNTRY";

/** A place the player already found. The answer isn't included: guessing reveals it. */
export interface ReviewCard {
    kind: ReviewKind;
    ref: string;
    /** Starting map: the world (landmarks, wonders) or Vietnam (provinces). */
    scope: ReviewScope;
    nameEn: string;
    nameVi: string | null;
    /** Landmark: its country. Wonder: its riddle. Province: none. */
    clueEn: string | null;
    clueVi: string | null;
    imageUrl: string | null;
    imagePageUrl: string | null;
    imageLicense: string | null;
    imageArtist: string | null;
    /** Provinces: how many things the player found there. */
    finds: number | null;
    /** The hint flies here: near the place, never on it. */
    hintLat: number;
    hintLng: number;
    hintZoom: number;
    /** Stars last time; null when never reviewed. */
    lastStars: number | null;
    /** Easy mode only: three pins (the place and two far decoys) in random order; empty otherwise. */
    choices: { latitude: number; longitude: number }[];
    /** Province cards: the slug of its country, whose outlines the map shows. */
    country?: string | null;
}

export interface ReviewOverview {
    learned: number;
    landmarks: number;
    wonders: number;
    provinces: number;
    reviewed: number;
    /** Places the player got 3 stars on last time. */
    remembered: number;
    minPlaces: number;
    rewardedTripsLeft: number;
}

export interface ReviewDeck {
    /** Empty until the player has found `overview.minPlaces` places. */
    cards: ReviewCard[];
    overview: ReviewOverview;
}

export interface ReviewGuess {
    kind: ReviewKind;
    ref: string;
    latitude: number;
    longitude: number;
    hintUsed: boolean;
}

export interface ReviewReveal {
    kind: ReviewKind;
    ref: string;
    nameEn: string;
    nameVi: string | null;
    latitude: number;
    longitude: number;
    distanceKm: number;
    /** Province guesses: the pin is inside the province. */
    inside: boolean;
    stars: number;
    factEn: string | null;
    factVi: string | null;
}

export interface ReviewFinishResult {
    rounds: ReviewReveal[];
    stars: number;
    maxStars: number;
    xpAwarded: number;
    coinsAwarded: number;
    /** Stars were earned but today's rewarded trips were used up. */
    rewardCapped: boolean;
    overview: ReviewOverview;
    progress: ProgressResponse;
}

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export const reviewTripApi = {
    /** `easy`: each card comes with three pins to choose from instead of a free tap on the map. */
    async deck(rounds = 5, easy = false): Promise<ReviewDeck> {
        const res = await apiClient.get<ApiWrapper<ReviewDeck>>("/review-trip/deck", { params: { rounds, easy } });
        return res.data.data;
    },

    /** Scores one guess (nothing is saved). */
    async guess(guess: ReviewGuess): Promise<ReviewReveal> {
        const res = await apiClient.post<ApiWrapper<ReviewReveal>>("/review-trip/guess", guess);
        return res.data.data;
    },

    /** Re-scores the whole trip on the server, saves review progress and pays the daily rewards. */
    async finish(rounds: ReviewGuess[]): Promise<ReviewFinishResult> {
        const res = await apiClient.post<ApiWrapper<ReviewFinishResult>>("/review-trip/finish", { rounds });
        return res.data.data;
    },
};
