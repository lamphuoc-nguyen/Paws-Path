import type { CSSProperties } from "react";

/**
 * "Travel Book" pixel UI pack (/public/book-ui-pack). The pack ships without a license file:
 * confirm its terms before a commercial release (like the Cozy icon pack).
 *
 * Pieces are 9-sliced and scaled by an integer factor with nearest-neighbour sampling so the
 * pixel art stays crisp at any size. Insets are in source pixels: [top, right, bottom, left].
 */
const BASE = "/book-ui-pack/Sprites";

const PIECES = {
    cover: { file: "UI_TravelBook_BookCover01a.png", slice: [12, 12, 12, 12] },
    pageLeft: { file: "UI_TravelBook_BookPageLeft01a.png", slice: [8, 4, 8, 8] },
    pageRight: { file: "UI_TravelBook_BookPageRight01a.png", slice: [8, 8, 8, 4] },
    slot: { file: "UI_TravelBook_Slot01a.png", slice: [4, 4, 4, 4] },
    slotSelected: { file: "UI_TravelBook_Slot01b.png", slice: [4, 4, 4, 4] },
    slotLocked: { file: "UI_TravelBook_Slot01c.png", slice: [4, 4, 4, 4] },
    banner: { file: "UI_TravelBook_Frame01a.png", slice: [4, 4, 4, 4] },
    bannerSelected: { file: "UI_TravelBook_FrameSelect01b.png", slice: [4, 4, 4, 4] },
    popup: { file: "UI_TravelBook_Popup01a.png", slice: [6, 6, 6, 6] },
} as const;

export type BookPiece = keyof typeof PIECES;

export const BOOK_SPRITES = {
    star: `${BASE}/UI_TravelBook_IconStar01a.png`,
    starHalf: `${BASE}/UI_TravelBook_IconStar01c.png`,
    starEmpty: `${BASE}/UI_TravelBook_IconStar01e.png`,
    tick: `${BASE}/UI_TravelBook_IconTick01a.png`,
    cross: `${BASE}/UI_TravelBook_IconCross01a.png`,
    arrow: `${BASE}/UI_TravelBook_IconArrow01a.png`,
    marker: `${BASE}/UI_TravelBook_Marker01a.png`,
    barFrame: `${BASE}/UI_TravelBook_Bar01a.png`,
    barFill: `${BASE}/UI_TravelBook_Fill01a.png`,
    line: `${BASE}/UI_TravelBook_Line01a.png`,
} as const;

/** Animated slot cursor frames (4), cycled with CSS steps(). */
export const SLOT_CURSOR_FRAMES = [1, 2, 3, 4].map((n) => `/book-ui-pack/Sprites Animated/UI_TravelBook_SlotCursor01a_${n}.png`);

/**
 * border-image style for a pack piece. The pixel scale comes from the CSS variable --book-px
 * (default 3) so a container can switch it per breakpoint, e.g. "[--book-px:2] sm:[--book-px:3]".
 */
export function bookSkin(piece: BookPiece): CSSProperties {
    const { file, slice } = PIECES[piece];
    const w = slice.map((n) => `calc(${n}px * var(--book-px, 3))`).join(" ");
    return {
        borderStyle: "solid",
        borderWidth: w,
        borderImage: `url("${BASE}/${file}") ${slice.join(" ")} fill / ${w} stretch`,
        imageRendering: "pixelated",
    };
}
