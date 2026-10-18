import type { GameIconName } from "../components/HUD/skin/gameIcons";

/** What a post's button opens in the lobby. */
export type NewsAction = "event" | "quiz" | "review" | "album" | "play";

/**
 * A "What's New" post. Title and body are translated in i18n/locales/{en,vi}/news.json under
 * `posts.<id>`. Add new posts at the top: the newest unread one opens the panel once.
 */
export interface NewsPost {
    id: string;
    /** Release day, YYYY-MM-DD. */
    date: string;
    icon: GameIconName;
    action?: NewsAction;
}

export const NEWS: NewsPost[] = [
    { id: "asia", date: "2026-10-18", icon: "star", action: "play" },
    { id: "europe", date: "2026-10-17", icon: "planet", action: "play" },
    { id: "southeast-asia", date: "2026-10-17", icon: "pin", action: "play" },
    { id: "grand-opening", date: "2026-10-04", icon: "gift", action: "event" },
    { id: "why-questions", date: "2026-10-04", icon: "book", action: "quiz" },
    { id: "sticker-album", date: "2026-10-04", icon: "paw", action: "album" },
    { id: "vietnamese", date: "2026-10-04", icon: "planet" },
    { id: "healthy-play", date: "2026-10-04", icon: "shield" },
    { id: "memory-games", date: "2026-10-03", icon: "pin", action: "review" },
];

const SEEN_KEY = "pawpaths_news_seen";

/** Id of the newest post the player has seen (per device). */
function seenId(): string | null {
    try {
        return localStorage.getItem(SEEN_KEY);
    } catch {
        return null;
    }
}

/** How many posts are newer than the last one seen. */
export function unreadNewsCount(): number {
    const seen = seenId();
    const index = NEWS.findIndex((p) => p.id === seen);
    return index < 0 ? NEWS.length : index;
}

export function markNewsSeen(): void {
    try {
        localStorage.setItem(SEEN_KEY, NEWS[0].id);
    } catch {
        // storage unavailable: the posts just count as unread next time
    }
}
