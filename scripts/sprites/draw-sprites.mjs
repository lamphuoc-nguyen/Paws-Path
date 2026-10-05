// Draws the pixel-art sprites for the plants, animals (V44) and rocks (Learn panel) that have no art
// yet, and writes them as PNGs into frontend-app/public/images. Each sprite is drawn on a small grid
// (32x32 for animals and big trees, 25x25 for bushes, 16x16 for rocks) with simple shapes, then gets
// a dark outline and light/dark edges, and is saved 8x larger with hard pixel edges. The
// cross-section redraws plants and animals on a 32/50/64-cell grid, so a 32-cell sprite maps to it
// exactly.
//
//   node scripts/sprites/draw-sprites.mjs [preview.png]
//
// No dependencies: PNG encoding uses node:zlib.

import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PUBLIC = join(ROOT, 'frontend-app', 'public', 'images');
const SCALE = 8;
const OUTLINE = '#2b2f45'; // the UI's ink colour

// ── tiny canvas ──────────────────────────────────────────────────────────────

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (c, t, k) => toHex(hex(c).map((v, i) => v + (hex(t)[i] - v) * k));
const darker = (c, k = 0.28) => mix(c, '#000000', k);
const lighter = (c, k = 0.22) => mix(c, '#ffffff', k);

class Sprite {
  constructor(w, h = w) {
    this.w = w;
    this.h = h;
    this.px = Array.from({ length: h }, () => Array(w).fill(null));
    this.flat = new Set(); // pixels the edge shading must leave alone (eyes, stripes, details)
  }
  set(x, y, c, flat = false) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.px[y][x] = c;
    if (flat) this.flat.add(`${x},${y}`);
    else this.flat.delete(`${x},${y}`);
  }
  get(x, y) {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.px[y][x];
  }
  rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c);
  }
  ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / (rx + 0.35);
        const dy = (y - cy) / (ry + 0.35);
        if (dx * dx + dy * dy <= 1) this.set(x, y, c);
      }
  }
  line(x0, y0, x1, y1, c, flat = false) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c, flat);
  }
  dot(x, y, c) {
    this.set(x, y, c, true);
  }
  /** Light top edges and dark bottom edges on each colour area, then a dark outline. */
  finish({ shade = true, outline = OUTLINE } = {}) {
    const src = this.px.map((r) => r.slice());
    if (shade) {
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++) {
          const c = src[y][x];
          if (!c || this.flat.has(`${x},${y}`)) continue;
          const below = y + 1 < this.h ? src[y + 1][x] : null;
          const above = y > 0 ? src[y - 1][x] : null;
          if (below !== c && !(below && this.flat.has(`${x},${y + 1}`))) this.px[y][x] = darker(c, 0.22);
          else if (above !== c && !(above && this.flat.has(`${x},${y - 1}`))) this.px[y][x] = lighter(c, 0.25);
        }
    }
    if (outline) {
      const solid = this.px.map((r) => r.map((c) => c !== null));
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++) {
          if (solid[y][x]) continue;
          const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => solid[y + dy]?.[x + dx]);
          if (n) this.px[y][x] = outline;
        }
    }
    return this;
  }
}

// ── PNG ──────────────────────────────────────────────────────────────────────

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};

