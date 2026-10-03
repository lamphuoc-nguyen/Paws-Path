import { useSyncExternalStore } from 'react';
import { createAvatar } from '@dicebear/core';
import type { Style } from '@dicebear/core';

/**
 * DiceBear avatars drawn in the browser (nothing is sent to dicebear.com). A player's avatar is
 * saved as the code "style:seed"; ids must match AvatarCodes.STYLES in the backend.
 *
 * Each style's artwork is its own chunk (~15-270 KB each), loaded the first time it is drawn: the
 * map only downloads the style the player wears, and the picker loads the rest when it opens.
 * Until a style arrives its avatars show a soft placeholder; components re-render via
 * {@link useAvatarStylesVersion} once it has loaded.
 */
const LOADERS = {
    adventurer: () => import('@dicebear/adventurer'),
    avataaars: () => import('@dicebear/avataaars'),
    'big-smile': () => import('@dicebear/big-smile'),
    lorelei: () => import('@dicebear/lorelei'),
    'fun-emoji': () => import('@dicebear/fun-emoji'),
    'pixel-art': () => import('@dicebear/pixel-art'),
    bottts: () => import('@dicebear/bottts'),
    thumbs: () => import('@dicebear/thumbs'),
} satisfies Record<string, () => Promise<Style<object>>>;

export type AvatarStyleId = keyof typeof LOADERS;

/** Styles in picker order. */
export const AVATAR_STYLES = (Object.keys(LOADERS) as AvatarStyleId[]).map((id) => ({ id }));

const loaded = new Map<AvatarStyleId, Style<object>>();
const pending = new Set<AvatarStyleId>();
const listeners = new Set<() => void>();
let version = 0;

function ensureLoaded(id: AvatarStyleId): void {
    if (loaded.has(id) || pending.has(id)) return;
    pending.add(id);
    LOADERS[id]()
        .then((style) => {
            loaded.set(id, style);
            version++;
            listeners.forEach((l) => l());
        })
        .catch(() => undefined)
        .finally(() => pending.delete(id));
}

/** Loads every style (for the picker). */
export function preloadAvatarStyles(): void {
    AVATAR_STYLES.forEach(({ id }) => ensureLoaded(id));
}

/** Changes whenever a style finishes loading: use it to re-render avatars. */
export function useAvatarStylesVersion(): number {
    return useSyncExternalStore(
        (cb) => {
            listeners.add(cb);
            return () => listeners.delete(cb);
        },
        () => version,
        () => version
    );
}

/** Soft backgrounds, picked per seed so each avatar keeps its colour. */
const BACKGROUNDS = ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf', 'c1f4c5'];

/** Shown for the moment a style is still downloading. */
const PLACEHOLDER = `data:image/svg+xml;utf8,${encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'><rect width='1' height='1' fill='#d1d4f9'/></svg>"
)}`;

/** Same rule as the backend: known style, 1-16 letters/digits. */
const CODE = /^([a-z-]{1,12}):([A-Za-z0-9]{1,16})$/;

const isStyle = (id: string): id is AvatarStyleId => Object.prototype.hasOwnProperty.call(LOADERS, id);

export function makeAvatarCode(style: AvatarStyleId, seed: string): string {
    return `${style}:${seed}`;
}

export function parseAvatarCode(code: string | null | undefined): { style: AvatarStyleId; seed: string } | null {
    const m = code ? CODE.exec(code) : null;
    if (!m || !isStyle(m[1])) return null;
    return { style: m[1], seed: m[2] };
}

/** Random 8-character seed for new avatar choices. */
export function randomSeed(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

const cache = new Map<string, string>();

function render(style: AvatarStyleId, seed: string): string {
    const art = loaded.get(style);
    if (!art) {
        ensureLoaded(style);
        return PLACEHOLDER;
    }
    const key = `${style}:${seed}`;
    let uri = cache.get(key);
    if (!uri) {
        uri = createAvatar(art, { seed, backgroundColor: BACKGROUNDS }).toDataUri();
        if (cache.size > 300) cache.clear();
        cache.set(key, uri);
    }
    return uri;
}

/**
 * Image URI for a saved avatar code. Players who never picked one get the original look
 * (Avataaars seeded by their name).
 */
export function avatarUri(code: string | null | undefined, fallbackSeed: string): string {
    const parsed = parseAvatarCode(code);
    return parsed ? render(parsed.style, parsed.seed) : render('avataaars', fallbackSeed || 'Guest');
}

/** Preview for the picker. */
export function avatarPreviewUri(style: AvatarStyleId, seed: string): string {
    return render(style, seed);
}

/** Artist credit for a style (several styles are CC BY 4.0 and need attribution). */
export function avatarCredit(style: AvatarStyleId): { title: string; creator: string; license: string; source?: string } {
    const meta = loaded.get(style)?.meta ?? {};
    return {
        title: meta.title ?? style,
        creator: meta.creator ?? 'DiceBear',
        license: meta.license?.name ?? '',
        source: meta.source,
    };
}
