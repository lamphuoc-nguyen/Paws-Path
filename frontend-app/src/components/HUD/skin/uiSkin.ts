/**
 * HUD skin built from Kenney's "UI Pack 2.0" (CC0, /public/ui-pack, www.kenney.nl).
 *
 * Every frame is a 9-slice sprite applied with CSS border-image: corners keep their exact
 * shape and the edges/centre stretch, so one small PNG fits any box. We use the pack's
 * `Double` (2x) PNGs at scale 0.5 so they stay sharp on high-DPI screens.
 *
 * To restyle, swap `src` for another colour/variant in the pack (Blue, Green, Grey, Red,
 * Yellow, Extra; flat | gloss | gradient | border | line, with or without "depth").
 *   - slice: px (in the source PNG) from each edge that must not stretch: [top, right, bottom, left].
 *            Kenney pieces: 4px outline + 4px rim + ~10px corner radius, + 8px bottom "depth".
 *   - scale: source px -> CSS px (0.5 for Double PNGs).
 *   - fill:  paint the centre (panels, bars) or leave it transparent (frames around an image).
 */
export type Slice = [top: number, right: number, bottom: number, left: number];

export interface UiSkinPiece {
    src: string;
    slice: Slice;
    scale: number;
    fill: boolean;
}

const PACK = "/ui-pack/PNG";

export const UI_SKIN = {
    /** HUD panel: light grey with a bottom bevel, high contrast for dark text. */
    panel: { src: `${PACK}/Grey/Double/button_square_depth_flat.png`, slice: [12, 12, 20, 12], scale: 0.5, fill: true },
    /** Avatar frame: white double border, transparent centre. */
    portrait: { src: `${PACK}/Grey/Double/button_square_border.png`, slice: [18, 18, 18, 18], scale: 0.5, fill: false },
    /** XP bar housing: white field with grey outline. */
    barTrack: { src: `${PACK}/Extra/Double/input_rectangle.png`, slice: [14, 14, 14, 14], scale: 0.5, fill: true },
    /** XP bar fill: glossy yellow, small scale so it fits inside the track. */
    barFill: { src: `${PACK}/Yellow/Double/button_rectangle_depth_gloss.png`, slice: [12, 12, 20, 12], scale: 0.25, fill: true },
    /** White content well inside panels (list rows, info boxes). */
    field: { src: `${PACK}/Extra/Double/input_rectangle.png`, slice: [14, 14, 14, 14], scale: 0.5, fill: true },
    /** Blue header strip for panels/dialogs. */
    header: { src: `${PACK}/Blue/Double/button_rectangle_depth_flat.png`, slice: [12, 12, 20, 12], scale: 0.5, fill: true },
} satisfies Record<string, UiSkinPiece>;

export type UiSkinName = keyof typeof UI_SKIN;

export type GameColor = "blue" | "green" | "grey" | "red" | "yellow";
const FOLDER: Record<GameColor, string> = { blue: "Blue", green: "Green", grey: "Grey", red: "Red", yellow: "Yellow" };

/** Bevelled ("depth") pieces: 4px outline + 4px rim + 8px bottom depth in the 2x source. */
const DEPTH_SLICE: Slice = [12, 12, 20, 12];
const FLAT_SLICE: Slice = [12, 12, 12, 12];

/** A pack button/tile as a 9-slice piece, e.g. buttonPiece("green", "rectangle", "depth_gloss"). */
export function buttonPiece(
    color: GameColor,
    shape: "rectangle" | "square" = "rectangle",
    style: "depth_gloss" | "depth_flat" | "flat" | "gloss" | "border" | "depth_border" = "depth_gloss",
    scale = 0.5
): UiSkinPiece {
    return {
        src: `${PACK}/${FOLDER[color]}/Double/button_${shape}_${style}.png`,
        slice: style.startsWith("depth") ? DEPTH_SLICE : FLAT_SLICE,
        scale,
        fill: true,
    };
}

/** Round pack button (not sliced; use as an <img> or background). */
export function roundButtonSrc(color: GameColor, style: "depth_gloss" | "depth_flat" | "flat" = "depth_gloss"): string {
    return `${PACK}/${FOLDER[color]}/Double/button_round_${style}.png`;
}

/**
 * Text colour on each pack colour, measured against the sprites (WCAG AA >= 4.5:1 on both halves
 * of the gloss). White fails on every pack colour (blue 3.0:1, red 4.2:1), so all use dark text.
 */
export const ON_COLOR: Record<GameColor, string> = {
    blue: "#0b2545",
    red: "#1a0308",
    green: "#0b3d22",
    yellow: "#4a2c00",
    grey: "#2b2f45",
};

/** Standalone (non-sliced) sprites. */
export const UI_SPRITES = {
    levelBadge: `${PACK}/Yellow/Double/button_round_depth_gloss.png`,
    star: `${PACK}/Yellow/Double/star.png`,
    starOutline: `${PACK}/Grey/Double/star_outline_depth.png`,
    /** Done/claimed/discovered — Cozy UI Pack checkbox (see gameIcons.ts). */
    checkGreen: "/icon-assets/Checkboxes/Checkbox2_checked_green.png",
    checkEmpty: "/icon-assets/Checkboxes/Checkbox2_unchecked.png",
    divider: `${PACK}/Extra/Double/divider.png`,
    playLight: `${PACK}/Extra/Double/icon_play_light.png`,
};

/** UI sounds shipped with the pack. */
export const UI_SOUNDS = {
    click: "/ui-pack/Sounds/click-a.ogg",
    tap: "/ui-pack/Sounds/tap-a.ogg",
    switch: "/ui-pack/Sounds/switch-a.ogg",
} as const;

/** Mai chibi expressions used by the interactive Province Field Guide. */
export const MAI_CHIBI = {
    amazed: "/images/AI/CHIBI_1.png",
    cheer: "/images/AI/CHIBI_2.png",
    smile: "/images/AI/CHIBI_3.png",
    starry: "/images/AI/CHIBI_4.png",
    cozy: "/images/AI/CHIBI_5.png",
} as const;

export type MaiExpression = keyof typeof MAI_CHIBI;

/** Underground soil & rock layer textures for the Strata Peek cutaway. */
export const STRATA_TEXTURES = {
    organic: "/images/geology/organic.png",
    topsoil: "/images/geology/topsoil.png",
    subsoil: "/images/geology/subsoil.png",
    bedrock: "/images/geology/bedrock.png",
} as const;

export type StrataLayerKey = keyof typeof STRATA_TEXTURES;

/** Collectible badge emblems used on biome headers and explore CTAs. */
export const BIOME_BADGES = {
    coastal: "/badges/BADGE_GEO_COAST.webp",
    mountain: "/badges/BADGE_GEO_MOUNTAINS.webp",
    delta: "/badges/BADGE_GEO_TERRAIN.webp",
    heritage: "/badges/BADGE_GEO_EXPLORER.webp",
    explorer: "/badges/BADGE_GEO_EXPLORER.webp",
} as const;
