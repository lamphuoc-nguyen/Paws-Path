/** Europe's countryside landscapes (V49): the Alps, the Mediterranean, the lowlands, the fjords and the moors. */
import { column, crown, land, line, noise, SCENE_W, type Ctx } from './pixels';

/** A ridge through `points` ([x, y] left to right), with a little roughness. */
export function ridge(points: ReadonlyArray<readonly [number, number]>, rough = 3) {
  return (x: number) => {
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      if (x >= x0 && x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) + rough * noise(x);
    }
    return points[points.length - 1][1];
  };
}

/** A conifer (spruce or pine) standing on `base`: a stack of widening tiers, darker on its right. */
function conifer(ctx: Ctx, x: number, base: number, h: number, color = '#2f5d3a', shade = '#22472c') {
  for (let i = 0; i < h; i++) {
    const half = Math.max(0, Math.floor(i * 0.32) - (i % 4 === 0 ? 1 : 0));
    for (let dx = -half; dx <= half; dx++) column(ctx, dx > 0 ? shade : color, x + dx, base - h + i, base - h + i + 1);
  }
  column(ctx, '#5a3d25', x, base, base + 2);
}

/** A small house: walls, a pitched roof with a little overhang, a door and two windows. */
function house(ctx: Ctx, x0: number, w: number, base: number, wall: string, roof: string, trim = '#f4efe6') {
  const h = Math.round(w * 0.55);
  land(ctx, wall, () => base - h, base, x0, x0 + w);
  for (let x = x0 - 2; x < x0 + w + 2; x++) {
    const peak = base - h - Math.round(w * 0.42) + Math.abs(x - (x0 + w / 2)) * 0.8;
    column(ctx, roof, x, peak, base - h + 1);
  }
  land(ctx, trim, () => base - h + 3, base - h + 5, x0 + 2, x0 + 4);
  land(ctx, trim, () => base - h + 3, base - h + 5, x0 + w - 4, x0 + w - 2);
  land(ctx, '#4a3424', () => base - 5, base, x0 + Math.floor(w / 2) - 1, x0 + Math.floor(w / 2) + 2);
}

/** The Alps: snowy peaks, meadows dotted with flowers, dark spruces and a wooden chalet. */
function alpine(ctx: Ctx) {
  const peaks = ridge([[0, 168], [48, 126], [96, 158], [150, 114], [212, 150], [272, 110], [332, 152], [392, 120], [452, 148], [512, 112], [576, 156]]);
  land(ctx, '#8fa3b8', peaks, 214);
  for (let x = 0; x < SCENE_W; x++) {
    const top = peaks(x);
    if (top < 146) column(ctx, x % 9 < 6 ? '#f4f8fb' : '#dfe8f0', x, top, Math.min(150, top + 14 + 6 * noise(x + 3)));
  }
  land(ctx, '#7c93a8', (x) => peaks(x) + 26 + 8 * Math.sin(x / 23), 214);
  const meadow = (x: number) => 198 + 9 * Math.sin(x / 64 + 1) + 4 * Math.sin(x / 19);
  land(ctx, '#86c06a', meadow, 252);
  land(ctx, '#74b05a', (x) => meadow(x) + 16 + 5 * Math.sin(x / 31), 252);
  for (let x = 6; x < SCENE_W; x += 23) {
    if (x > 360 && x < 420) continue;
    const b = meadow(x) + 6 + 5 * noise(x);
    conifer(ctx, x + Math.round(6 * noise(x + 1)), Math.round(b), 14 + Math.round(8 * noise(x + 2)));
  }
  for (let x = 2; x < SCENE_W; x += 5) {
    if (noise(x + 30) > 0.55) column(ctx, ['#ffffff', '#f6d743', '#c084fc'][x % 3], x, meadow(x) + 20 + 10 * noise(x), meadow(x) + 21 + 10 * noise(x));
  }
  // A chalet with a wide roof and a balcony of red flowers.
  const base = Math.round(meadow(390) + 12);
  house(ctx, 378, 26, base, '#9a6332', '#5a3a22');
  land(ctx, '#d64545', () => base - 9, base - 8, 380, 402);
}

