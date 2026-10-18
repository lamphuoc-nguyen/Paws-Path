// European plants (V50): trees on 32x32, herbs and bushes on 25x25, standing on the bottom rows.
import { Sprite, darker } from './canvas.mjs';
import { rock, pick } from './rocks.mjs';

/** A tree: a trunk and a crown of overlapping blobs [x, y, rx, ry, colour]. */
function tree(trunk, blobs, { trunkX = 15, trunkTop = 14, width = 3 } = {}) {
  const s = new Sprite(32);
  s.rect(trunkX, trunkTop, width, 30 - trunkTop, trunk);
  for (const [x, y, rx, ry, c] of blobs) s.ell(x, y, rx, ry, c);
  return s;
}

export function olive() {
  const leaf = '#9aab7a', leaf2 = '#7a8b5e', bark = '#7a6a58';
  const s = new Sprite(32);
  s.line(15, 29, 13, 20, bark); // twisted, split trunk
  s.line(16, 29, 18, 21, bark);
  s.line(14, 22, 17, 24, darker(bark, 0.2));
  for (const [x, y, rx, ry, c] of [[16, 14, 12, 6, leaf2], [10, 13, 6, 4, leaf], [21, 12, 7, 4, leaf], [15, 9, 7, 4, leaf]]) s.ell(x, y, rx, ry, c);
  for (const [x, y] of [[9, 15], [14, 16], [20, 15], [24, 13], [12, 11], [18, 10]]) s.dot(x, y, '#3a3540'); // dark olives
  return s.finish();
}

export function grapevine() {
  const s = new Sprite(25);
  const wood = '#7a5a3a', leaf = '#5f9a3a', grape = '#6a3a7a';
  s.rect(12, 6, 2, 18, '#a08060'); // stake
  s.line(12, 22, 7, 12, wood); // vine
  s.line(13, 20, 19, 11, wood);
  for (const [x, y] of [[6, 10], [10, 8], [16, 9], [20, 10], [8, 14], [18, 14]]) s.ell(x, y, 3, 2.5, leaf);
  for (const [cx, cy] of [[8, 17], [17, 17]]) { // bunches of grapes
    for (const [dx, dy] of [[0, 0], [2, 0], [-1, 1], [1, 1], [3, 1], [0, 2], [2, 2], [1, 3]]) s.set(cx + dx, cy + dy, grape, true);
    s.dot(cx + 1, cy, '#9a6aaa');
  }
  return s.finish();
}

export function corkOak() {
  const s = tree('#3f3028', [[16, 11, 12, 7, '#3f6a35'], [9, 12, 6, 4, '#4a7a3e'], [23, 11, 6, 4, '#4a7a3e'], [16, 7, 7, 4, '#4a7a3e']]);
  s.rect(15, 19, 3, 9, '#c4622d'); // freshly stripped orange trunk
  s.dot(16, 22, '#f1ede6'); // the painted harvest year
  return s.finish();
}

export function lavender() {
  const s = new Sprite(25);
  const stem = '#7a9a6a', bloom = '#8e6ac8';
  s.ell(12, 20, 9, 4, '#8aa57a'); // grey-green leafy mound
  for (let i = 0; i < 9; i++) {
    const x = 4 + i * 2;
    const top = 6 + Math.abs(i - 4);
    s.line(12, 19, x, top + 4, stem);
    s.rect(x, top, 1, 4, bloom);
    s.dot(x, top, '#a98ae0');
  }
  return s.finish();
}

export function sunflower() {
  const s = new Sprite(25);
  s.rect(12, 9, 2, 15, '#5f8a3a');
  s.ell(8, 16, 3, 1.5, '#5f9a3a'); // leaves
  s.ell(17, 13, 3, 1.5, '#5f9a3a');
  s.ell(12, 6, 6, 5.5, '#f6c51a'); // big yellow head
  s.ell(12, 6, 3, 3, '#6b4a1f'); // seeds
  for (const [x, y] of [[11, 5], [13, 7], [12, 4]]) s.dot(x, y, '#4a3214');
  return s.finish();
}

export function tulip() {
  const s = new Sprite(25);
  for (const [x, c, h] of [[6, '#d64545', 9], [12, '#f6c51a', 6], [18, '#e06a9a', 10]]) {
    s.rect(x, h + 4, 1, 22 - h - 4, '#4f8a3a');
    s.ell(x - 2, 21, 1.5, 3, '#5f9a4a'); // long leaves
    s.ell(x, h + 1, 2.5, 3, c); // cup-shaped bloom
    s.dot(x - 1, h - 2, c);
    s.dot(x + 1, h - 2, c);
  }
  return s.finish();
}

