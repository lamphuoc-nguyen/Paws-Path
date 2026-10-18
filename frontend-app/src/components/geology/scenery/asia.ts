/** Landscapes for the rest of Asia (V51): deserts, the steppe, the high plateau and the great river plains. */
import { column, crown, land, line, noise, SCENE_W, type Ctx } from './pixels';
import { ridge } from './europe';

/** A camel facing left, standing on `base` (one hump, or two for a Bactrian camel). */
function camel(ctx: Ctx, x: number, base: number, color: string, humps: 1 | 2 = 1) {
  land(ctx, color, () => base - 7, base - 3, x + 2, x + 10); // body
  if (humps === 1) land(ctx, color, () => base - 9, base - 7, x + 4, x + 8);
  else {
    land(ctx, color, () => base - 9, base - 7, x + 3, x + 5);
    land(ctx, color, () => base - 9, base - 7, x + 7, x + 9);
  }
  land(ctx, color, () => base - 9, base - 5, x, x + 2); // neck
  land(ctx, color, () => base - 10, base - 8, x - 2, x + 1); // head
  [x + 3, x + 5, x + 7, x + 9].forEach((lx) => column(ctx, color, lx, base - 3, base));
}

/** A date palm: a slightly bent trunk and long, drooping fronds. */
function datePalm(ctx: Ctx, x: number, base: number, h: number) {
  for (let y = base - h; y < base; y++) {
    const lean = Math.round(((base - y) / h) * 3);
    column(ctx, (y % 3 === 0) ? '#6b4a2e' : '#7d5836', x + lean, y, y + 1);
    column(ctx, '#5c3f26', x + lean + 1, y, y + 1);
  }
  const tx = x + 3;
  const ty = base - h;
  for (let i = 0; i < 10; i++) {
    const a = Math.PI + (i / 9) * Math.PI; // from left round to right
    const len = 9 + 3 * noise(i + x);
    for (let j = 1; j <= len; j++) {
      const droop = (j * j) / 14;
      column(ctx, i % 2 ? '#4f7a36' : '#3f6a2c', Math.round(tx + Math.cos(a) * j), ty + Math.sin(a) * j * 0.6 + droop, ty + Math.sin(a) * j * 0.6 + droop + 1);
    }
  }
  land(ctx, '#a0522d', () => ty + 2, ty + 4, tx - 2, tx + 2); // bunches of dates
}

/** The desert: layers of sand dunes with shaded slip faces, an oasis with date palms and a camel caravan. */
function desert(ctx: Ctx) {
  const far = (x: number) => 192 + 9 * Math.sin(x / 53 + 1) + 4 * Math.sin(x / 17);
  land(ctx, '#ecd3a0', far, 252);
  // Each dune: sunlit sand, with a shaded strip down the slip face that falls away from the sun.
  const dunes = (top: (x: number) => number, lit: string, shade: string) => {
    for (let x = 0; x < SCENE_W; x++) {
      column(ctx, lit, x, top(x), 252);
      if (top(x + 1) > top(x)) column(ctx, shade, x, top(x), top(x) + 6 + 5 * noise(Math.floor(x / 3)));
    }
  };
  const mid = (x: number) => 208 + 12 * Math.sin(x / 71) + 5 * Math.sin(x / 23 + 2);
  dunes(mid, '#e8bd78', '#d6a462');
  // A camel caravan along a far crest.
  [120, 136, 152, 168].forEach((x, i) => camel(ctx, x, Math.round(mid(x + 5)) + 1, '#7a5432', i === 3 ? 2 : 1));
  const near = (x: number) => 230 + 9 * Math.sin(x / 97 + 3) + 3 * Math.sin(x / 31);
  dunes(near, '#e2ad66', '#cd9452');
  // Wind ripples on the near dunes.
  for (let x = 0; x < SCENE_W; x += 2) if (noise(x + 5) > 0.55) column(ctx, '#c98d4a', x, near(x) + 6 + 12 * noise(x), near(x) + 7 + 12 * noise(x));
  // The oasis: a pool of blue water with date palms around it.
  for (let x = 400; x < 486; x++) {
    const half = Math.sqrt(Math.max(0, 1 - ((x - 443) / 43) ** 2)) * 4;
    column(ctx, '#7fb04f', x, 224 - half - 2, 224 + half + 2);
    column(ctx, '#4fa3c4', x, 224 - half, 224 + half);
    if (x % 9 < 3) column(ctx, '#bfe6f3', x, 223, 224);
  }
  [[396, 224, 34], [420, 222, 42], [468, 222, 38], [494, 226, 30]].forEach(([x, b, h]) => datePalm(ctx, x, b, h));
}

