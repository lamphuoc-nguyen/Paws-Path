/** A big industrial city: the still picture, and its moving parts drawn over it each frame. */
import type { CityKey } from '../../../config/crossSectionThemes';
import { column, crown, land, noise, SCENE_W, type Ctx } from './pixels';
import { cable, CHIMNEYS, CITY_BASE, pylon, PYLON_TOP, PYLONS, STEEL, towerCrane } from './cityParts';
import { SKYLINES } from './skylines';

/**
 * A big industrial city: factories and power lines on the outskirts, and the city's own skyline
 * (its famous buildings and everyday housing) downtown, with high-voltage lines carrying power across.
 */
export function city(ctx: Ctx, key: CityKey) {
  // A hazy skyline of far-off towers.
  for (let x = 0; x < SCENE_W;) {
    const w = 8 + Math.floor(14 * noise(x + 3));
    const top = 166 + 30 * noise(x + 11);
    land(ctx, '#b3c3d2', () => top, CITY_BASE, x, x + w);
    x += w + 1 + Math.floor(3 * noise(x + 5));
  }
  if (SKYLINES[key].crane) towerCrane(ctx);
  SKYLINES[key].draw(ctx);
  // Factory chimneys, striped red and white.
  CHIMNEYS.forEach(([x, top]) => {
    for (let y = top; y < CITY_BASE; y++) {
      for (let k = 0; k < 5; k++) column(ctx, y < top + 2 ? '#4a4f57' : Math.floor((y - top) / 8) % 2 ? '#f1ede6' : k === 4 ? '#b73a3a' : '#d64545', x + k, y, y + 1);
    }
  });
  // A sawtooth-roofed factory: skylights face north for steady light.
  for (let x = 8; x < 122; x++) {
    const tooth = (x - 8) % 10;
    column(ctx, tooth === 9 ? '#a9cbe0' : '#6c737b', x, 204 - tooth * 0.7, 206);
    column(ctx, '#9aa1a8', x, 206, CITY_BASE);
    if (x % 4 === 0) column(ctx, '#3f4a55', x, 213, 215);
    if (x % 26 > 18) column(ctx, '#56606b', x, 222, CITY_BASE); // loading bays
  }
  // A warehouse with a curved, corrugated roof.
  for (let x = 128; x < 200; x++) {
    column(ctx, x % 2 ? '#b8c0c8' : '#a9b1ba', x, 194 + 0.009 * (x - 164) ** 2, CITY_BASE);
    if (x > 156 && x < 172) column(ctx, '#56606b', x, 216, CITY_BASE);
  }
  // Fuel tanks.
  ([[204, 15, 210], [221, 15, 204]] as const).forEach(([x0, w, top]) => {
    for (let x = x0; x < x0 + w; x++) {
      const cap = 2 * Math.sqrt(1 - ((x - x0 - w / 2) / (w / 2)) ** 2);
      column(ctx, x > x0 + w - 4 ? '#c3cad1' : '#dfe4e8', x, top - cap, CITY_BASE);
      column(ctx, '#aab3bc', x, top + 8, top + 9);
    }
  });
  // Street trees, then the road.
  for (let x = 20; x < SCENE_W; x += 58) {
    column(ctx, '#6b4a2b', x, 226, CITY_BASE);
    crown(ctx, x, 224, 5, '#4f8f45', '#336b34');
  }
  land(ctx, '#9aa1a8', () => CITY_BASE, CITY_BASE + 1);
  land(ctx, '#4b5058', () => CITY_BASE + 1, 246);
  for (let x = 0; x < SCENE_W; x += 12) land(ctx, '#e9dd9a', () => 240, 241, x, x + 7);
  land(ctx, '#9aa1a8', () => 246, 247);
  land(ctx, '#6fae55', () => 247, 252);
  // High-voltage lines from the power plant, crossing the whole city.
  const spans = [PYLONS[0] - 222, ...PYLONS, PYLONS[2] + 222];
  const ends = spans.map((cx) => (cx >= 0 && cx < SCENE_W ? pylon(ctx, cx, PYLON_TOP, CITY_BASE) : null));
  const at = (i: number, k: number): [number, number] => ends[i]?.[k] ?? [spans[i] + (k % 2 ? 1 : -1) * [11, 15, 10][k >> 1], PYLON_TOP + [8, 19, 30][k >> 1]];
  for (let i = 0; i < spans.length - 1; i++) for (let k = 0; k < 6; k++) cable(ctx, at(i, k), at(i + 1, k));
}

