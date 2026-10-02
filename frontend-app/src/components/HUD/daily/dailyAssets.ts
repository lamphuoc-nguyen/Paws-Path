import type { DailyQuestCode } from "../../../services/dailyApi";

/** Game art reused from /public/images for the 7 login-reward days (day 7 is the chest). */
export const DAY_ICONS: Array<string | null> = [
    "/images/ores/coal.png",
    "/images/ores/iron.png",
    "/images/ores/copper.png",
    "/images/ores/silver.png",
    "/images/ores/titanium.png",
    "/images/ores/gold.png",
    null,
];

export const QUEST_ICONS: Record<DailyQuestCode, string> = {
    LOGIN: "/images/crops/tea-leaves.png",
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