/** RGBA rows (arrays of [r,g,b,a]) → PNG bytes. */
function encodePng(rows) {
  const h = rows.length;
  const w = rows[0].length;
  const raw = Buffer.alloc(h * (w * 4 + 1));
  rows.forEach((row, y) => {
    raw[y * (w * 4 + 1)] = 0;
    row.forEach((p, x) => p.forEach((v, i) => (raw[y * (w * 4 + 1) + 1 + x * 4 + i] = v)));
  });
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const rgba = (c) => (c ? [...hex(c), 255] : [0, 0, 0, 0]);
function scaled(s, k) {
  const rows = [];
  for (let y = 0; y < s.h * k; y++) {
    const row = [];
    for (let x = 0; x < s.w * k; x++) row.push(rgba(s.px[Math.floor(y / k)][Math.floor(x / k)]));
    rows.push(row);
  }
  return rows;
}

// ── animals (32x32, standing on row 29: the cross-section's shadow sits ~6% from the bottom) ─────

function elephant() {
  const s = new Sprite(32);
  const g = '#8d93a3', far = '#6f7484', ear = '#7a7f8f', pink = '#c99aa4';
  s.rect(15, 21, 3, 7, far); // far legs
  s.rect(25, 21, 3, 7, far);
  s.line(28, 13, 29, 19, far);
  s.rect(28, 19, 2, 2, '#4b4f5c');
  s.ell(19, 16, 9, 6.5, g); // body
  s.rect(11, 20, 4, 9, g); // near legs
  s.rect(21, 20, 4, 9, g);
  s.ell(9, 12, 6, 6, g); // head
  s.rect(3, 14, 4, 6, g); // trunk
  s.rect(3, 20, 3, 4, g);
  s.rect(2, 24, 3, 2, g);
  s.dot(1, 23, g);
  s.ell(12.5, 12, 3, 5, ear); // ear
  s.ell(12.5, 12, 1.5, 3, pink);
  s.line(7, 18, 5, 21, '#f4efe2', true); // tusk
  s.line(8, 18, 6, 21, '#f4efe2', true);
  s.dot(7, 10, '#1b1b24');
  for (const x of [11, 13, 21, 23]) s.dot(x, 28, '#d9d4c7'); // toenails
  return s.finish();
}

function shrimp() {
  const s = new Sprite(32);
  const body = '#6d7d8c', stripe = '#f0d36a', leg = '#d9774f', fan = '#8a5a44';
  // Side view: head on the left, back arched over the top, tail curling down and under.
  const segs = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI * (1.0 + i * 0.14);
    segs.push([a, 16 + Math.cos(a) * 6.5, 18 + Math.sin(a) * 6.5, 3.8 - i * 0.24]);
  }
  const [, hx, hy] = segs[0];
  // antennae and legs first, so the body covers their roots
  s.line(hx - 2, hy - 1, 1, 9, leg, true);
  s.line(hx - 2, hy, 1, 15, leg, true);
  for (let i = 0; i < 7; i++) {
    const [a, x, y] = segs[i];
    s.line(x - Math.cos(a) * 2, y - Math.sin(a) * 2, x - Math.cos(a) * 5, y - Math.sin(a) * 5 + 1, leg, true);
  }
  segs.forEach(([, x, y, r]) => s.ell(x, y, r, r, body));
  // a stripe across each tail segment, from the back towards the belly
  segs.slice(2, 9).forEach(([a, x, y, r]) => {
    s.line(x + Math.cos(a) * r, y + Math.sin(a) * r, x - Math.cos(a) * (r - 1), y - Math.sin(a) * (r - 1), stripe, true);
  });
  const [a9, x9, y9] = segs[9];
  s.ell(x9 - Math.cos(a9) * 1 - 2, y9 + 1, 2.4, 1.6, fan); // tail fan
  s.dot(hx - 1, hy - 1, '#111111');
  return s.finish();
}

function crab() {
  const s = new Sprite(32);
  const shell = '#5f6b3a', claw = '#7d6a3a', tip = '#3a2d22', leg = '#6d6a3a';
  for (const [x0, y0, x1, y1] of [[9, 21, 3, 24], [9, 22, 4, 27], [10, 23, 6, 28]]) {
    s.line(x0, y0, x1, y1, leg);
    s.line(31 - x0, y0, 31 - x1, y1, leg);
  }
  s.ell(16, 20, 9, 5.5, shell); // shell
  // arms, then big claws: an oval with a V-shaped gap between the two fingers
  s.line(9, 18, 6, 14, claw);
  s.line(22, 18, 25, 14, claw);
  for (const cx of [5, 26]) {
    s.ell(cx, 10, 3.6, 3.6, claw);
    s.set(cx, 7, null);
    s.set(cx, 8, null);
    s.set(cx, 6, null);
    s.set(cx - 1, 6, null);
    s.set(cx + 1, 6, null);
    s.dot(cx - 2, 7, tip);
    s.dot(cx + 2, 7, tip);
  }
  // eyes on stalks
  s.line(13, 15, 13, 13, shell);
  s.line(18, 15, 18, 13, shell);
  s.dot(13, 12, '#111111');
  s.dot(18, 12, '#111111');
  for (const [x, y] of [[12, 19], [19, 19], [15, 18], [16, 18]]) s.dot(x, y, lighter(shell, 0.3));
  return s.finish();
}

