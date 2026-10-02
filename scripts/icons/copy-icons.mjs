#!/usr/bin/env node
/**
 * Copies the icons the game uses from the full gvesster "Free Icon Pack" (frontend-app/icon-library,
 * git-ignored, 12 MB) into public/icons/game as <name>-64.png and <name>-256.png.
 * Outline variants are used: their dark outline reads on light panels and on the dark map.
 *
 * Usage (from the repo root): node scripts/icons/copy-icons.mjs
 * License (icon-library/License.txt): commercial use allowed; no reselling or repacking the icons.
 */
import { copyFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'frontend-app');
const SRC = join(app, 'icon-library');
const OUT = join(app, 'public', 'icons', 'game');

/** name -> [pack folder, file prefix before " 64px.png" / " 256px.png"] */
const ICONS = {
    bolt: ['Main/Lighting', 'Blue Lighting 1st Outline'],
    book: ['Item/Book', 'Blue Book 1st Outline'],
    calendar: ['Item/Calendar', 'Calendar 1st Outline'],
    chest: ['Item/Chest', 'Chest 1st Outline'],
    chestOpen: ['Item/Chest', 'Chest 2nd Outline'],
    close: ['UI/Close Button', 'Close Button 1st Outline'],
    cloud: ['Nature/Cloud', 'Cloud 1st Outline'],
    crown: ['Item/Crown', 'Crown 1st Outline'],
    fire: ['Main/Fire', 'Fire 1st Outline'],
    gear: ['Main/Settings', 'Settings 1 1st Outline'],
    gift: ['Item/Gift', 'Red Gift 1st Outline'],
    heart: ['Main/Heart', 'Heart 1st Outline'],
    heartBroken: ['Main/Broken Heart', 'Broken Heart 1st Outline'],
    lock: ['Item/Lock', 'Lock 1st Outline'],
    magnifier: ['Main/Magnifying Glass', 'Magnifying Glass 1st Outline'],
    medalBronze: ['Item/Medal', 'Bronze Medal 1st Outline'],
    medalSilver: ['Item/Medal', 'Silver Medal 1st Outline'],
    medalGold: ['Item/Medal', 'Golden Medal 1st Outline'],
    paw: ['Main/Paw', 'Paw 1st Outline'],
    /** Paw Coins (the in-game currency). */
    pawCoin: ['Main/Paw', 'Golden Paw 1st Outline'],
    pin: ['Item/Location Pin', 'Location Pin 1st Outline'],
    planet: ['Nature/Planet', 'Green Planet 1st Outline'],
    plus: ['UI/Plus', 'Plus 1st Outline'],
    scroll: ['Item/Scroll', 'Scroll 1st Outline'],
    shield: ['Item/Shield', 'Shield 1st Outline'],
    soundOff: ['Main/Sound OFF', 'Sound OFF Outline'],
    soundOn: ['Main/Sound ON', 'Sound ON Outline'],
    star: ['Main/Star', 'Golden Star 1st Outline'],
    storm: ['Nature/Thunderstorm', 'Thunderstorm 1st Outline'],
    target: ['Item/Target', 'Target 1st Outline'],
    trophy: ['Item/Trophy', 'Golden Trophy 1st Outline'],
};

/** Size folders are named "64px"/"64w" and "256px"/"256w" depending on the icon. */
function findFile(folder, prefix, px) {
    const dir = join(SRC, folder);
    const sizeDir = readdirSync(dir).find((d) => d.startsWith(String(px)));
    if (!sizeDir) throw new Error(`${folder}: no ${px} folder`);
    const name = `${prefix} ${px}px.png`;
    if (!readdirSync(join(dir, sizeDir)).includes(name)) throw new Error(`${folder}/${sizeDir}: missing "${name}"`);
    return join(dir, sizeDir, name);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
let copied = 0;
for (const [name, [folder, prefix]] of Object.entries(ICONS)) {
    for (const px of [64, 256]) {
        copyFileSync(findFile(folder, prefix, px), join(OUT, `${name}-${px}.png`));
        copied++;
    }
}
console.log(`Copied ${copied} files (${Object.keys(ICONS).length} icons) to public/icons/game`);