export function potato() {
  const s = new Sprite(25);
  s.rect(0, 20, 25, 5, '#7a5a3a'); // soil
  for (const [x, y, r] of [[7, 13, 4], [13, 10, 5], [18, 13, 4]]) s.ell(x, y, r, r - 1, '#4f8a3a');
  for (const [x, y] of [[9, 7], [14, 6], [17, 9]]) { s.dot(x, y, '#f4f2ec'); s.dot(x, y + 1, '#f6c51a'); } // white flowers
  for (const [x, y] of [[6, 21], [12, 22], [18, 21]]) s.ell(x, y, 2, 1.5, '#c9a46a'); // potatoes in the soil
  return s.finish();
}

export function breadWheat() {
  const s = new Sprite(25);
  for (let i = 0; i < 7; i++) {
    const x = 3 + i * 3;
    const top = 3 + (i % 3);
    s.line(x, 24, x + 1, top + 6, '#c9a040');
    for (let y = top; y < top + 6; y++) { s.set(x, y, '#e6c25a'); s.set(x + 1, y, y % 2 ? '#d9b04a' : '#e6c25a'); } // ear of grain
    s.dot(x + 2, top - 1, '#d9b04a'); // whiskers
  }
  return s.finish();
}

export function apple() {
  const s = tree('#6b4a2b', [[16, 12, 12, 7, '#4f8f45'], [9, 13, 6, 4, '#5f9f52'], [23, 13, 6, 4, '#5f9f52'], [16, 7, 7, 4, '#5f9f52']], { trunkTop: 17 });
  for (const [x, y] of [[9, 12], [14, 15], [20, 13], [24, 11], [12, 8], [19, 8], [16, 11]]) { s.dot(x, y, '#d63a3a'); s.dot(x + 1, y, '#e85a4a'); }
  return s.finish();
}

export function hops() {
  const s = new Sprite(32);
  s.rect(15, 2, 2, 28, '#a08060'); // tall pole
  for (let y = 4; y < 29; y++) s.set(15 + Math.round(2 * Math.sin(y / 2)), y, '#4f8a3a'); // vine winding up
  for (const [x, y] of [[12, 6], [19, 9], [11, 13], [20, 16], [12, 20], [19, 23]]) {
    s.ell(x, y, 2.5, 2, '#5f9a3a'); // leaves
    s.ell(x + (x < 16 ? 1 : -1), y + 3, 1.5, 2, '#a8d06a'); // pale green hop cones
  }
  return s.finish();
}

export function oak() {
  const s = tree('#5a4030', [[16, 11, 13, 8, '#3f7a3a'], [8, 12, 6, 5, '#4f8a45'], [24, 12, 6, 5, '#4f8a45'], [16, 6, 8, 4, '#4f8a45'], [11, 8, 4, 3, '#5a9a4e'], [21, 8, 4, 3, '#5a9a4e']], { trunkX: 14, width: 4, trunkTop: 17 });
  for (const [x, y] of [[10, 16], [21, 15]]) { s.dot(x, y, '#8a6a3a'); s.dot(x, y - 1, '#5a4030'); } // acorns
  return s.finish();
}

export function spruce() {
  const s = new Sprite(32);
  s.rect(15, 26, 2, 4, '#5a3d25');
  for (let i = 0; i < 25; i++) {
    const half = Math.floor(i * 0.42) - (i % 5 === 0 ? 1 : 0);
    for (let dx = -half; dx <= half; dx++) s.set(16 + dx, 2 + i, dx > 1 ? '#23492f' : '#2f5d3a');
  }
  for (const [x, y] of [[12, 16], [20, 20], [15, 23]]) { s.dot(x, y, '#7a5a3a'); s.dot(x, y + 1, '#7a5a3a'); } // hanging cones
  return s.finish();
}

export function edelweiss() {
  const s = new Sprite(25);
  s.rect(0, 21, 25, 4, '#9c9aa0'); // rocky ledge
  for (const [x, y] of [[7, 12], [16, 9], [12, 16]]) {
    s.line(x, y + 2, x, 21, '#9aab9a');
    for (const [dx, dy] of [[0, -2], [2, 0], [0, 2], [-2, 0], [1, -1], [-1, 1], [1, 1], [-1, -1]]) s.set(x + dx, y + dy, '#f4f6f4'); // woolly white star
    s.dot(x, y, '#e6d35a');
  }
  s.ell(10, 20, 3, 1, '#b8c4b8');
  return s.finish();
}

