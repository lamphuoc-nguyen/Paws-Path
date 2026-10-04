import { useCallback, useEffect, useRef, useState } from "react";

const TICK_MS = 15_000;
/** A pause this long (not playing, or the tab hidden) ends the "in a row" session. */
const SESSION_GAP_MS = 5 * 60_000;

function todayKey(userId: string): string {
    const d = new Date();
    const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return `pawpaths_playtime:${userId}:${day}`;
}

function readSeconds(key: string): number {
    try {
        return Number(localStorage.getItem(key)) || 0;
    } catch {
        return 0;
    }
}

/**
 * Play time for healthy-play reminders: seconds played today (kept on this device, per player)
 * and minutes played in a row. Only counts while {@code active} and the tab is visible.
 */
export function usePlayTime(userId: string | undefined, active: boolean) {
    const [todaySeconds, setTodaySeconds] = useState(() => (userId ? readSeconds(todayKey(userId)) : 0));
    const [sessionSeconds, setSessionSeconds] = useState(0);
    /** Time of the last counted tick (0 = none yet this visit: the first tick starts a new session). */
    const lastTickAt = useRef(0);

    useEffect(() => {
        if (!userId || !active) return;
        const id = setInterval(() => {
            if (document.visibilityState !== "visible") return;
            const now = Date.now();
            const gap = lastTickAt.current ? now - lastTickAt.current : Infinity;
            lastTickAt.current = now;
            const key = todayKey(userId);
            const today = readSeconds(key) + TICK_MS / 1000;
            try {
                localStorage.setItem(key, String(today));
            } catch {
                // reminders still work for this visit
            }
            setTodaySeconds(today);
            // A long pause since the last tick starts a new "in a row" session.
            setSessionSeconds((s) => (gap > SESSION_GAP_MS ? 0 : s) + TICK_MS / 1000);
        }, TICK_MS);
        return () => clearInterval(id);
    }, [userId, active]);

    /** After a break: the "in a row" counter starts again. */
    const resetSession = useCallback(() => setSessionSeconds(0), []);

    return { minutesToday: Math.floor(todaySeconds / 60), sessionMinutes: Math.floor(sessionSeconds / 60), resetSession };
}
