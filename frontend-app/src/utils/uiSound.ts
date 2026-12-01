import { useSyncExternalStore } from "react";

import { UI_SOUNDS } from "../components/HUD/skin/uiSkin";

/**
 * Game sound effects, built from the sound library by scripts/sfx/build-sfx.mjs
 * (keep the names in sync with PICKS there).
 */
export const SFX = {
    reward: "/sfx/reward.wav",
    medal: "/sfx/medal.wav",
    stamp: "/sfx/stamp.wav",
    levelUp: "/sfx/levelUp.wav",
    correct: "/sfx/correct.wav",
    wrong: "/sfx/wrong.wav",
    shield: "/sfx/shield.wav",
    equip: "/sfx/equip.wav",
    bookOpen: "/sfx/bookOpen.wav",
    bookClose: "/sfx/bookClose.wav",
    pageTurn: "/sfx/pageTurn.wav",
    mapOpen: "/sfx/mapOpen.wav",
    whoosh: "/sfx/whoosh.wav",
    toggleOn: "/sfx/toggleOn.wav",
    toggleOff: "/sfx/toggleOff.wav",
    error: "/sfx/error.wav",
    pop: "/sfx/pop.wav",
    /** Mai's typewriter blip. */
    talk: "/sfx/talk.wav",
    select: "/sfx/select.wav",
    popupOpen: "/sfx/popupOpen.wav",
    popupClose: "/sfx/popupClose.wav",
    swipe: "/sfx/swipe.wav",
} as const;

export type SfxName = keyof typeof SFX;

// ── on/off preference (per device) ──────────────────────────────────────────
const STORAGE_KEY = "pawpaths_sound";
const listeners = new Set<() => void>();

function readEnabled(): boolean {
    try {
        return localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
        return true;
    }
}

let enabled = readEnabled();

export function isSoundEnabled(): boolean {
    return enabled;
}

export function setSoundEnabled(on: boolean): void {
    enabled = on;
    try {
        localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
    } catch {
        // preference only
    }
    if (!on && typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
            window.speechSynthesis.cancel();
        } catch {
            // ignore
        }
    }
    listeners.forEach((l) => l());
}

/** React binding for the sound on/off preference. */
export function useSoundEnabled(): [boolean, (on: boolean) => void] {
    const value = useSyncExternalStore(
        (cb) => {
            listeners.add(cb);
            return () => listeners.delete(cb);
        },
        isSoundEnabled,
        () => true
    );
    return [value, setSoundEnabled];
}

// ── playback ────────────────────────────────────────────────────────────────
const cache = new Map<string, HTMLAudioElement>();

function play(src: string, volume: number): void {
    if (!enabled) return;
    try {
        let audio = cache.get(src);
        if (!audio) {
            audio = new Audio(src);
            audio.preload = "auto";
            cache.set(src, audio);
        }
        audio.volume = volume;
        audio.currentTime = 0;
        void audio.play().catch(() => undefined);
    } catch {
        // Audio unavailable (e.g. SSR, blocked): sound is decorative only.
    }
}

/** Plays a short UI click/tap from the Kenney pack. Silently ignores autoplay/decoder errors. */
export function playUiSound(name: keyof typeof UI_SOUNDS = "click", volume = 0.4): void {
    play(UI_SOUNDS[name], volume);
}

/** Plays a game sound effect (rewards, level up, book, ...). Respects the sound preference. */
export function playSfx(name: SfxName, volume = 0.5): void {
    play(SFX[name], volume);
}