function horse() {
  const s = new Sprite(32);
  const coat = '#9a6a3f', far = '#7d5532', mane = '#3b2a1e', hoof = '#2e2a26';
  s.rect(13, 20, 2, 8, far); // far legs
  s.rect(24, 20, 2, 8, far);
  s.line(26, 13, 28, 22, mane); // tail
  s.line(27, 13, 29, 21, mane);
  s.ell(19, 16, 8, 5, coat); // body
  s.rect(10, 19, 2, 9, coat); // near legs
  s.rect(21, 19, 2, 9, coat);
  // neck and head (facing left)
  for (let i = 0; i < 7; i++) s.rect(9 + i * 0.3, 8 + i, 4, 2, coat);
  s.ell(7, 8, 3.5, 2.5, coat);
  s.rect(2, 8, 4, 3, coat);
  s.line(9, 4, 9, 5, coat); // ear
  s.dot(1, 10, '#5a3d24');
  s.dot(6, 7, '#111111');
  // mane down the neck
  for (let i = 0; i < 8; i++) s.dot(11 + i * 0.4, 5 + i, mane);
  // pack saddle: a blanket and two bags
  s.rect(15, 10, 9, 3, '#c0392b');
  s.rect(15, 12, 9, 1, '#f1c40f');
  s.rect(16, 13, 3, 4, '#8e6e3a');
  s.rect(20, 13, 3, 4, '#8e6e3a');
  for (const x of [10, 13, 21, 24]) s.rect(x, 28, 2, 1, hoof);
  return s.finish();
}

function deer() {
  const s = new Sprite(32);
  const coat = '#b5713e', far = '#93592f', spot = '#f6ead4', antler = '#d8c39a';
  s.rect(14, 19, 1, 9, far);
  s.rect(24, 19, 1, 9, far);
  s.ell(19, 16, 7, 4.5, coat); // body
  s.ell(25.5, 14, 1.5, 1.5, spot); // white rump
  s.rect(12, 18, 2, 10, coat); // near legs
  s.rect(22, 18, 2, 10, coat);
  for (let i = 0; i < 6; i++) s.rect(10 + i * 0.4, 8 + i, 3, 2, coat); // neck
  s.ell(8, 8, 2.8, 2.2, coat); // head
  s.rect(4, 8, 3, 2, coat);
  s.dot(4, 8, '#3b2a1e');
  s.dot(8, 7, '#111111');
  s.dot(10, 6, coat); // ear
  s.dot(11, 5, coat);
  // antlers
  s.line(8, 6, 7, 1, antler, true);
  s.line(7, 3, 5, 2, antler, true);
  s.line(9, 6, 11, 1, antler, true);
  s.line(10, 3, 12, 3, antler, true);
  // white spots along the back
  for (const [x, y] of [[15, 13], [18, 13], [21, 13], [16, 15], [19, 15], [22, 15], [24, 16], [17, 17], [20, 17]]) s.dot(x, y, spot);
  for (const x of [12, 14, 22, 24]) s.dot(x, 28, '#2e2a26');
  return s.finish();
}

function oyster() {
  const s = new Sprite(32);
  const shell = '#8c8478', ridge = '#6f675d', inside = '#e9e3d6', flesh = '#c9c2b4', rock = '#6b7280';
  s.ell(16, 26, 13, 2.5, rock); // rock it grows on
  s.ell(17, 13, 10, 7, shell); // top shell, open behind
  for (const [x0, x1, y] of [[10, 24, 11], [9, 25, 14], [11, 23, 8]]) s.line(x0, y, x1, y, ridge, true);
  s.ell(16, 21, 12, 4.5, shell); // bottom shell
  s.ell(16, 20, 9.5, 3, inside);
  s.ell(15, 20.5, 6.5, 2, flesh);
  s.ell(18, 20, 1.5, 1.2, '#fdfcf7'); // a little pearl
  s.dot(18, 19, '#ffffff');
  for (const x of [7, 11, 21, 25]) s.dot(x, 23, ridge);
  return s.finish();
}

