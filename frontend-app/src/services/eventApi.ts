import apiClient from "./apiClient";
import type { ProgressResponse } from "./progressApi";
import type { ShopItemCode } from "./shopApi";

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export type EventMissionCode =
    | "EXPLORE_PROVINCES"
    | "DISCOVER"
    | "STAMP_LANDMARKS"
    | "FIND_WONDER"
    | "MEMORY_TRIP"
    | "MEMORY_QUIZ";

/** A mission counted from what the player did during the event; `progress` is capped at `target`. */
export interface EventMission {
    code: EventMissionCode;
    progress: number;
    target: number;
    rewardXp: number;
    rewardCoins: number;
    claimed: boolean;
}

/** The grand prize: a shop item that isn't sold, claimable once every mission is claimed. */
export interface EventPrize {
    itemCode: ShopItemCode;
    claimable: boolean;
    claimed: boolean;
}

/**
 * A limited-time event. Dates are Vietnam days (YYYY-MM-DD), inclusive. After `endsOn` the event
 * isn't `running` (progress stops counting) but rewards can be claimed until `claimUntil`.
 */
export interface GameEvent {
    code: "GRAND_OPENING";
    startsOn: string;
    endsOn: string;
    claimUntil: string;
    today: string;
    /** Days left including today; 0 once the event has ended. */
    daysLeft: number;
    running: boolean;
    missions: EventMission[];
    prize: EventPrize;
}

export interface EventClaimResult {
    event: GameEvent;
    xpAwarded: number;
    coinsAwarded: number;
    /** Set when the grand prize was claimed. */
    itemCode: ShopItemCode | null;
    progress: ProgressResponse;
}

export const eventApi = {
    /** The event on today, or null when there is none. */
    async current(): Promise<GameEvent | null> {
        const res = await apiClient.get<ApiWrapper<GameEvent | null>>("/events/current");
        return res.data.data ?? null;
    },

    /** Claims a finished mission, or "PRIZE" once every mission is claimed. */
    async claim(eventCode: string, claimCode: EventMissionCode | "PRIZE"): Promise<EventClaimResult> {
        const res = await apiClient.post<ApiWrapper<EventClaimResult>>(`/events/${eventCode}/claims/${claimCode}`);
        return res.data.data;
    },
};
