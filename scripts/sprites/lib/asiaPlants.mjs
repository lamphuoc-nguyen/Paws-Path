// Plants (V52) of the rest of Asia: trees on 32x32, herbs and bushes on 25x25, standing on the bottom
// rows; and its minerals on 16x16.
import { Sprite, darker } from './canvas.mjs';
import { rock, pick } from './rocks.mjs';

/** A tree: a trunk and a crown of overlapping blobs [x, y, rx, ry, colour]. */
function tree(trunk, blobs, { trunkX = 15, trunkTop = 14, width = 3 } = {}) {
  const s = new Sprite(32);
  s.rect(trunkX, trunkTop, width, 30 - trunkTop, trunk);
  for (const [x, y, rx, ry, c] of blobs) s.ell(x, y, rx, ry, c);
  return s;
}

export function bamboo() {
  const s = new Sprite(32);
  for (const [x, top, c] of [[8, 3, '#7aa83a'], [14, 0, '#8ab84a'], [20, 4, '#6a9a32'], [25, 8, '#7aa83a']]) {
    s.rect(x, top, 2, 30 - top, c);
    for (let y = top + 4; y < 30; y += 6) s.rect(x - 1, y, 4, 1, darker(c, 0.25)); // joints
    s.line(x + 2, top + 6, x + 6, top + 4, '#4f8a2a'); // narrow leaves
    s.line(x - 1, top + 10, x - 5, top + 8, '#4f8a2a');
  }
  return s.finish();
}

export function lotus() {
  const s = new Sprite(25);
  s.rect(0, 20, 25, 5, '#4ea4d6'); // pond water
  s.ell(6, 20, 5, 1.5, '#4f8a3c'); // round leaves floating flat
  s.ell(19, 21, 5, 1.5, '#5a9a44');
  s.rect(12, 10, 1, 10, '#5a8a3c'); // stem
  for (const [x, y, rx, ry] of [[12, 8, 2, 3], [9, 9, 2, 2.5], [15, 9, 2, 2.5], [12, 10, 4, 1.5]]) s.ell(x, y, rx, ry, '#f08ab0'); // pink petals
  s.dot(12, 9, '#f2d34a');
  return s.finish();
}

export function cherryBlossom() {
  const s = tree('#5a3f35', [[16, 11, 13, 7, '#f4a7c0'], [9, 12, 6, 4, '#f8c2d4'], [23, 11, 6, 4, '#f8c2d4'], [16, 6, 8, 4, '#fbd3e0']], { trunkTop: 15 });
  s.line(16, 18, 10, 14, '#5a3f35');
  s.line(17, 18, 23, 14, '#5a3f35');
  for (const [x, y] of [[6, 10], [12, 7], [20, 9], [25, 13], [14, 14]]) s.dot(x, y, '#ffffff');
  return s.finish();
}

export function ginkgo() {
  const s = tree('#6a5040', [[16, 12, 11, 8, '#e8c03a'], [10, 13, 5, 4, '#f2d04a'], [22, 12, 5, 4, '#f2d04a'], [16, 6, 7, 4, '#f6d85a']], { trunkTop: 16 });
  for (const [x, y] of [[8, 16], [13, 10], [19, 14], [24, 9], [16, 4]]) s.dot(x, y, '#c9962a'); // fan-shaped leaves catching the light
  for (const [x, y] of [[5, 27], [9, 28], [22, 27], [26, 28]]) s.dot(x, y, '#e8c03a'); // fallen yellow leaves
  return s.finish();
}

export function datePalm() {
  const s = new Sprite(32);
  for (let y = 10; y < 30; y++) s.rect(15, y, 3, 1, y % 3 ? '#7d5836' : '#6b4a2e'); // rough, scaly trunk
  for (const [x1, y1] of [[2, 14], [5, 8], [10, 4], [22, 4], [27, 8], [30, 14], [16, 2]]) { // long arching fronds
    s.line(16, 9, x1, y1, '#4f7a36');
    s.line(16, 10, x1, y1 + 1, '#3f6a2c');
  }
  for (const [x, y] of [[13, 12], [14, 13], [12, 13], [19, 12], [20, 13], [18, 13]]) s.dot(x, y, '#a0522d'); // bunches of dates
  return s.finish();
}

export function cotton() {
  const s = new Sprite(25);
  s.rect(12, 8, 1, 16, '#6b4a2b');
  s.line(12, 14, 6, 9, '#6b4a2b');
  s.line(12, 12, 18, 7, '#6b4a2b');
  for (const [x, y] of [[6, 13], [17, 12], [10, 19], [16, 17]]) s.ell(x, y, 2.5, 2, '#4f8a3c'); // leaves
  for (const [x, y] of [[6, 8], [18, 6], [12, 6], [8, 15], [17, 14]]) s.ell(x, y, 2, 2, '#ffffff'); // fluffy white bolls
  for (const [x, y] of [[6, 10], [18, 8], [12, 8]]) s.dot(x, y, '#8a5a3a');
  return s.finish();
}