/** A round white ger (yurt) with a domed roof and an orange door. */
function ger(ctx: Ctx, x0: number, base: number, w = 18) {
  land(ctx, '#f3f0e8', () => base - 7, base, x0, x0 + w);
  column(ctx, '#d8d2c4', x0 + w - 1, base - 7, base);
  for (let x = x0 - 1; x <= x0 + w; x++) {
    const d = Math.abs(x - (x0 + w / 2)) / (w / 2 + 1);
    column(ctx, '#e6e1d4', x, base - 7 - 5 * Math.sqrt(Math.max(0, 1 - d * d)), base - 7);
  }
  land(ctx, '#3a6ea5', () => base - 7, base - 6, x0, x0 + w); // blue band round the top of the wall
  land(ctx, '#e0812f', () => base - 5, base, x0 + Math.floor(w / 2) - 2, x0 + Math.floor(w / 2) + 2);
  column(ctx, '#8a8f96', x0 + Math.floor(w / 2), base - 15, base - 11); // stove pipe
}

/** The steppe: endless grass under a huge sky, blue hills far away, gers, horses and a flock of sheep. */
function steppe(ctx: Ctx) {
  land(ctx, '#9fb0bf', ridge([[0, 186], [70, 176], [150, 190], [240, 172], [330, 188], [420, 178], [500, 190], [576, 180]], 2), 214);
  land(ctx, '#a9b98a', (x) => 196 + 5 * Math.sin(x / 70 + 1) + 2 * noise(Math.floor(x / 6)), 214);
  const grass = (x: number) => 206 + 3 * Math.sin(x / 90);
  land(ctx, '#b9c66f', grass, 252);
  for (let y = 214; y < 252; y += 6) for (let x = (y * 7) % 13; x < SCENE_W; x += 13) column(ctx, '#a8b862', x, y, y + 2);
  for (let x = 1; x < SCENE_W; x += 4) if (noise(x + 40) > 0.7) column(ctx, ['#f2e05a', '#ffffff', '#c58ad8'][x % 3], x, 222 + 26 * noise(x), 223 + 26 * noise(x));
  // A camp of gers with a hitching rail.
  ger(ctx, 300, 218);
  ger(ctx, 326, 220, 16);
  for (let x = 350; x < 372; x++) column(ctx, '#6b4a2e', x, 214, 215);
  [351, 360, 370].forEach((x) => column(ctx, '#6b4a2e', x, 214, 222));
  // Horses grazing.
  [[90, 230], [114, 234], [430, 226]].forEach(([x, b]) => {
    land(ctx, '#7b4a2a', () => b - 6, b - 3, x, x + 9);
    land(ctx, '#7b4a2a', () => b - 8, b - 5, x - 3, x);
    land(ctx, '#3b2416', () => b - 8, b - 6, x - 1, x + 1); // mane
    [x + 1, x + 3, x + 6, x + 8].forEach((lx) => column(ctx, '#5e3820', lx, b - 3, b));
    column(ctx, '#3b2416', x + 9, b - 6, b - 2); // tail
  });
  // A flock of sheep.
  for (let i = 0; i < 12; i++) {
    const x = 460 + Math.round(90 * noise(i + 3));
    const y = 236 + Math.round(12 * noise(i + 9));
    land(ctx, '#f4f2ec', () => y - 3, y, x, x + 5);
    land(ctx, '#3a2a20', () => y - 3, y - 1, x - 2, x);
  }
}

/** The high plateau: snowy Himalayan peaks over cold grassland, a white stupa, prayer flags and yaks. */
function plateau(ctx: Ctx) {
  const peaks = ridge([[0, 162], [56, 132], [110, 150], [176, 112], [236, 146], [300, 118], [356, 140], [420, 108], [484, 144], [540, 124], [576, 150]], 1);
  land(ctx, '#7d8796', peaks, 214);
  for (let x = 0; x < SCENE_W; x++) {
    const top = peaks(x);
    // Snow down from the summits: bright on faces towards the sun, blue-grey on faces away from it.
    if (top < 150) column(ctx, peaks(x + 2) < top ? '#f6f9fc' : '#d3dde8', x, top, Math.min(158, top + (158 - top) * 0.45 + 4 * noise(Math.floor(x / 4) + 11)));
  }
  land(ctx, '#9a8a6e', (x) => peaks(x) + 40 + 8 * Math.sin(x / 31), 214); // bare brown foothills
  const ground = (x: number) => 206 + 6 * Math.sin(x / 80 + 2) + 2 * noise(Math.floor(x / 7));
  land(ctx, '#b3a768', ground, 252);
  for (let x = 0; x < SCENE_W; x += 3) if (noise(x + 17) > 0.5) column(ctx, '#9f9459', x, ground(x) + 8 + 30 * noise(x), ground(x) + 9 + 30 * noise(x));
  // A white stupa (chorten) with a gold spire.
  const sx = 150;
  const sb = Math.round(ground(sx) + 14);
  land(ctx, '#f4f1ea', () => sb - 5, sb, sx - 9, sx + 10);
  for (let x = sx - 6; x <= sx + 6; x++) column(ctx, x > sx + 3 ? '#dcd6c9' : '#f4f1ea', x, sb - 5 - 6 * Math.sqrt(Math.max(0, 1 - ((x - sx) / 7) ** 2)), sb - 5);
  for (let y = sb - 20; y < sb - 11; y++) column(ctx, '#e8b923', sx + ((y % 3) ? 0 : 1), y, y + 1);
  // Prayer flags strung from a pole down to the ground.
  const flags = ['#2f6fd1', '#ffffff', '#d63a3a', '#2f9e55', '#f2c21a'];
  column(ctx, '#5a4632', 200, 186, sb);
  for (let i = 0; i < 26; i++) {
    const fx = 202 + i * 4;
    const fy = 188 + i * 0.9 + 4 * Math.sin((i / 25) * Math.PI);
    land(ctx, flags[i % flags.length], () => fy, fy + 3, fx, fx + 3);
  }
  // Yaks: shaggy black bodies, white horns.
  [[360, 0], [392, 4], [430, 1], [520, 3]].forEach(([x, dy]) => {
    const b = Math.round(ground(x) + 18 + dy);
    land(ctx, '#2a2420', () => b - 8, b - 2, x, x + 12);
    land(ctx, '#2a2420', () => b - 9, b - 7, x + 2, x + 6); // the hump
    for (let fx = x; fx < x + 12; fx += 2) column(ctx, '#3a322b', fx, b - 2, b); // long fringe of hair
    land(ctx, '#2a2420', () => b - 8, b - 4, x - 3, x);
    column(ctx, '#f1ede6', x - 3, b - 10, b - 8);
    column(ctx, '#f1ede6', x - 1, b - 10, b - 8);
  });
}

