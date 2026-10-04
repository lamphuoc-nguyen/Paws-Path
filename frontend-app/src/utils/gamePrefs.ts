import { useSyncExternalStore } from "react";

/**
 * Per-device gamification preferences (Settings → Game). Everything defaults to on; turning a
 * switch off only hides the effect, progress and rewards are unchanged.
 * Fog of war lives in usePassport (its own key) and is shown in the same section.
 */
export type GamePrefs = {
    /** "Advancement made!" pop-ups (advancements still land in the book). */
    achievementPopups: boolean;
    /** Floating "+XP" chips on the map. */
    xpPopups: boolean;
    /** Animated title-badge effects (flames, frost, petals, lightning…). */
    titleEffects: boolean;
};

const STORAGE_KEY = "pawpaths_game_prefs";
const DEFAULTS: GamePrefs = { achievementPopups: true, xpPopups: true, titleEffects: true };
const listeners = new Set<() => void>();

function read(): GamePrefs {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<GamePrefs>) } : DEFAULTS;
    } catch {
        return DEFAULTS;
    }
}

let prefs = read();

export function getGamePrefs(): GamePrefs {
    return prefs;
}

export function setGamePref<K extends keyof GamePrefs>(key: K, value: GamePrefs[K]): void {
    prefs = { ...prefs, [key]: value };
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
        // preference only
    }
    listeners.forEach((l) => l());
}

/** React binding for the game preferences. */
export function useGamePrefs(): GamePrefs {
    return useSyncExternalStore(
        (cb) => {
            listeners.add(cb);
            return () => listeners.delete(cb);
        },
        getGamePrefs,
        () => DEFAULTS
    );
}