export function jute() {
  const s = new Sprite(25);
  for (const x of [6, 11, 16, 20]) {
    s.rect(x, 4, 1, 21, '#8aa04a'); // tall, thin stalks
    s.ell(x - 1, 6, 2, 1, '#4f8a3c');
    s.ell(x + 1, 9, 2, 1, '#4f8a3c');
    s.dot(x, 3, '#f2d34a'); // small yellow flowers
  }
  return s.finish();
}

export function soybean() {
  const s = new Sprite(25);
  const stem = '#6a8a3a', leaf = '#5f9a3a';
  s.rect(12, 7, 1, 17, stem);
  for (const [x0, y0, x1, y1] of [[12, 12, 7, 9], [12, 10, 17, 7], [12, 15, 17, 13], [12, 17, 7, 15]]) s.line(x0, y0, x1, y1, stem);
  for (const [x, y] of [[6, 8], [18, 6], [18, 12], [6, 14], [12, 4]]) { // three-part leaves at the ends of the stalks
    s.ell(x - 2, y, 1.5, 1.2, leaf);
    s.ell(x + 2, y, 1.5, 1.2, leaf);
    s.ell(x, y - 2, 1.5, 1.2, leaf);
  }
  for (const [x, y] of [[13, 18], [9, 19], [13, 21], [9, 22]]) s.rect(x, y, 3, 1, '#c9b46a'); // fuzzy pods hanging on the stem
  return s.finish();
}

export function mulberry() {
  const s = tree('#5a4030', [[16, 12, 12, 7, '#4f8a3c'], [9, 13, 6, 4, '#5f9a44'], [23, 12, 6, 4, '#5f9a44'], [16, 7, 8, 4, '#5f9a44']], { trunkTop: 17 });
  for (const [x, y] of [[8, 14], [13, 11], [19, 14], [23, 9], [16, 16], [11, 8]]) {
    s.dot(x, y, '#3a1a2a'); // dark berries
    s.dot(x, y + 1, '#6a2a4a');
  }
  return s.finish();
}

export function turmeric() {
  const s = new Sprite(25);
  for (const [x0, x1, top] of [[12, 6, 3], [12, 18, 4], [12, 9, 1], [12, 15, 2]]) s.line(x0, 19, x1, top, '#4f8a3c'); // tall, broad leaves
  for (const [x, y] of [[7, 8], [17, 9], [10, 5], [15, 6]]) s.ell(x, y, 2, 4, '#5f9a44');
  s.ell(10, 22, 4, 1.8, '#d9822a'); // bright orange root
  s.ell(15, 23, 3, 1.5, '#e8962a');
  s.dot(9, 22, '#f2b04a');
  return s.finish();
}

export function pistachio() {
  const s = tree('#7a5a40', [[16, 13, 11, 6, '#7a9a4a'], [10, 13, 5, 4, '#8aaa5a'], [22, 12, 5, 4, '#8aaa5a'], [16, 8, 7, 4, '#8aaa5a']], { trunkTop: 17 });
  for (const [cx, cy] of [[9, 16], [16, 17], [22, 15]]) { // clusters of pinkish nuts
    for (const [dx, dy] of [[0, 0], [1, 1], [-1, 1], [0, 2]]) s.set(cx + dx, cy + dy, '#d9a0a0', true);
  }
  return s.finish();
}

export function pomegranate() {
  const s = new Sprite(25);
  s.rect(12, 14, 2, 10, '#6b4a2b');
  for (const [x, y, rx, ry] of [[12, 9, 9, 5], [7, 11, 4, 3], [18, 10, 4, 3]]) s.ell(x, y, rx, ry, '#4f8a3c');
  for (const [x, y] of [[7, 13], [17, 12], [12, 7]]) {
    s.ell(x, y, 2, 2, '#c0302a'); // round red fruit with a little crown
    s.dot(x, y - 2, '#8a1f1a');
  }
  return s.finish();
}

export function saxaul() {
  const s = new Sprite(25);
  s.line(12, 24, 10, 14, '#7a6a58'); // twisted, gnarled stems
  s.line(13, 24, 16, 15, '#7a6a58');
  s.line(11, 18, 6, 13, '#7a6a58');
  s.line(15, 18, 20, 13, '#7a6a58');
  for (const [x, y] of [[5, 11], [9, 10], [14, 9], [18, 11], [21, 12], [7, 15], [19, 15], [12, 12]]) s.line(x, y, x + 1, y - 3, '#8aa04a'); // thin green twigs instead of leaves
  return s.finish();
}

export function rhododendron() {
  const s = new Sprite(25);
  s.rect(12, 16, 2, 8, '#5a4030');
  for (const [x, y, rx, ry] of [[12, 13, 10, 5], [6, 15, 4, 3], [18, 15, 4, 3]]) s.ell(x, y, rx, ry, '#3f6a35'); // dark, glossy leaves
  for (const [x, y] of [[6, 11], [12, 9], [18, 11], [9, 15], [16, 15]]) s.ell(x, y, 2.5, 2, '#d63a4a'); // big red flower clusters
  return s.finish();
}

