import apiClient from "./apiClient";

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export type StickerKind = "LANDMARK" | "WONDER" | "SPECIES";

/** Album pages: landmarks by continent, then wonders and nature. */
export type StickerPageId =
    | "ASIA"
    | "EUROPE"
    | "AFRICA"
    | "NORTH_AMERICA"
    | "SOUTH_AMERICA"
    | "OCEANIA"
    | "ANTARCTICA"
    | "WONDERS"
    | "NATURE";

/** One album slot (something learned). `earnedAt` is null until it is mastered in Memory Quiz. */
export interface Sticker {
    kind: StickerKind;
    ref: string;
    nameEn: string;
    nameVi: string | null;
    imageUrl: string | null;
    /** Memory level now (0-5). */
    level: number;
    earnedAt: string | null;
}

export interface StickerPage {
    id: StickerPageId;
    stickers: Sticker[];
    earned: number;
}

/** Paws grows with the album: stage 0-4, next stage at `nextAt` stickers (null at the last). */
export interface Companion {
    stage: number;
    stickers: number;
    nextAt: number | null;
}

export interface StickerAlbum {
    pages: StickerPage[];
    earned: number;
    total: number;
    /** Memory level that earns a sticker. */
    masteredLevel: number;
    companion: Companion;
}

/** Sticker album: earned by mastering what the player learned (never bought). */
export const stickerApi = {
    async album(): Promise<StickerAlbum> {
        const res = await apiClient.get<ApiWrapper<StickerAlbum>>("/stickers");
        return res.data.data;
    },
};
