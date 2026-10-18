/**
 * Game icons. Checkboxes and arrows come from "Cozy UI Pack" (DEMO) by dobo_ui — https://dobo-ui.itch.io/ —
 * in /public/icon-assets.
 * The demo ships without an explicit license file: confirm the terms on itch.io before commercial release.
 *
 * Semantic names → files, so components never hard-code asset paths. Outline variants are used
 * because their dark outline reads on both the light pack panels and the dark map.
 */
const BASE = "/icon-assets";

/**
 * Glossy icons from gvesster's "Free Icon Pack" (commercial use allowed; see icon-library/License.txt),
 * copied to /public/icons/game by scripts/icons/copy-icons.mjs. The 256px file serves the "128" slot.
 */
const pack = (name: string) => ({ 64: `/icons/game/${name}-64.png`, 128: `/icons/game/${name}-256.png` });

const ICONS = {
    /** Green "+" — add / create. */
    plus: pack("plus"),
    /** Red round "×" — close / dismiss / wrong. */
    close: pack("close"),
    /** Red heart — correct answer / favourite. */
    heart: pack("heart"),
    /** Broken heart — wrong answer / lost. */
    heartBroken: pack("heartBroken"),
    /** Blue lightning bolt — XP / energy. */
    xp: pack("bolt"),
    /** Passport / places visited. */
    pin: pack("pin"),
    /** Titles. */
    crown: pack("crown"),
    /** Advancement book. */
    scroll: pack("scroll"),
    /** Discovery book / searching. */
    magnifier: pack("magnifier"),
    book: pack("book"),
    /** Mastery tiers 1-3. */
    medalBronze: pack("medalBronze"),
    medalSilver: pack("medalSilver"),
    medalGold: pack("medalGold"),
    trophy: pack("trophy"),
    star: pack("star"),
    /** Daily rewards. */
    calendar: pack("calendar"),
    chest: pack("chest"),
    chestOpen: pack("chestOpen"),
    gift: pack("gift"),
    /** Streak flame and the shields that protect it. */
    fire: pack("fire"),
    shield: pack("shield"),
    lock: pack("lock"),
    /** World / explorer. */
    planet: pack("planet"),
    target: pack("target"),
    paw: pack("paw"),
    /** Paw Coins (in-game currency). */
    pawCoin: pack("pawCoin"),
    /** Weather. */
    cloud: pack("cloud"),
    storm: pack("storm"),
    /** Settings. */
    gear: pack("gear"),
    soundOn: pack("soundOn"),
    soundOff: pack("soundOff"),
    /** Checkbox states. The pack's cream tick and cross are recoloured green and red (the _green / _red files). */
    checked: { 64: `${BASE}/Checkboxes/Checkbox2_checked_green.png`, 128: `${BASE}/Checkboxes/Checkbox2_checked_green.png` },
    crossed: { 64: `${BASE}/Checkboxes/Checkbox2_crossed_red.png`, 128: `${BASE}/Checkboxes/Checkbox2_crossed_red.png` },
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