export function napaCabbage() {
  const s = new Sprite(25);
  s.ell(12, 15, 5, 9, '#d9e8b0'); // a long, pale head
  s.ell(9, 15, 3, 8, '#a8c870');
  s.ell(15, 15, 3, 8, '#b8d47a');
  s.line(12, 7, 12, 23, '#f1f6e0', true); // white midribs
  s.line(9, 9, 9, 22, '#e6efcf', true);
  s.ell(12, 23, 7, 1.5, '#8ab05a');
  return s.finish();
}

export function lychee() {
  const s = tree('#5a4030', [[16, 12, 12, 7, '#3f7a35'], [9, 13, 6, 4, '#4a8a3e'], [23, 12, 6, 4, '#4a8a3e'], [16, 7, 8, 4, '#4a8a3e']], { trunkTop: 17 });
  for (const [cx, cy] of [[8, 15], [15, 16], [22, 14], [18, 9]]) { // bunches of bumpy red fruit
    for (const [dx, dy] of [[0, 0], [2, 0], [1, 1], [-1, 1], [1, 2]]) s.set(cx + dx, cy + dy, '#d03a3a', true);
    s.dot(cx, cy, '#f07a6a');
  }
  return s.finish();
}

export function koreanGinseng() {
  const s = new Sprite(25);
  s.rect(12, 8, 1, 10, '#6a8a3a');
  for (const [x, y] of [[7, 7], [17, 7], [9, 4], [15, 4], [12, 6]]) s.ell(x, y, 2.5, 1.5, '#4f8a3c'); // hand-shaped leaves
  for (const [x, y] of [[11, 2], [12, 1], [13, 2], [12, 3]]) s.set(x, y, '#d0302a', true); // bright red berries
  s.ell(12, 20, 2.5, 3, '#e6d2a8'); // the forked root below
  s.line(11, 22, 8, 24, '#e6d2a8');
  s.line(13, 22, 16, 24, '#e6d2a8');
  return s.finish();
}

// ── Minerals (16x16) ─────────────────────────────────────────────────────────────

export const ASIA_MINERALS = {
  'rare-earths': () => rock(41, (x, y, r) => (r() < 0.12 ? pick(r, ['#d96aa0', '#6aa0d9', '#e8c03a']) : pick(r, ['#7a7d86', '#6a6d76', '#8a8d96']))).finish(),
  turquoise: () => {
    const s = rock(42, (x, y, r) => pick(r, ['#4fc0c0', '#5fd0c8', '#3fb0b4']));
    for (const [x, y] of [[3, 8], [4, 9], [5, 9], [6, 10], [9, 6], [10, 7], [11, 7], [12, 8]]) s.set(x, y, '#6a5040', true); // brown veins
    return s.finish();
  },
  uranium: () => rock(43, (x, y, r) => (r() < 0.3 ? pick(r, ['#c8d84a', '#e0e86a']) : pick(r, ['#2a2a30', '#3a3a40', '#222228']))).finish(),
  diamond: () => {
    const s = new Sprite(16);
    for (let y = 4; y < 14; y++) { // a cut gem: a flat top, then a point
      const half = y < 7 ? 3 + (y - 4) : Math.max(0, 6 - (y - 7) * 0.9);
      for (let x = Math.round(8 - half); x <= Math.round(7 + half); x++) s.set(x, y, (x + y) % 3 ? '#d6eef8' : '#a8d8ee');
    }
    for (const [x, y] of [[6, 5], [7, 5], [5, 6]]) s.set(x, y, '#ffffff', true); // sparkle
    return s.finish();
  },
  mica: () => rock(44, (x, y, r) => (y % 2 === 0 ? pick(r, ['#c9a86a', '#d9b87a']) : pick(r, ['#8a6a3a', '#9a7a4a']))).finish(),
  tungsten: () => {
    const s = rock(45, (x, y, r) => pick(r, ['#4a4d55', '#3a3d45', '#5a5d66']));
    for (const [x, y] of [[5, 6], [6, 6], [10, 9], [11, 9]]) s.set(x, y, '#b8c0ca', true); // metallic shine
    return s.finish();
  },
  sulfur: () => {
    const s = rock(46, (x, y, r) => pick(r, ['#f2d834', '#e8c81a', '#fae65a']));
    for (const [x, y] of [[5, 5], [6, 5], [9, 7], [10, 6]]) s.set(x, y, '#fff6b0', true); // crystal faces
    return s.finish();
  },
  pearl: () => {
    const s = new Sprite(16);
    s.ell(8, 11, 7, 3.5, '#9a8a9a'); // an open oyster shell
    s.ell(8, 11, 5.5, 2.5, '#e6dde6'); // mother-of-pearl inside
    s.ell(8, 8, 3, 3, '#f8f6f2'); // the pearl
    s.set(7, 7, '#ffffff', true);
    return s.finish();
  },
};
