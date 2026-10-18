/** Building blocks of the city scenes: towers, pylons, cables, domes, tube houses, a tower crane. */
import { column, land, noise, SCENE_W, type Ctx } from './pixels';

/** Where the city stands: the road runs in front, along the bottom of the scene. */
export const CITY_BASE = 234;
/** Chimneys stand right of the region badge (top left), so their smoke stays in view. */
export const CHIMNEYS: Array<[number, number]> = [[150, 146], [184, 126], [214, 138]];
export const PYLONS = [74, 296, 518];
export const PYLON_TOP = 150;
export const STEEL = '#3a4049';
export const GOLD = '#e8b923';

/** A block of concrete and glass with rows of 1-pixel windows, a few of them lit. */
export function block(ctx: Ctx, x0: number, w: number, top: number, wall: string, shade: string, glass: string, lit: string, base = CITY_BASE) {
  const side = Math.max(2, Math.round(w / 4));
  for (let x = x0; x < x0 + w; x++) column(ctx, x >= x0 + w - side ? shade : wall, x, top, base);
  for (let y = top + 3; y < base - 2; y += 3) {
    for (let x = x0 + 2; x < x0 + w - side; x += 2) column(ctx, noise(x * 7 + y * 13) > 0.8 ? lit : glass, x, y, y + 1);
  }
}

/** A steel lattice pylon; returns where its three pairs of cables hang. */
export function pylon(ctx: Ctx, cx: number, top: number, base: number): Array<[number, number]> {
  const steel = '#3a4049';
  column(ctx, steel, cx, top - 5, top);
  for (let y = top; y < base; y++) {
    const half = 1.5 + (y - top) * 0.1; // the legs spread towards the ground
    const t = ((y - top) % 9) / 9; // X-bracing in panels
    [cx - half, cx + half, cx - half + 2 * half * t, cx + half - 2 * half * t].forEach((x) => column(ctx, steel, Math.round(x), y, y + 1));
  }
  const ends: Array<[number, number]> = [];
  ([[top + 4, 11], [top + 15, 15], [top + 26, 10]] as const).forEach(([y, w]) => {
    for (let x = cx - w; x <= cx + w; x++) column(ctx, steel, x, y, y + 1);
    for (let i = 1; i < 4; i++) {
      column(ctx, steel, cx - w + i * 2, y + i, y + i + 1);
      column(ctx, steel, cx + w - i * 2, y + i, y + i + 1);
    }
    [cx - w, cx + w].forEach((x) => {
      column(ctx, '#d5e0e8', x, y + 1, y + 4); // glass insulator
      ends.push([x, y + 4]);
    });
  });
  return ends;
}

/** A sagging power cable between two points. */
export function cable(ctx: Ctx, [x0, y0]: [number, number], [x1, y1]: [number, number]) {
  for (let x = Math.max(0, Math.ceil(x0)); x <= Math.min(SCENE_W - 1, x1); x++) {
    const u = (x - x0) / (x1 - x0);
    column(ctx, '#2a2e35', x, y0 + (y1 - y0) * u + 9 * 4 * u * (1 - u), y0 + (y1 - y0) * u + 9 * 4 * u * (1 - u) + 1);
  }
}


/** A round or onion dome sitting on `base`, with a gold tip. */
export function dome(ctx: Ctx, cx: number, base: number, r: number, color: string, shade: string, onion = false) {
  for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const d = Math.abs(x - cx) / r;
    if (d > 1) continue;
    const h = onion ? r * 1.3 * Math.sqrt(1 - d * d) + (d < 0.25 ? 2 : 0) : r * Math.sqrt(1 - d * d);
    column(ctx, x > cx + r * 0.35 ? shade : color, x, base - h, base);
  }
  column(ctx, GOLD, Math.round(cx), base - (onion ? r * 1.3 + 5 : r + 3), base - (onion ? r * 1.3 + 2 : r));
}

/** A row of narrow Vietnamese tube houses (nhà ống): balconies on every floor, a shop below, a tank or tiles on top. */
export function tubeHouses(ctx: Ctx, x0: number, x1: number, roof: 'tank' | 'tile') {
  const colors = ['#f2c14e', '#e8875a', '#8fc1a9', '#f4e1c1', '#d9a3c7', '#9ec5e8', '#f6f1e7'];
  for (let x = x0; x < x1;) {
    const w = 6 + Math.floor(4 * noise(x + 21));
    const floors = 3 + Math.floor(4 * noise(x + 33));
    const top = CITY_BASE - floors * 6;
    land(ctx, colors[Math.floor(noise(x + 9) * colors.length)], () => top, CITY_BASE, x, x + w);
    column(ctx, '#00000033', x + w - 1, top, CITY_BASE);
    for (let f = 0; f < floors - 1; f++) {
      const y = top + f * 6;
      land(ctx, '#46525e', () => y + 2, y + 4, x + 2, x + w - 2);
      land(ctx, '#f4f6f8', () => y + 4, y + 5, x + 1, x + w - 1);
    }
    land(ctx, '#8a939c', () => CITY_BASE - 4, CITY_BASE, x + 1, x + w - 1); // the shop's roller shutter
    if (roof === 'tile') land(ctx, '#b5543a', () => top - 2, top, x, x + w);
    else land(ctx, '#d5dce2', () => top - 3, top, x + 1, x + 4); // stainless-steel water tank
    x += w;
  }
}

/** A tower crane over a building going up, centred on its mast at x = 507. */
export function towerCrane(ctx: Ctx) {
  for (let y = 130; y < 152; y += 3) land(ctx, '#9aa1a8', () => y, y + 1, 494, 514);
  for (let x = 494; x < 515; x += 5) column(ctx, '#9aa1a8', x, 130, CITY_BASE);
  for (let y = 116; y < 152; y++) column(ctx, '#f2b134', y % 3 ? 507 : 508, y, y + 1);
  land(ctx, '#f2b134', () => 116, 118, 466, 544);
  land(ctx, '#7a5a20', () => 116, 121, 536, 543);
}

/** Generic glass-and-concrete towers: [x, width, top]. */
export function towers(ctx: Ctx, list: ReadonlyArray<readonly [number, number, number]>, wall = '#7d8fa5', shade = '#66778d', glass = '#9fb8cf') {
  list.forEach(([x, w, top]) => block(ctx, x, w, top, wall, shade, glass, '#ffe08a'));
}
