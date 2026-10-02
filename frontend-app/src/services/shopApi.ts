import apiClient from "./apiClient";

interface ApiWrapper<T> {
    success: boolean;
    message?: string;
    data: T;
}

export type ShopItemCode =
    | "SPARKLE_HINT"
    | "STREAK_SHIELD"
    | "FRAME_GOLD"
    | "FRAME_LEAF"
    | "FRAME_OCEAN"
    | "FRAME_FLAME"
    | "FRAME_RAINBOW";

export type FrameCode = Extract<ShopItemCode, `FRAME_${string}`>;

export interface ShopItem {
    code: ShopItemCode;
    kind: "HELPER" | "FRAME";
    price: number;
    /** Quantity held (STREAK_SHIELD: shields on the streak now). */
    owned: number;
    maxOwned: number;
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
    equippedFrame: FrameCode | null;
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

    async equipFrame(code: FrameCode | null): Promise<ShopState> {
        const res = await apiClient.post<ApiWrapper<ShopState>>("/shop/frames/equip", { code });
        return res.data.data;
    },

    async useHint(): Promise<ShopState> {
        const res = await apiClient.post<ApiWrapper<ShopState>>("/shop/hints/use");
        return res.data.data;
    },
};
