import { tutorialApi } from "../services/tutorialApi";

/** Mai's expressions (her chibi sprites, /images/AI/CHIBI_4-7.png). */
export type MaiEmotion = "idle" | "happy" | "surprised" | "thinking";

/** Where a step happens: the lobby, or anywhere in the game (globe, province, underground). */
export type TutorialPhase = "lobby" | "game";

/**
 * One step of the first-run tutorial. Mai's line is translated in i18n/locales/{en,vi}/tutorial.json
 * under `steps.<id>`.
 */
export interface TutorialStep {
    id: string;
    phase: TutorialPhase;
    /** CSS selector of what Mai points at (the first one on screen is used). */
    target?: string;
    /**
     * "info": Next moves on. "action": the player does it and the step moves on by itself (Next
     * still moves on, so nobody gets stuck).
     */
    kind: "info" | "action";
    emotion: MaiEmotion;
    /** Leave the step out when its target isn't on screen (e.g. no event running). */
    optional?: boolean;
    /** Info steps dim and block the screen unless this is false (so a card just earned stays readable). */
    dim?: boolean;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
    { id: "welcome", phase: "lobby", kind: "info", emotion: "happy" },
    { id: "daily", phase: "lobby", target: '[data-tour="daily"]', kind: "info", emotion: "idle" },
    { id: "event", phase: "lobby", target: '[data-tour="event"]', kind: "info", emotion: "surprised", optional: true },
    { id: "review", phase: "lobby", target: '[data-tour="review"]', kind: "info", emotion: "thinking", optional: true },
    { id: "coins", phase: "lobby", target: '[data-tour="coins"]', kind: "info", emotion: "happy", optional: true },
    { id: "news", phase: "lobby", target: '[data-tour="news"]', kind: "info", emotion: "idle", optional: true },
    { id: "play", phase: "lobby", target: '[data-tour="play"]', kind: "action", emotion: "happy" },
    { id: "globe", phase: "game", kind: "action", emotion: "happy" },
    { id: "province", phase: "game", kind: "action", emotion: "thinking" },
    { id: "dig", phase: "game", target: "#btn-look-forward-province", kind: "action", emotion: "surprised" },
    { id: "discover", phase: "game", kind: "action", emotion: "thinking" },
    { id: "sparkles", phase: "game", kind: "info", emotion: "happy", dim: false },
    { id: "askMai", phase: "game", kind: "info", emotion: "happy", dim: false },
];

export const FIRST_GAME_STEP = TUTORIAL_STEPS.findIndex((s) => s.phase === "game");

const key = (userId: string) => `pawpaths_tutorial_${userId}`;

/**
 * Whether this player finished or skipped the tutorial, as cached on this device. The account's
 * own record is on the server (tutorialApi); useTutorial asks it when this cache has nothing.
 */
export function tutorialSeen(userId: string): boolean {
    try {
        return localStorage.getItem(key(userId)) !== null;
    } catch {
        // storage unavailable: don't show it on every visit
        return true;
    }
}

/** Caches the outcome on this device only (e.g. what the server already knows). */
export function cacheTutorialSeen(userId: string, how: "done" | "skipped"): void {
    try {
        localStorage.setItem(key(userId), how);
    } catch {
        // storage unavailable: nothing to remember
    }
}

export function markTutorialSeen(userId: string, how: "done" | "skipped"): void {
    cacheTutorialSeen(userId, how);
    tutorialApi.save(how === "done" ? "DONE" : "SKIPPED").catch(() => undefined); // the device cache still works
}

export function resetTutorial(userId: string): void {
    try {
        localStorage.removeItem(key(userId));
    } catch {
        // storage unavailable
    }
    tutorialApi.clear().catch(() => undefined);
}