export function heather() {
  const s = new Sprite(25);
  s.ell(12, 18, 11, 6, '#5f7a4a'); // low woody bush
  for (let x = 2; x < 23; x++) for (let y = 13; y < 22; y++) if ((x * 7 + y * 3) % 5 === 0) s.set(x, y, (x + y) % 2 ? '#b06aa6' : '#d08ac6', true);
  s.rect(10, 22, 1, 2, '#5a4030');
  s.rect(14, 22, 1, 2, '#5a4030');
  return s.finish();
}

export function lemon() {
  const s = tree('#6b5232', [[16, 12, 11, 7, '#3f7a3a'], [10, 13, 5, 4, '#4f8a45'], [22, 13, 5, 4, '#4f8a45'], [16, 7, 6, 4, '#4f8a45']], { trunkTop: 18 });
  for (const [x, y] of [[10, 14], [15, 16], [21, 13], [13, 9], [19, 9]]) { s.dot(x, y, '#f6dc3a'); s.dot(x + 1, y, '#f6dc3a'); s.dot(x, y + 1, '#e6c42a'); }
  return s.finish();
}

export function saffron() {
  const s = new Sprite(25);
  for (const [x, top] of [[6, 10], [12, 7], [18, 11]]) {
    s.line(x, top + 5, x, 23, '#4f8a3a');
    s.line(x - 2, 23, x - 3, top + 7, '#5f9a4a'); // grass-like leaves
    s.ell(x, top + 2, 2.5, 3, '#9a6ac8'); // purple crocus
    s.line(x, top + 1, x - 1, top - 2, '#d63a2a', true); // red saffron threads
    s.line(x, top + 1, x + 1, top - 2, '#d63a2a', true);
  }
  return s.finish();
}

export function chestnut() {
  const s = tree('#5a4030', [[16, 11, 13, 8, '#4a7a35'], [9, 12, 6, 4, '#5a8a40'], [23, 12, 6, 4, '#5a8a40'], [16, 6, 8, 4, '#5a8a40']], { trunkX: 14, width: 4, trunkTop: 17 });
  for (const [x, y] of [[9, 14], [15, 15], [21, 13], [18, 8]]) { // spiky green husks, one split open
    s.ell(x, y, 1.5, 1.5, '#a8c46a');
    s.dot(x - 2, y, '#a8c46a');
    s.dot(x + 2, y, '#a8c46a');
  }
  s.dot(15, 15, '#7a4a2a');
  return s.finish();
}

// ── Minerals (16x16, like the Learn panel rocks) ──────────────────────────────────

export const EUROPE_MINERALS = {
  'rock-salt': () => rock(31, (x, y, r) => pick(r, ['#f2d8d0', '#f6e6e0', '#e8c0b4', '#ffffff'])).finish(),
  marble: () => {
    const s = rock(32, (x, y, r) => pick(r, ['#eeeae4', '#f4f1ec', '#e6e1d8']));
    for (const [x, y] of [[3, 6], [4, 7], [5, 7], [6, 8], [7, 9], [8, 9], [9, 10], [10, 11], [9, 5], [10, 6], [11, 6]]) s.set(x, y, '#9a9aa4', true); // grey veins
    return s.finish();
  },
  lignite: () => rock(33, (x, y, r) => (y % 3 === 0 ? '#3a2a1e' : pick(r, ['#5a4030', '#4a3424', '#6b4a32']))).finish(),
  potash: () => rock(34, (x, y, r) => (r() < 0.25 ? '#f4efe8' : pick(r, ['#d9705a', '#c9584a', '#e88a6a']))).finish(),
  amber: () => {
    const s = rock(35, (x, y, r) => pick(r, ['#e8a02a', '#f2b33a', '#d98a1a']));
    for (const [x, y] of [[5, 6], [6, 6], [5, 7]]) s.set(x, y, '#ffe08a', true); // shine
    for (const [x, y] of [[9, 9], [10, 9], [9, 10], [8, 10], [10, 10]]) s.set(x, y, '#5a3214', true); // a tiny trapped insect
    return s.finish();
  },
  kaolin: () => rock(36, (x, y, r) => pick(r, ['#f6f4ee', '#ebe7de', '#fbfaf6'])).finish(),
  slate: () => rock(37, (x, y) => (y % 2 === 0 ? '#4a5059' : '#3c424a')).finish(),
};
