/**
 * Pixel-art UI skin used by the game HUD.
 *
 * Every frame is a 9-slice (or 3-slice) sprite drawn at native resolution and scaled by an
 * integer factor with `image-rendering: pixelated`, so it stays crisp at any size.
 *
 * To use a purchased UI kit, export each piece as its own transparent PNG (no preview
 * checkerboard), drop it in /public/ui/<kit>/ and update `src` + `slice` below:
 *   - slice: pixels from each edge (top right bottom left) that must not stretch,
 *            i.e. the size of the corner ornament in the source PNG.
 *   - scale: integer multiplier (2 or 3). Never use fractions or pixels blur/uneven.
 *   - fill:  draw the centre of the sprite as the background (panels) or leave it
 *            transparent (portrait frames around an image).
 */
export type PixelSlice = number | [top: number, right: number, bottom: number, left: number];

export interface PixelSkin {
    src: string;
    slice: PixelSlice;
    scale: number;
    fill: boolean;
}

export const PIXEL_SKINS = {
    /** Main HUD panel: navy fill, gold rim, gem corner plates. Source 24x24. */
    panel: { src: "/ui/pixel/panel.png", slice: 8, scale: 2, fill: true },
    /** Avatar frame: same rim with teal gems, transparent centre. Source 24x24. */
    portrait: { src: "/ui/pixel/portrait.png", slice: 8, scale: 2, fill: false },
    /** Title banner: navy band, gold trim, pink swallowtails. Source 24x12, ends 7px. */
    ribbon: { src: "/ui/pixel/ribbon.png", slice: [0, 7, 0, 7], scale: 2, fill: true },
    /** XP bar housing: gold rim, dark track. Source 16x10. */
    bar: { src: "/ui/pixel/bar.png", slice: 5, scale: 2, fill: true },
} satisfies Record<string, PixelSkin>;

export type PixelSkinName = keyof typeof PIXEL_SKINS;

/** Standalone sprites (not sliced). */
export const PIXEL_SPRITES = {
    /** Octagonal level badge. Source 15x15. */
    badge: { src: "/ui/pixel/badge.png", width: 15, height: 15 },
};

/** Inner track inset of the bar sprite, in source pixels (rim + outline). */
export const BAR_TRACK_INSET = 3;
