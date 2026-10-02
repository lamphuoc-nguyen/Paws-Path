import { UI_SOUNDS } from "../components/HUD/skin/uiSkin";

const cache = new Map<string, HTMLAudioElement>();

/** Plays a short UI sound from the Kenney pack. Silently ignores autoplay/decoder errors. */
export function playUiSound(name: keyof typeof UI_SOUNDS = "click", volume = 0.4): void {
    try {
        const src = UI_SOUNDS[name];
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