/** A sitting langur facing us (Sơn Trà doucs, Cát Bà and Hatinh langurs share the pose). */
function primate({ fur, head = fur, face, arms = fur, hands = '#1d1d1f', thighs = fur, shins = fur, tail = fur, cheeks = null, ruff = null }) {
  const s = new Sprite(32);
  // long tail curling along the ground on the right
  s.line(20, 23, 24, 27, tail);
  s.line(21, 23, 25, 27, tail);
  s.line(25, 28, 29, 28, tail);
  s.line(29, 27, 29, 26, tail);
  s.ell(16, 19.5, 5, 6, fur); // body, pear-shaped
  s.ell(16, 15, 3.6, 2.5, fur);
  // knees up on both sides, lower legs and feet below them
  s.ell(11.5, 22.5, 2.4, 2.8, thighs);
  s.ell(20.5, 22.5, 2.4, 2.8, thighs);
  s.rect(10, 25, 3, 3, shins);
  s.rect(19, 25, 3, 3, shins);
  s.rect(9, 28, 4, 1, hands);
  s.rect(19, 28, 4, 1, hands);
  // thin arms from the shoulders to the knees
  s.line(12, 14, 10, 18, fur);
  s.line(13, 14, 11, 18, fur);
  s.line(20, 14, 22, 18, fur);
  s.line(19, 14, 21, 18, fur);
  s.line(10, 18, 10, 21, arms);
  s.line(11, 18, 11, 21, arms);
  s.line(22, 18, 22, 21, arms);
  s.line(21, 18, 21, 21, arms);
  s.rect(10, 21, 2, 2, hands);
  s.rect(21, 21, 2, 2, hands);
  // head: round crown with a small flat face, resting on the shoulders
  s.ell(16, 8.5, 4.4, 4, head);
  s.ell(16, 9.6, 2.6, 2.3, face);
  s.dot(15, 9, '#111111');
  s.dot(17, 9, '#111111');
  s.dot(16, 11, darker(face, 0.35));
  if (ruff) for (const [x, y] of [[12, 9], [12, 10], [13, 11], [20, 9], [20, 10], [19, 11]]) s.dot(x, y, ruff);
  if (cheeks) {
    s.line(14, 11, 12, 8, cheeks, true);
    s.line(18, 11, 20, 8, cheeks, true);
  }
  return s.finish();
}

const douc = () => primate({ fur: '#8f939c', face: '#f0a43a', arms: '#f1f1ee', thighs: '#2b2b2f', shins: '#9b2d2a', tail: '#ecebe6', ruff: '#f4f2ec' });
const catBaLangur = () => primate({ fur: '#3a2c25', head: '#f0dc9c', face: '#2a2422' });
const hatinhLangur = () => primate({ fur: '#2a2a2e', face: '#1b1b1e', cheeks: '#f4f4f4' });

// ── plants (star anise is a tree: 32x32; bushes: 25x25; ~8% transparent ground below) ─────

function starAnise() {
  const s = new Sprite(32);
  const leaf = '#3f7d3a', leaf2 = '#2f6a34', trunk = '#7a5230', fruit = '#9b4a24';
  s.rect(15, 18, 3, 11, trunk);
  s.line(16, 21, 11, 17, trunk);
  s.line(17, 20, 22, 16, trunk);
  for (const [x, y, rx, ry, c] of [[16, 10, 10, 7, leaf2], [9, 13, 6, 5, leaf], [23, 13, 6, 5, leaf], [16, 6, 7, 5, leaf], [12, 9, 4, 3, leaf], [20, 9, 4, 3, leaf]]) s.ell(x, y, rx, ry, c);
  // star-shaped fruits
  const star = (x, y) => {
    s.dot(x, y, darker(fruit, 0.2));
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.dot(x + dx, y + dy, fruit);
  };
  for (const [x, y] of [[8, 14], [14, 11], [21, 8], [24, 14], [17, 15], [11, 7]]) star(x, y);
  return s.finish();
}