/** The Mediterranean: sea in the distance, olive groves, cypresses, vineyards and a white hill village. */
function mediterranean(ctx: Ctx) {
  land(ctx, '#a9bfae', (x) => 178 + 10 * Math.sin(x / 70) + 4 * noise(Math.floor(x / 6)), 214);
  land(ctx, '#4ea4d6', () => 198, 206, 0, 250);
  for (let x = 3; x < 250; x += 13) column(ctx, '#bfe8f8', x, 201 + (x % 4), 202 + (x % 4));
  const hill = (x: number) => (x < 250 ? 206 : 206 - 18 * Math.sin(((x - 250) / 326) * Math.PI)) + 3 * Math.sin(x / 17);
  land(ctx, '#d8bf7a', hill, 252);
  // Rows of vines on the near slope.
  for (let y = 230; y < 252; y += 5) for (let x = 0; x < 240; x += 3) column(ctx, '#6f8f3a', x, y + Math.sin(x / 40) * 2, y + 2 + Math.sin(x / 40) * 2);
  // A white village with terracotta roofs on the hilltop.
  for (let i = 0; i < 9; i++) {
    const x0 = 330 + i * 11 + Math.round(4 * noise(i));
    const base = Math.round(hill(x0 + 5) + 4);
    const h = 7 + Math.round(5 * noise(i + 9));
    land(ctx, '#f6f1e7', () => base - h, base, x0, x0 + 9);
    land(ctx, '#c4622d', () => base - h - 2, base - h, x0 - 1, x0 + 10);
    column(ctx, '#3f4a55', x0 + 3, base - h + 3, base - h + 5);
  }
  land(ctx, '#f6f1e7', () => Math.round(hill(372)) - 26, Math.round(hill(372)) - 6, 370, 375); // the bell tower
  land(ctx, '#c4622d', () => Math.round(hill(372)) - 28, Math.round(hill(372)) - 26, 369, 376);
  // Olive trees: twisted trunks under silvery crowns.
  [262, 284, 300, 470, 492, 516, 538, 560].forEach((x, i) => {
    const b = Math.round(hill(x) + 16 + 6 * noise(i));
    column(ctx, '#6b5232', x, b - 6, b);
    crown(ctx, x, b - 9, 6, '#9aab7a', '#7a8b5e');
  });
  // Tall, dark cypresses.
  [312, 318, 440, 452].forEach((x) => {
    const b = Math.round(hill(x) + 6);
    for (let i = 0; i < 26; i++) {
      const half = i < 3 ? 0 : i < 20 ? 2 : 1;
      for (let dx = -half; dx <= half; dx++) column(ctx, dx > 0 ? '#1f4a2a' : '#2b5e35', x + dx, b - 26 + i, b - 25 + i);
    }
  });
}

/** The lowlands: a patchwork of fields and hedgerows, woods, a farm and a windmill. */
function temperate(ctx: Ctx) {
  land(ctx, '#93b38a', (x) => 192 + 6 * Math.sin(x / 80) + 3 * noise(Math.floor(x / 8)), 214);
  const fields = ['#8cc25e', '#a7cf6a', '#d9c46a', '#7db556', '#c9b25c', '#94c769'];
  const rows = [204, 210, 217, 225, 235, 252];
  rows.slice(0, -1).forEach((y, r) => {
    let x = 0;
    let k = r;
    while (x < SCENE_W) {
      const w = 40 + Math.floor(70 * noise(x + r * 31));
      land(ctx, fields[k % fields.length], () => y, rows[r + 1], x, Math.min(SCENE_W, x + w));
      if (fields[k % fields.length] === '#d9c46a' || fields[k % fields.length] === '#c9b25c') {
        for (let fx = x; fx < x + w; fx += 3) column(ctx, '#b89f4a', fx, y + 1, rows[r + 1]); // furrows of ripe grain
      }
      // A hedgerow along the field's edge, with small bushes.
      column(ctx, '#3f7a3a', x, y, rows[r + 1]);
      x += w;
      k += 1;
    }
    for (let hx = 0; hx < SCENE_W; hx++) column(ctx, '#3f7a3a', hx, y, y + 1);
    for (let hx = 4; hx < SCENE_W; hx += 9) if (noise(hx + r) > 0.5) crown(ctx, hx, y - 1, 2, '#4a8a42', '#356b33');
  });
  // A broadleaf wood on the horizon.
  for (let i = 0; i < 14; i++) crown(ctx, 30 + i * 9 + 4 * noise(i), 196 + 3 * noise(i + 5), 6 + 2 * noise(i + 7), '#4f8f45', '#3a7036');
  // A farmhouse and a windmill.
  house(ctx, 300, 20, 214, '#b5532f', '#5a5f66');
  const mx = 460;
  for (let y = 176; y < 214; y++) {
    const half = 3 + (y - 176) * 0.12;
    for (let x = Math.round(mx - half); x <= mx + half; x++) column(ctx, x > mx + 1 ? '#5e4632' : '#7a5c40', x, y, y + 1);
  }
  land(ctx, '#3f3a36', () => 172, 177, mx - 4, mx + 5); // the cap
  line(ctx, '#f1ede6', mx - 18, 156, mx + 18, 192);
  line(ctx, '#f1ede6', mx + 18, 156, mx - 18, 192);
  line(ctx, '#d8d2c6', mx - 17, 156, mx + 19, 192);
}

