/** The countryside landscapes, one per natural region. */
import type { RegionKey } from '../../../config/crossSectionThemes';
import { column, crown, land, noise, SCENE_W, type Ctx } from './pixels';
import { EUROPE_COUNTRYSIDE } from './europe';
import { ASIA_COUNTRYSIDE } from './asia';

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


/** Borneo and Sumatra: misty hills under a layered rainforest, with giant trees poking out on top. */
function rainforest(ctx: Ctx) {
  land(ctx, '#7fa597', (x) => 170 + 14 * Math.sin(x / 61 + 2) + 6 * Math.sin(x / 23), 214);
  ctx.globalAlpha = 0.4;
  land(ctx, '#ffffff', (x) => 182 + 5 * Math.sin(x / 41), 196);
  ctx.globalAlpha = 1;
  // Emergent giants: tall pale trunks with flat, wide crowns above the canopy.
  [[70, 150, 20], [230, 142, 24], [395, 155, 18], [520, 146, 22]].forEach(([x, top, r]) => {
    column(ctx, '#d9d2c0', x, top, 214);
    column(ctx, '#bdb4a0', x + 1, top, 214);
    crown(ctx, x, top, r, '#4f8f45', '#336b34');
  });
  // The main canopy: overlapping crowns in three greens.
  for (let i = 0; i < 40; i++) {
    const x = (i + 0.5) * (SCENE_W / 40) + 8 * (noise(i + 80) - 0.5);
    const y = 200 + 8 * noise(i);
    const r = 12 + 8 * noise(i + 40);
    const tone = i % 3;
    crown(ctx, x, y, r, ['#3f7d3a', '#4f9a45', '#2f6a34'][tone], ['#2b5a2a', '#36723a', '#1f4f26'][tone]);
  }
  // Hanging vines and the dark understorey.
  for (let x = 9; x < SCENE_W; x += 37) column(ctx, '#2f6a34', x, 205, 222 + 8 * noise(x));
  land(ctx, '#2a5a2c', (x) => 226 + 4 * Math.sin(x / 17), 252);
}

/** Java, Bali and Luzon: a smoking volcano rising above green rice terraces. */
function volcanic(ctx: Ctx) {
  const peak = 300;
  land(ctx, '#7d8890', (x) => {
    const d = Math.abs(x - peak);
    return d < 9 ? 108 + (d < 4 ? 3 : 0) : 108 + (d - 9) * 0.55 + 4 * noise(Math.floor(x / 6));
  }, 214, 110, 500);
  // Forest climbing the lower slopes, bare grey rock near the top.
  land(ctx, '#5a8a4a', (x) => Math.max(160, 108 + (Math.abs(x - peak) - 9) * 0.55 + 22 + 6 * noise(x)), 214, 110, 500);
  for (let x = peak - 30; x < peak + 30; x += 6) column(ctx, '#6a737a', x, 120 + Math.abs(x - peak) * 0.55, 150 + Math.abs(x - peak) * 0.4); // old lava gullies
  // A plume of smoke drifting away from the crater.
  [[peak + 2, 98, 7], [peak + 10, 86, 9], [peak + 22, 74, 11], [peak + 38, 64, 12]].forEach(([x, y, r], i) => {
    ctx.globalAlpha = 0.75 - i * 0.12;
    crown(ctx, x, y, r, '#e6e6e8', '#c9c9cf');
  });
  ctx.globalAlpha = 1;
  // Rice terraces stepping down in front.
  const hill = (x: number) => 204 + 9 * Math.sin(x / 70 + 1) + 3 * Math.sin(x / 21);
  for (let x = 0; x < SCENE_W; x++) {
    const top = hill(x);
    for (let y = Math.round(top); y < 252; y++) {
      const edge = (y - Math.round(top)) % 5 === 0;
      column(ctx, edge ? '#4f8f3c' : ((y - Math.round(top)) / 5) % 2 < 1 ? '#86c85f' : '#9bd46f', x, y, y + 1);
    }
    if (x % 29 === 0) column(ctx, '#d3f0fb', x, top + 7, top + 8); // water glinting in the paddies
  }
}

/** The Khorat Plateau and Myanmar's dry zone: a wide golden plain with lone sugar palms. */
function drylands(ctx: Ctx) {
  land(ctx, '#c9a26a', (x) => 196 - 6 * noise(Math.floor(x / 40)) - (x > 380 && x < 470 ? 10 : 0), 214); // low, flat-topped hills
  land(ctx, '#d9b56a', () => 208, 252);
  for (let y = 214; y < 252; y += 6) land(ctx, '#cfa65a', () => y, y + 2); // stripes of dry field
  for (let x = 4; x < SCENE_W; x += 11) { // tufts of dry grass and cracked earth
    if (noise(x) > 0.45) column(ctx, '#a8873f', x, 220 + 20 * noise(x + 3), 222 + 20 * noise(x + 3));
    if (noise(x + 7) > 0.8) column(ctx, '#b88f4a', x + 3, 236, 237);
  }
  // Sugar palms: tall, bare trunks with a round, spiky crown.
  [[60, 150], [150, 170], [330, 158], [455, 176], [540, 160]].forEach(([x, top]) => {
    column(ctx, '#5a4a3a', x, top, 236);
    column(ctx, '#4a3c2e', x + 1, top, 236);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const len = 9 + 2 * noise(i + x);
      for (let j = 2; j <= len; j++) column(ctx, i % 2 ? '#4f7d3a' : '#3f6a30', Math.round(x + Math.cos(a) * j), top + Math.sin(a) * j * 0.7, top + Math.sin(a) * j * 0.7 + 1);
    }
  });
}

/** Each region's landscape. */
export const COUNTRYSIDE: Record<RegionKey, (ctx: Ctx) => void> = {
  delta, highlands, karst, coast, mountains, rainforest, volcanic, drylands, ...EUROPE_COUNTRYSIDE, ...ASIA_COUNTRYSIDE,
};