function cardamom() {
  const s = new Sprite(25);
  const stem = '#4b8a3c', leaf = '#5fa04a', fruit = '#c0392b';
  for (const [x0, x1, y1] of [[12, 5, 2], [12, 12, 0], [12, 19, 2], [11, 8, 4], [13, 16, 4]]) {
    s.line(x0, 21, x1, y1, stem);
  }
  // long leaves off the stems
  for (const [x, y, dx] of [[7, 6, -1], [17, 6, 1], [9, 11, -1], [15, 11, 1], [10, 15, -1], [14, 15, 1]]) {
    s.line(x, y, x + dx * 4, y + 2, leaf);
    s.line(x, y + 1, x + dx * 4, y + 3, leaf);
  }
  // red fruit clusters at the base, on the ground
  for (const [x, y] of [[8, 21], [10, 22], [9, 20], [15, 21], [17, 22], [16, 20]]) s.ell(x, y, 1, 1, fruit);
  return s.finish();
}

function goldenCamellia() {
  const s = new Sprite(25);
  const leaf = '#2f6b3a', leaf2 = '#3d7f45', flower = '#f7cf2e', heart = '#e08a1e';
  s.rect(11, 18, 2, 5, '#6b4a2b');
  for (const [x, y, rx, ry, c] of [[12, 12, 9, 7, leaf], [7, 14, 5, 4, leaf2], [17, 14, 5, 4, leaf2], [12, 8, 6, 4, leaf2]]) s.ell(x, y, rx, ry, c);
  const bloom = (x, y) => {
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1], [-1, -1], [1, -1]]) s.dot(x + dx, y + dy, flower);
    s.dot(x, y, heart);
  };
  for (const [x, y] of [[7, 11], [15, 7], [18, 14], [10, 16], [13, 11]]) bloom(x, y);
  return s.finish();
}

// ── rocks for the Learn panel (16x16) ────────────────────────────────────────

function rng(seed) {
  let x = seed;
  return () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
}

/** A rounded rock shape filled by `paint(x, y, r)`. */
function rock(seed, paint) {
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
const pick = (r, list) => list[Math.floor(r() * list.length)];

const ROCKS = {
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

// ── write ────────────────────────────────────────────────────────────────────

const SPRITES = {
  'animals/elephant': elephant,
  'animals/shrimp': shrimp,
  'animals/crab': crab,
  'animals/horse': horse,
  'animals/deer': deer,
  'animals/oyster': oyster,
  'animals/douc': douc,
  'animals/cat-ba-langur': catBaLangur,
  'animals/hatinh-langur': hatinhLangur,
  'crops/star-anise': starAnise,
  'crops/cardamom': cardamom,
  'crops/golden-camellia': goldenCamellia,
  ...Object.fromEntries(Object.entries(ROCKS).map(([k, f]) => [`rocks/${k}`, f])),
};

const drawn = Object.entries(SPRITES).map(([name, draw]) => [name, draw()]);
for (const [name, s] of drawn) {
  const file = join(PUBLIC, `${name}.png`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, encodePng(scaled(s, SCALE)));
}
console.log(`wrote ${drawn.length} sprites to ${PUBLIC}`);

// Optional contact sheet, to look at them all at once.
const preview = process.argv[2];
if (preview) {
  const cell = 34 * 4;
  const cols = 6;
  const rows = Math.ceil(drawn.length / cols);
  const sheet = Array.from({ length: rows * cell }, (_, y) =>
    Array.from({ length: cols * cell }, (_, x) => (((x >> 3) + (y >> 3)) % 2 ? [205, 225, 245, 255] : [225, 238, 250, 255])));
  drawn.forEach(([, s], i) => {
    const k = Math.floor((cell - 8) / Math.max(s.w, s.h));
    const ox = (i % cols) * cell + 4;
    const oy = Math.floor(i / cols) * cell + 4;
    scaled(s, k).forEach((row, y) => row.forEach((p, x) => p[3] && (sheet[oy + y][ox + x] = p)));
  });
  writeFileSync(preview, encodePng(sheet));
  console.log(`preview: ${preview}`);
}