/** Moving parts of the city: smoke, traffic (jeepneys in Manila, tuk-tuks in Bangkok, red buses in London), the crane and warning lights. */
export function cityLife(ctx: Ctx, key: CityKey, t: number) {
  CHIMNEYS.forEach(([x, top], c) => {
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.18 + i / 6 + c * 0.37) % 1;
      ctx.globalAlpha = 0.95 * Math.sqrt(1 - p);
      crown(ctx, x + 2 + 90 * p, top - 3 - 30 * Math.sqrt(p), 2 + 7 * p, '#aeb4bc', '#8d95a0'); // the sea breeze blows it inland
    }
  });
  ctx.globalAlpha = 1;
  const skyline = SKYLINES[key];
  if (skyline.crane) {
    // The crane's trolley runs along the jib, lowering a load of steel.
    const trolley = Math.round(486 + 16 * Math.sin(t * 0.5));
    const drop = 122 + Math.round(8 + 8 * Math.sin(t * 0.5 + 1));
    column(ctx, STEEL, trolley, 118, drop);
    land(ctx, '#8a4a2a', () => drop, drop + 2, trolley - 4, trolley + 5);
  }
  const vehicles: Array<[number, number, number, string]> = [
    [0, 26, 3, '#e74c3c'], [40, 30, 3, '#2d6cdf'], [95, 24, 7, '#f1c40f'], [160, 28, 3, '#ffffff'], [210, 22, 14, '#2e8b57'],
    [300, 27, 3, '#9b59b6'], [350, 25, 7, '#ecf0f1'], [420, 29, 3, '#e67e22'], [480, 23, 3, '#1abc9c'], [530, 26, 7, '#c0392b'],
  ];
  vehicles.forEach(([offset, speed, len, color], i) => {
    const forward = i % 2 === 0;
    const run = (offset + t * speed) % (SCENE_W + 40);
    const x0 = Math.round(forward ? run - 20 : SCENE_W + 20 - run);
    const y = forward ? 243 : 238;
    if (key === 'london' && len === 7) {
      // A red double-decker bus.
      land(ctx, '#c0392b', () => y - 7, y, x0, x0 + 10);
      land(ctx, '#d4e3ee', () => y - 6, y - 5, x0 + 1, x0 + 9);
      land(ctx, '#d4e3ee', () => y - 3, y - 2, x0 + 1, x0 + 9);
      column(ctx, '#20242a', x0 + 2, y, y + 1);
      column(ctx, '#20242a', x0 + 8, y, y + 1);
      return;
    }
    if (key === 'manila' && len === 7) {
      // A jeepney: long chrome body, painted stripes, a flat roof.
      land(ctx, '#c9d0d6', () => y - 4, y, x0, x0 + 11);
      land(ctx, color === '#ecf0f1' ? '#2d6cdf' : color, () => y - 2, y - 1, x0, x0 + 11);
      land(ctx, '#46525e', () => y - 4, y - 3, x0 + 2, x0 + 10);
      land(ctx, '#7f8c8d', () => y - 5, y - 4, x0 + 1, x0 + 11);
      column(ctx, '#20242a', x0 + 2, y, y + 1);
      column(ctx, '#20242a', x0 + 9, y, y + 1);
      return;
    }
    if (key === 'bangkok' && len === 3 && i % 3 === 0) {
      // A tuk-tuk: a three-wheeler with a canopy.
      land(ctx, '#27ae60', () => y - 4, y - 3, x0, x0 + 5);
      land(ctx, '#f1c40f', () => y - 2, y, x0, x0 + 5);
      column(ctx, '#20242a', x0 + 1, y, y + 1);
      column(ctx, '#20242a', x0 + 4, y, y + 1);
      return;
    }
    const h = len > 7 ? 4 : 2;
    land(ctx, color, () => y - h, y, x0, x0 + len);
    if (len === 3) column(ctx, '#2b2f3a', x0 + 1, y - 4, y - 2); // a rider on a motorbike
    if (len === 7) land(ctx, '#a9cbe0', () => y - 3, y - 2, x0 + 2, x0 + 5); // car windows
    column(ctx, '#20242a', x0 + 1, y, y + 1);
    column(ctx, '#20242a', x0 + len - 2, y, y + 1);
  });
  // Red warning lights on the tallest buildings and cranes.
  if (t % 1.6 < 0.6) {
    const lights = skyline.crane ? [...skyline.lights, [507, 114] as [number, number]] : skyline.lights;
    lights.forEach(([x, y]) => column(ctx, '#ff3b30', x, y, y + 2));
  }
}
