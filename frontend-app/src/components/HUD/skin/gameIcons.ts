/**
 * Game icons from "Cozy UI Pack" (DEMO) by dobo_ui — https://dobo-ui.itch.io/ — in /public/icon-assets.
 * The demo ships without an explicit license file: confirm the terms on itch.io before commercial release.
 *
 * Semantic names → files, so components never hard-code asset paths. Outline variants are used
 * because their dark outline reads on both the light pack panels and the dark map.
 */
const BASE = "/icon-assets";
const outline = (n: number, px: 64 | 128) => encodeURI(`${BASE}/Icons/Icons Outline/${px}px/IconsOutline${n}_${px}px.png`);

const ICONS = {
    /** Green "+" tile — add / create. */
    plus: { 64: outline(19, 64), 128: outline(19, 128) },
    /** Red round "×" — close / dismiss / wrong. */
    close: { 64: outline(25, 64), 128: outline(25, 128) },
    /** Red heart — correct answer / favourite. */
    heart: { 64: outline(37, 64), 128: outline(37, 128) },
    /** Broken black heart — wrong answer / lost. */
    heartBroken: { 64: outline(38, 64), 128: outline(38, 128) },
    /** Blue lightning bolt — XP / energy. */
    xp: { 64: outline(5, 64), 128: outline(5, 128) },
    /** Checkbox states. */
    checked: { 64: `${BASE}/Checkboxes/Checkbox2_checked.png`, 128: `${BASE}/Checkboxes/Checkbox2_checked.png` },
    crossed: { 64: `${BASE}/Checkboxes/Checkbox2_checked2.png`, 128: `${BASE}/Checkboxes/Checkbox2_checked2.png` },
    unchecked: { 64: `${BASE}/Checkboxes/Checkbox2_unchecked.png`, 128: `${BASE}/Checkboxes/Checkbox2_unchecked.png` },
    /** Cream arrows with brown outline. */
    arrowLeft: { 64: `${BASE}/Arrows/BrownOutline/ArrowBrownOuline22.png`, 128: `${BASE}/Arrows/BrownOutline/ArrowBrownOuline22.png` },
    arrowRight: { 64: `${BASE}/Arrows/BrownOutline/ArrowBrownOuline23.png`, 128: `${BASE}/Arrows/BrownOutline/ArrowBrownOuline23.png` },
    arrowUp: { 64: `${BASE}/Arrows/BrownOutline/ArrowBrownOuline20.png`, 128: `${BASE}/Arrows/BrownOutline/ArrowBrownOuline20.png` },
    arrowDown: { 64: `${BASE}/Arrows/BrownOutline/ArrowBrownOuline21.png`, 128: `${BASE}/Arrows/BrownOutline/ArrowBrownOuline21.png` },
} as const;

export type GameIconName = keyof typeof ICONS;

/** Picks the 64px file for small renders and 128px for larger (and high-DPI) ones. */
export function gameIconSrc(name: GameIconName, displayPx = 32): string {
    return ICONS[name][displayPx * (typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1) > 64 ? 128 : 64];
}

// The map crosshair cursor (Cursors/…/Cursor2_32px.png) is applied in index.css (.game-map).
