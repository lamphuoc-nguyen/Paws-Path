// Rocks for the Learn panel and the Southeast Asian minerals (16x16).
import { Sprite } from './canvas.mjs';

// ── rocks for the Learn panel (16x16) ────────────────────────────────────────

export function rng(seed) {
  let x = seed;
  return () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
}

/** A rounded rock shape filled by `paint(x, y, r)`. */
export function rock(seed, paint) {
  const s = new Sprite(16);
  const r = rng(seed);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const dx = (x - 7.5) / 6.6;
      const dy = (y - 8.6) / 5.4;
      if (dx * dx + dy * dy <= 1 + (r() - 0.5) * 0.04) s.set(x, y, paint(x, y, r));
    }
  return s;
}
export const pick = (r, list) => list[Math.floor(r() * list.length)];

export const ROCKS = {
  granite: () => rock(1, (x, y, r) => pick(r, ['#d9b8a8', '#d9b8a8', '#c9a090', '#efe6e0', '#2f2f35', '#9c9aa0'])).finish(),
  basalt: () => rock(2, (x, y, r) => pick(r, ['#3c3f45', '#3c3f45', '#45484f', '#33363b'])).finish(),
  obsidian: () => {
    const s = rock(3, () => '#17151c');
    for (const [x, y] of [[5, 6], [6, 5], [7, 5], [5, 7]]) s.dot(x, y, '#7c7a8c');
    s.dot(10, 11, '#3d3a4a');
    return s.finish({ shade: false });
  },
  pumice: () => rock(4, (x, y, r) => (r() < 0.2 ? '#8f8b82' : '#cfcbc0')).finish(),
  sandstone: () => rock(5, (x, y) => (y % 3 === 0 ? '#c98c4e' : y % 3 === 1 ? '#dca96c' : '#e7bd85')).finish(),
  limestone: () => {
    const s = rock(6, (x, y, r) => (r() < 0.12 ? '#cfc8b0' : '#e8e2cc'));
    for (const [x, y] of [[6, 8], [7, 7], [8, 7], [9, 8], [7, 9], [8, 9]]) s.dot(x, y, '#a89c78'); // a fossil shell
    return s.finish();
  },
  shale: () => rock(7, (x, y) => (y % 2 === 0 ? '#5a5f68' : '#6b717b')).finish({ shade: false }),
  conglomerate: () => {
    const s = rock(8, () => '#b9a58a');
    for (const [x, y, c] of [[4, 7, '#7d8a96'], [8, 6, '#c97a52'], [11, 9, '#e8e4dc'], [6, 11, '#8a6d4f'], [10, 12, '#6f7d6a'], [12, 6, '#9a8a7a']]) {
      s.ell(x, y, 1.2, 1, c);
    }
    return s.finish();
  },
  marble: () => {
    const s = rock(9, () => '#f2f0ec');
    s.line(3, 7, 8, 9, '#a9adb5', true);
    s.line(8, 9, 12, 7, '#a9adb5', true);
    s.line(9, 12, 12, 11, '#c7cad0', true);
    return s.finish();
  },
  slate: () => rock(10, (x, y) => (y % 3 === 0 ? '#3c4552' : '#4b5563')).finish({ shade: false }),
  gneiss: () => rock(11, (x, y) => ((y + Math.round(Math.sin(x / 2) * 1.2)) % 4 < 2 ? '#2f2f35' : '#e3d9cc')).finish({ shade: false }),
  quartzite: () => rock(12, (x, y, r) => pick(r, ['#efe0d8', '#efe0d8', '#e6cfc4', '#faf3ee'])).finish(),
};


// minerals (16x16, like the Learn panel rocks)

export const MINERALS = {
  tin: () => rock(21, (x, y, r) => pick(r, ['#2f2a28', '#2f2a28', '#3e3633', '#8a8079', '#c9c2b8'])).finish(),
  nickel: () => rock(22, (x, y, r) => (r() < 0.3 ? '#a0522d' : pick(r, ['#4f9a6a', '#7cc48e', '#3f8a5a']))).finish(),
  ruby: () => {
    const s = rock(23, (x, y, r) => pick(r, ['#e9e4dc', '#dcd6cc', '#f2eee8'])); // white marble
    for (const [x, y] of [[6, 6], [7, 6], [6, 7], [7, 7], [8, 7], [7, 8], [10, 9], [11, 9], [10, 10], [11, 10], [5, 10], [5, 11]]) s.set(x, y, '#c21f3a', true);
    for (const [x, y] of [[6, 6], [10, 9], [5, 10]]) s.set(x, y, '#ef6a82', true);
    return s.finish();
  },
  jade: () => {
    const s = rock(24, (x, y, r) => pick(r, ['#3f9a6a', '#4fae7a', '#2f7a52']));
    for (const [x, y] of [[5, 6], [6, 5], [7, 5]]) s.set(x, y, '#c9f2da', true); // polished shine
    return s.finish();
  },
  oil: () => {
    const s = new Sprite(16); // a drop of crude oil
    s.ell(8, 10, 5, 4.5, '#1d1b1a');
    for (let y = 2; y < 7; y++) s.rect(8 - Math.floor((y - 2) / 1.6), y, 1 + 2 * Math.floor((y - 2) / 1.6), 1, '#1d1b1a');
    s.set(6, 9, '#5a5f8a', true); // rainbow sheen
    s.set(6, 10, '#7a5f9a', true);
    s.set(7, 8, '#ffffff', true);
    return s.finish();
  },
};
