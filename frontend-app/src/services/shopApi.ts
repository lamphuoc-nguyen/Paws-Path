import apiClient from "./apiClient";

interface ApiWrapper<T> {
    success: boolean;
    message?: string;
    data: T;
}

export type FrameCode =
    | "FRAME_GOLD"
    | "FRAME_LEAF"
    | "FRAME_OCEAN"
    | "FRAME_CRYSTAL"
    | "FRAME_FLAME"
    | "FRAME_LAVA"
    | "FRAME_GALAXY"
    | "FRAME_RAINBOW"
    | "FRAME_BUTTERFLY"
    | "FRAME_FLOWER"
    | "FRAME_FOX"
    | "FRAME_BUNNY"
    | "FRAME_SKY"
    | "FRAME_UNICORN"
    | "FRAME_PRINCESS"
    | "FRAME_WIZARD"
    | "FRAME_MOON"
    | "FRAME_HORNS";

export type BackgroundCode = "BG_CANDY" | "BG_AURORA" | "BG_SUNSET" | "BG_GALAXY";

/** Title-plate badges: BADGE_FUN_* are sold, BADGE_GEO_* are earned by learning. */
export type BadgeCode = `BADGE_${"FUN" | "GEO"}_${string}`;

export type HelperCode = "SPARKLE_HINT" | "WONDER_WHISPER" | "STREAK_SHIELD";

export type ShopItemCode = HelperCode | FrameCode | BackgroundCode | BadgeCode;

export type ShopKind = "HELPER" | "FRAME" | "BACKGROUND" | "BADGE";

/** Wearable slot (one item worn per slot). */
export type ShopSlot = Exclude<ShopKind, "HELPER">;

export interface ShopItem {
    code: ShopItemCode;
    kind: ShopKind;
    price: number;
    /** Quantity held (STREAK_SHIELD: shields on the streak now). */
    owned: number;
    maxOwned: number;
    equipped: boolean;
}

/** A geology badge: unlocked when `value` reaches `target`. */
export interface GeologyBadge {
    code: BadgeCode;
    value: number;
    target: number;
    unlocked: boolean;
    equipped: boolean;
}

export interface CoinEntry {
    amount: number;
    reason: string;
    at: string;
}

export interface ShopState {
    balance: number;
    items: ShopItem[];
    geologyBadges: GeologyBadge[];
    equippedFrame: FrameCode | null;
    equippedBackground: BackgroundCode | null;
    equippedBadge: BadgeCode | null;
    history: CoinEntry[];
}

/** Paw Coins: earned by playing, spent in the shop (no real money). */
export const shopApi = {
    async get(): Promise<ShopState> {
        const res = await apiClient.get<ApiWrapper<ShopState>>("/shop");
        return res.data.data;
    },

    async buy(code: ShopItemCode): Promise<ShopState> {
        const res = await apiClient.post<ApiWrapper<ShopState>>(`/shop/items/${code}/buy`);
        return res.data.data;
    },

    /** Wears an item in its slot; `code` null takes it off. */
    async equip(slot: ShopSlot, code: ShopItemCode | null): Promise<ShopState> {
        const res = await apiClient.post<ApiWrapper<ShopState>>("/shop/equip", { slot, code });
        return res.data.data;
    },

    /** Uses one helper (sparkle hint or wonder whisper). */
    async use(code: "SPARKLE_HINT" | "WONDER_WHISPER"): Promise<ShopState> {
        const res = await apiClient.post<ApiWrapper<ShopState>>(`/shop/items/${code}/use`);
        return res.data.data;
    },
};
