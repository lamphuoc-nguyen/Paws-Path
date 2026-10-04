import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';

import type { RegionKey } from '../../config/crossSectionThemes';

/** The sky art is 576x324: drawing on the same grid keeps the scenery's pixels the same size. */
export const SCENE_W = 576;
export const SCENE_H = 324;

type Ctx = CanvasRenderingContext2D;

/** Stable pseudo-random 0..1 per integer (no flicker between renders). */
function noise(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** One pixel column from y0 (inclusive) to y1 (exclusive). Whole pixels keep edges crisp. */
function column(ctx: Ctx, color: string, x: number, y0: number, y1: number) {
  const top = Math.round(y0);
  const h = Math.round(y1) - top;
  if (h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(x, top, 1, h);
}

/** A landmass whose top edge is `top(x)`, filled down to `bottom`. */
function land(ctx: Ctx, color: string, top: (x: number) => number, bottom: number, x0 = 0, x1 = SCENE_W) {
  for (let x = x0; x < x1; x++) column(ctx, color, x, top(x), bottom);
}

/** Mekong / Red River: a winding river in front of rows of rice paddies. */
function delta(ctx: Ctx) {
  // Distant tree line on the horizon.
  land(ctx, '#5b9c50', (x) => 199 - 4 * noise(Math.floor(x / 5)) - 2 * Math.sin(x / 13), 214);
  land(ctx, '#4c8a46', (x) => 205 - 3 * noise(Math.floor(x / 4) + 50), 214);
  // Paddy rows widen towards the viewer.
  const rows = [212, 216, 221, 227, 234, 242, 251, 262];
  rows.slice(0, -1).forEach((y, i) => {
    for (let x = 0; x < SCENE_W; x++) column(ctx, i % 2 ? '#7cc45c' : '#93d36f', x, y, rows[i + 1]);
    // Water shining between the young rice.
    for (let x = (i * 17) % 31; x < SCENE_W; x += 31) column(ctx, '#d3f0fb', x, y + 1, y + 2);
  });
  // The river.
  for (let x = 0; x < SCENE_W; x++) {
    const c = 222 + 4 * Math.sin(x / 47) + 2 * Math.sin(x / 19);
    const half = 3.5 + Math.sin(x / 29);
    column(ctx, '#5a9a4f', x, c - half - 1, c + half + 1);
    column(ctx, '#78c4e9', x, c - half, c + half);
    if (x % 23 < 6) column(ctx, '#bfe8f8', x, c - 0.5, c + 0.5);
  }
}

/** Central Highlands: rolling hills of red earth and coffee, an old volcano on the horizon. */
function highlands(ctx: Ctx) {
  // Hazy volcanic cone with a flat crater top.
  land(ctx, '#86ad9f', (x) => {
    const d = Math.abs(x - 420);
    return d < 14 ? 158 : 158 + (d - 14) * 0.62;
  }, 214, 330, 520);
  land(ctx, '#6fa356', (x) => 196 + 10 * Math.sin(x / 55 + 1) + 4 * Math.sin(x / 23), 240);
  // Freshly ploughed red-earth fields set into the slope (lens-shaped, with furrows).
  for (let x = 0; x < SCENE_W; x++) {
    const s = Math.sin(x / 31);
    if (s <= 0.45) continue;
    const top = 196 + 10 * Math.sin(x / 55 + 1) + 4 * Math.sin(x / 23) + 6;
    const depth = 1 + 7 * ((s - 0.45) / 0.55);
    for (let y = Math.round(top - depth / 2); y < top + depth / 2; y++) {
      column(ctx, (y - Math.round(top)) % 3 === 0 ? '#93401f' : '#b4532a', x, y, y + 1);
    }
  }
  const near = (x: number) => 214 + 8 * Math.sin(x / 70 + 3) + 3 * Math.sin(x / 17);
  land(ctx, '#558f3e', near, 252);
  // Rows of coffee bushes along the slope.
  for (let row = 0; row < 3; row++) {
    for (let x = (row * 3) % 6; x < SCENE_W; x += 6) {
      const y = near(x) + 4 + row * 7;
      column(ctx, '#2f6b2a', x, y, y + 2);
      column(ctx, '#2f6b2a', x + 1, y - 1, y + 2);
    }
  }
  // A red dirt road winding down the hill.
  for (let x = 0; x < SCENE_W; x++) {
    const y = near(x) + 18 + 6 * Math.sin(x / 40);
    column(ctx, '#b4532a', x, y, y + 2);
  }
}

/** Karst towers: steep limestone peaks rising from a river valley (Trang An, Ha Long, Ha Giang). */
function karst(ctx: Ctx) {
  const tower = (cx: number, hw: number, height: number, base: number, color: string, shade: string, rock: string) => {
    for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
      const t = Math.abs(x - cx) / hw;
      if (t > 1) continue;
      // Haystack: a tall dome with steep sides and a rounded, lumpy top.
      const lump = 1 + 0.06 * Math.sin(x * 0.3 + cx);
      const top = base - height * Math.pow(1 - t * t, 0.5) * lump - (noise(x) > 0.8 ? 1 : 0);
      column(ctx, x > cx + hw * 0.3 ? shade : color, x, top, base);
      // Bare limestone streaks down the cliff, forest on the top and ledges.
      if (noise(x * 3 + cx) > 0.86) column(ctx, rock, x, top + 6, top + 6 + height * 0.22 * noise(x + 7));
      column(ctx, '#4f8a5e', x, top, top + 2 + 3 * noise(x + cx));
    }
  };
  [[34, 26, 40], [100, 22, 50], [168, 28, 44], [296, 24, 54], [362, 30, 42], [470, 24, 56], [540, 28, 46]]
    .forEach(([cx, hw, h]) => tower(cx, hw, h, 226, '#98bdb3', '#87aea4', '#b9d3cb'));
  [[128, 30, 62], [236, 34, 70], [418, 32, 66], [510, 26, 56]]
    .forEach(([cx, hw, h]) => tower(cx, hw, h, 238, '#6aa07a', '#578c68', '#a9c4b4'));
  // The river valley at their feet.
  land(ctx, '#78c4e9', () => 236, 244);
  for (let x = 3; x < SCENE_W; x += 19) column(ctx, '#bfe8f8', x, 239, 240);
  land(ctx, '#5a9a4f', () => 243, 246);
}

/** Central coast: the sea, a sandy beach, coconut palms and a fishing boat. */
function coast(ctx: Ctx) {
  const bands: Array<[number, number, string]> = [[190, 192, '#a8dcf3'], [192, 201, '#5fb0de'], [201, 212, '#4ea4d6'], [212, 226, '#3f96cb']];
  bands.forEach(([y0, y1, c]) => land(ctx, c, () => y0, y1));
  for (let x = 0; x < SCENE_W; x++) {
    if (noise(x) > 0.86) column(ctx, '#d8f1fb', x, 196 + ((x * 7) % 26), 197 + ((x * 7) % 26));
  }
  // Basket boat.
  for (let x = 290; x < 306; x++) column(ctx, '#7a4a2a', x, 208 + Math.abs(x - 298) / 4, 213);
  column(ctx, '#5a3218', 298, 196, 208);
  for (let x = 299; x < 307; x++) column(ctx, '#f4efe3', x, 197 + (x - 299) * 0.9, 207);
  // Foam line and beach.
  land(ctx, '#ffffff', (x) => 225 + Math.sin(x / 9), 228);
  land(ctx, '#d9c182', (x) => 227 + Math.sin(x / 9), 230);
  land(ctx, '#f0d89a', () => 230, 244);
  for (let x = 0; x < SCENE_W; x += 7) if (noise(x + 9) > 0.6) column(ctx, '#e2c684', x, 233 + (x % 9), 234 + (x % 9));
  // Coconut palms.
  const palm = (bx: number, lean: number) => {
    const height = 44;
    // Ringed trunk, thicker at the base, curving with the lean.
    for (let i = 0; i < height; i++) {
      const x = Math.round(bx + lean * (i / height) ** 1.6);
      const width = i < 18 ? 3 : 2;
      for (let k = 0; k < width; k++) column(ctx, i % 5 === 0 ? '#6b4320' : k === 0 ? '#9a6a35' : '#8a5a2b', x + k, 240 - i, 241 - i);
    }
    const tx = Math.round(bx + lean) + 1;
    const ty = 240 - height;
    // Fronds fan out and droop, each with leaflets hanging below the rib.
    const fronds: Array<[number, number, number]> = [[-172, 17, 0.9], [-150, 16, 0.7], [-125, 13, 0.45], [-95, 10, 0.25], [-60, 13, 0.45], [-32, 16, 0.7], [-8, 17, 0.9]];
    fronds.forEach(([deg, len, droop]) => {
      const a = (deg * Math.PI) / 180;
      for (let j = 1; j <= len; j++) {
        const x = Math.round(tx + Math.cos(a) * j);
        const y = ty + Math.sin(a) * j + (droop * j * j) / len;
        column(ctx, '#2f7d33', x, y, y + 2);
        if (j > 3 && j % 2 === 0) column(ctx, '#4fa548', x, y + 2, y + 2 + Math.min(3, j / 4));
      }
    });
    // Coconuts.
    [[-2, 2], [1, 3], [3, 2]].forEach(([dx, dy]) => {
      column(ctx, '#6b4a1f', tx + dx, ty + dy, ty + dy + 2);
      column(ctx, '#6b4a1f', tx + dx + 1, ty + dy, ty + dy + 2);
    });
  };
  palm(64, 10);
  palm(522, -12);
}

/** Northern mountains: tall blue peaks, terraced rice fields and drifting mist. */
function mountains(ctx: Ctx) {
  const peaks: Array<[number, number]> = [[0, 175], [60, 132], [130, 168], [205, 106], [270, 160], [335, 124], [400, 166], [470, 98], [530, 150], [576, 128]];
  const ridge = (x: number) => {
    for (let i = 0; i < peaks.length - 1; i++) {
      const [x0, y0] = peaks[i];
      const [x1, y1] = peaks[i + 1];
      if (x >= x0 && x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) + 3 * noise(x);
    }
    return 170;
  };
  land(ctx, '#90a8ba', ridge, 214);
  land(ctx, '#7f97aa', (x) => ridge(x) + 18 + 6 * Math.sin(x / 21), 214);
  // Terraces follow the hill's contour.
  const hill = (x: number) => 200 + 12 * Math.sin(x / 60 + 0.5) + 4 * Math.sin(x / 19);
  for (let x = 0; x < SCENE_W; x++) {
    const top = hill(x);
    for (let y = Math.round(top); y < 252; y++) {
      const band = Math.floor((y - top) / 4);
      const edge = (y - Math.round(top)) % 4 === 0;
      column(ctx, edge ? '#5a9a45' : band % 2 ? '#79b85a' : '#8cc96b', x, y, y + 1);
    }
  }
  // Mist hanging in the valleys.
  ctx.globalAlpha = 0.35;
  land(ctx, '#ffffff', (x) => 186 + 6 * Math.sin(x / 37), 206);
  ctx.globalAlpha = 1;
}

const DRAW: Record<RegionKey, (ctx: Ctx) => void> = { delta, highlands, karst, coast, mountains };

/**
 * The region's landscape between the sky and the field, drawn on the sky art's pixel grid and
 * scaled exactly like it (same object-fit), so the two line up and share one pixel size.
 */
export default function SceneryCanvas({ region, className = '', style }: { region: RegionKey; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, SCENE_W, SCENE_H);
    DRAW[region](ctx);
  }, [region]);
  return <canvas ref={ref} width={SCENE_W} height={SCENE_H} aria-hidden="true" className={className} style={style} />;
}