/** A flat-roofed house of sun-dried brick with a dark doorway and a little window. */
function brickHouse(ctx: Ctx, x0: number, w: number, base: number, wall: string) {
  const h = 10 + Math.round(4 * noise(x0));
  land(ctx, wall, () => base - h, base, x0, x0 + w);
  land(ctx, '#00000022', () => base - h, base, x0 + w - 2, x0 + w);
  land(ctx, '#8f6a45', () => base - h - 1, base - h, x0 - 1, x0 + w + 1); // roof edge
  land(ctx, '#4a3424', () => base - 6, base, x0 + 3, x0 + 6);
  land(ctx, '#3b4a57', () => base - h + 3, base - h + 5, x0 + w - 7, x0 + w - 4);
}

/** The great river plains: a patchwork of wheat and green fields, a canal, shady trees and a brick village. */
function plains(ctx: Ctx) {
  land(ctx, '#7aa257', (x) => 198 + 3 * noise(Math.floor(x / 5)) + 2 * Math.sin(x / 17), 214);
  const fields = ['#d9b84a', '#8cbf5a', '#e2c45c', '#7fb34f', '#c9a94a', '#9acb62'];
  const rows = [206, 212, 219, 228, 239, 252];
  rows.slice(0, -1).forEach((y, r) => {
    let x = (r * 37) % 50 - 50;
    let k = r;
    while (x < SCENE_W) {
      const w = 50 + Math.floor(60 * noise(x + r * 17));
      const c = fields[k % fields.length];
      land(ctx, c, () => y, rows[r + 1], Math.max(0, x), Math.min(SCENE_W, x + w));
      if (c === '#d9b84a' || c === '#e2c45c' || c === '#c9a94a') {
        for (let fx = Math.max(0, x); fx < Math.min(SCENE_W, x + w); fx += 2) column(ctx, '#b8963a', fx, y + 1, rows[r + 1] - 1); // ripe wheat
      }
      x += w;
      k += 2;
    }
    for (let bx = 0; bx < SCENE_W; bx++) column(ctx, '#6f8f45', bx, y, y + 1); // field banks
  });
  // An irrigation canal running across the fields.
  for (let x = 0; x < SCENE_W; x++) {
    const c = 232 + 2 * Math.sin(x / 61);
    column(ctx, '#5fa8c9', x, c, c + 2);
    if (x % 17 < 4) column(ctx, '#c5e8f4', x, c, c + 1);
  }
  // Big shady trees (mango and neem) along the field edges.
  [40, 110, 250, 520].forEach((x, i) => {
    column(ctx, '#5a4030', x, 200, 214);
    crown(ctx, x, 194, 10 + 2 * (i % 2), '#4f8a3e', '#3b6e30');
  });
  // A village of sun-dried brick houses.
  [[300, 18, '#c9a173'], [320, 14, '#d6b38a'], [336, 20, '#c29468'], [358, 16, '#d1aa7c']].forEach(([x, w, c]) => brickHouse(ctx, x as number, w as number, 212, c as string));
  // A tall poplar line by the village.
  for (let x = 390; x < 440; x += 8) {
    column(ctx, '#5a4030', x, 186, 212);
    for (let y = 180; y < 208; y++) column(ctx, '#5f9a48', x - 1 + ((y % 4) ? 0 : 1), y, y + 1);
    column(ctx, '#4a7f3a', x + 1, 182, 206);
  }
  line(ctx, '#9b7a4a', 452, 210, 470, 210); // a cart track
}

export const ASIA_COUNTRYSIDE = { desert, steppe, plateau, plains };
