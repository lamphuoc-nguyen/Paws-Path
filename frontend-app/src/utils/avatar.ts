import { createAvatar } from '@dicebear/core';
import type { Style } from '@dicebear/core';
import * as adventurer from '@dicebear/adventurer';
import * as avataaars from '@dicebear/avataaars';
import * as bigSmile from '@dicebear/big-smile';
import * as bottts from '@dicebear/bottts';
import * as funEmoji from '@dicebear/fun-emoji';
import * as lorelei from '@dicebear/lorelei';
import * as pixelArt from '@dicebear/pixel-art';
import * as thumbs from '@dicebear/thumbs';

/**
 * DiceBear avatars drawn in the browser (nothing is sent to dicebear.com). A player's avatar is
 * saved as the code "style:seed"; ids must match AvatarCodes.STYLES in the backend.
 */
export const AVATAR_STYLES = [
    { id: 'adventurer', style: adventurer },
    { id: 'avataaars', style: avataaars },
    { id: 'big-smile', style: bigSmile },
    { id: 'lorelei', style: lorelei },
    { id: 'fun-emoji', style: funEmoji },
    { id: 'pixel-art', style: pixelArt },
    { id: 'bottts', style: bottts },
    { id: 'thumbs', style: thumbs },
] as const satisfies ReadonlyArray<{ id: string; style: Style<object> }>;

export type AvatarStyleId = (typeof AVATAR_STYLES)[number]['id'];

const STYLE_BY_ID = new Map<string, Style<object>>(AVATAR_STYLES.map((s) => [s.id, s.style]));

/** Soft backgrounds, picked per seed so each avatar keeps its colour. */
const BACKGROUNDS = ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf', 'c1f4c5'];

/** Same rule as the backend: known style, 1-16 letters/digits. */
const CODE = /^([a-z-]{1,12}):([A-Za-z0-9]{1,16})$/;

export function makeAvatarCode(style: AvatarStyleId, seed: string): string {
    return `${style}:${seed}`;
}

export function parseAvatarCode(code: string | null | undefined): { style: AvatarStyleId; seed: string } | null {
    const m = code ? CODE.exec(code) : null;
    if (!m || !STYLE_BY_ID.has(m[1])) return null;
    return { style: m[1] as AvatarStyleId, seed: m[2] };
}

/** Random 8-character seed for new avatar choices. */
export function randomSeed(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

const cache = new Map<string, string>();

function render(style: string, seed: string): string {
    const key = `${style}:${seed}`;
    let uri = cache.get(key);
    if (!uri) {
        uri = createAvatar(STYLE_BY_ID.get(style)!, { seed, backgroundColor: BACKGROUNDS }).toDataUri();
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
    const meta = STYLE_BY_ID.get(style)!.meta ?? {};
    return {
        title: meta.title ?? style,
        creator: meta.creator ?? 'DiceBear',
        license: meta.license?.name ?? '',
        source: meta.source,
    };
}
