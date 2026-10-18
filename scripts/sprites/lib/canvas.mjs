// Tiny canvas: colours, and a Sprite of pixels with shapes, shading and an outline.


export const OUTLINE = '#2b2f45'; // the UI's ink colour
// ── tiny canvas ──────────────────────────────────────────────────────────────

export const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const toHex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (c, t, k) => toHex(hex(c).map((v, i) => v + (hex(t)[i] - v) * k));
export const darker = (c, k = 0.28) => mix(c, '#000000', k);
export const lighter = (c, k = 0.22) => mix(c, '#ffffff', k);

export class Sprite {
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
