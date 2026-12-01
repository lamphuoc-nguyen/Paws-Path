import type { DailyQuestCode } from "../../../services/dailyApi";

/** Custom Lantern Sky Almanac AI-generated illustrations (stored in /public/images/daily-lantern/). */
export const LANTERN_ASSETS = {
    hero: "/images/daily-lantern/lantern-hero.jpg",
    amulet: "/images/daily-lantern/jade-amulet.jpg",
    chest: "/images/daily-lantern/lacquer-chest.jpg",
    questTea: "/images/daily-lantern/quest-tea.jpg",
} as const;

export const QUEST_ICONS: Record<DailyQuestCode, string> = {
    LOGIN: LANTERN_ASSETS.questTea,
    DISCOVER: "/images/crops/dragonfruit.png",
    PROVINCES: "/images/animals/swiftlet.png",
};

export const MASCOT = "/images/daily/mascot.webp";

export const PETALS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `/vfx/blossom-${n}.png`);

/** mm:ss style countdown (hh:mm:ss). */
export function formatCountdown(totalSeconds: number): string {
    const s = Math.max(0, Math.floor(totalSeconds));
    const h = String(Math.floor(s / 3600)).padStart(2, "0");
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const sec = String(s % 60).padStart(2, "0");
    return `${h}:${m}:${sec}`;
}