/** The fjords: steep cliffs with snow and waterfalls, a deep blue fjord, spruces and red wooden houses. */
function nordic(ctx: Ctx) {
  const left = (x: number) => 120 + x * 0.42 + 6 * noise(Math.floor(x / 5));
  const right = (x: number) => 120 + (SCENE_W - x) * 0.42 + 6 * noise(Math.floor(x / 5) + 50);
  const far = ridge([[140, 214], [226, 146], [262, 164], [300, 140], [340, 162], [380, 150], [450, 214]]);
  land(ctx, '#8d99a6', far, 214, 140, 450); // far mountains at the fjord's end
  for (let x = 140; x < 450; x++) if (far(x) < 160) column(ctx, '#eef3f7', x, far(x), Math.min(162, far(x) + 8 + 3 * noise(x)));
  land(ctx, '#5a6b5e', left, 214, 0, 230);
  land(ctx, '#5f705f', right, 214, 346, SCENE_W);
  for (let x = 0; x < 120; x++) if (left(x) < 150) column(ctx, '#eef3f7', x, left(x), left(x) + 5 + 3 * noise(x));
  for (let x = 460; x < SCENE_W; x++) if (right(x) < 150) column(ctx, '#eef3f7', x, right(x), right(x) + 5 + 3 * noise(x));
  // A waterfall down the left cliff.
  for (let y = Math.round(left(150)); y < 214; y++) column(ctx, y % 4 ? '#e6f4fb' : '#c7e6f5', 150 + (y % 3 === 0 ? 1 : 0), y, y + 1);
  // The fjord.
  land(ctx, '#2f6f9a', () => 206, 236);
  for (let x = 2; x < SCENE_W; x += 11) column(ctx, '#6fa9cf', x, 210 + ((x * 7) % 22), 211 + ((x * 7) % 22));
  // Spruces on the lower slopes.
  for (let x = 4; x < 210; x += 12) conifer(ctx, x, Math.round(Math.max(left(x) + 20, 196)), 12 + Math.round(6 * noise(x)), '#2a5236', '#1f4029');
  for (let x = 372; x < SCENE_W; x += 12) conifer(ctx, x, Math.round(Math.max(right(x) + 20, 196)), 12 + Math.round(6 * noise(x)), '#2a5236', '#1f4029');
  // The shore with red wooden houses and a little boat.
  land(ctx, '#6f8a5a', (x) => 234 + 3 * Math.sin(x / 23), 252);
  [60, 92, 470, 506].forEach((x) => house(ctx, x, 16, 238, '#a12a22', '#2f3237'));
  for (let x = 280; x < 296; x++) column(ctx, '#c9a26a', x, 214 + Math.abs(x - 288) / 5, 217);
  column(ctx, '#f1ede6', 288, 204, 214);
}

/** The moors: rolling hills of purple heather, dry-stone walls, sheep and a stone cottage. */
function moorland(ctx: Ctx) {
  land(ctx, '#8f8aa5', (x) => 172 + 12 * Math.sin(x / 90 + 2) + 3 * noise(Math.floor(x / 6)), 214);
  const far = (x: number) => 190 + 8 * Math.sin(x / 60) + 3 * Math.sin(x / 17);
  land(ctx, '#8a6a8f', far, 252);
  for (let x = 0; x < SCENE_W; x++) if (noise(x * 3) > 0.6) column(ctx, '#a07aa3', x, far(x) + 2, far(x) + 3);
  const near = (x: number) => 216 + 7 * Math.sin(x / 50 + 1) + 3 * Math.sin(x / 13);
  land(ctx, '#7b9a55', near, 252);
  for (let x = 0; x < SCENE_W; x += 2) if (noise(x + 70) > 0.45) column(ctx, '#a36a9c', x, near(x) + 4 + 14 * noise(x), near(x) + 6 + 14 * noise(x));
  // Dry-stone walls following the hills.
  for (let x = 0; x < SCENE_W; x++) {
    column(ctx, x % 3 ? '#a8a49c' : '#8d8a84', x, far(x) + 12, far(x) + 14);
    column(ctx, x % 3 ? '#a8a49c' : '#8d8a84', x, near(x) + 18, near(x) + 20);
  }
  // A stone cottage with a slate roof.
  house(ctx, 410, 22, Math.round(far(420) + 12), '#9a968c', '#4a5059');
  // Sheep: white woolly bodies, black faces.
  [[60, 0], [96, 4], [180, 2], [250, 6], [330, 1], [500, 5], [540, 3]].forEach(([x, dy]) => {
    const y = Math.round(near(x) + 8 + dy);
    land(ctx, '#f4f2ec', () => y - 3, y, x, x + 6);
    land(ctx, '#2b2b2f', () => y - 3, y - 1, x + 6, x + 8);
    column(ctx, '#2b2b2f', x + 1, y, y + 1);
    column(ctx, '#2b2b2f', x + 4, y, y + 1);
  });
  // Low mist in the valleys.
  ctx.globalAlpha = 0.3;
  land(ctx, '#ffffff', (x) => 184 + 5 * Math.sin(x / 41), 198);
  ctx.globalAlpha = 1;
}

export const EUROPE_COUNTRYSIDE = { alpine, mediterranean, temperate, nordic, moorland };
