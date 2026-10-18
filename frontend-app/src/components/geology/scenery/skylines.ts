/** Each city's own skyline: its famous buildings and everyday housing. */
import type { CityKey } from '../../../config/crossSectionThemes';
import { column, land, line, noise, type Ctx } from './pixels';
import { block, CITY_BASE, dome, GOLD, STEEL, towers, tubeHouses } from './cityParts';
import { EUROPE_SKYLINES } from './skylinesEurope';
import { ASIA_SKYLINES } from './skylinesAsia';

/** Ho Chi Minh City: glass towers, Bitexco's helipad, Landmark 81's bundled tubes, tube houses in front. */
function saigon(ctx: Ctx) {
  towers(ctx, [[248, 16, 170], [266, 12, 150], [280, 18, 178], [340, 14, 158], [356, 20, 140], [378, 12, 176], [448, 16, 162],
    [462, 18, 150], [530, 18, 146], [550, 24, 172]]);
  for (let y = 128; y < CITY_BASE; y++) {
    const half = 4 + (3 * (y - 128)) / (CITY_BASE - 128);
    for (let x = Math.round(318 - half); x <= 318 + half; x++) column(ctx, x > 319 ? '#5f86a8' : y % 4 === 0 ? '#a9c8de' : '#7fa6c6', x, y, y + 1);
  }
  land(ctx, '#dbe3ea', () => 150, 152, 302, 318);
  land(ctx, '#9aa7b3', () => 152, 153, 304, 318);
  column(ctx, STEEL, 318, 120, 128);
  ([[413, 6, 138], [419, 6, 124], [425, 6, 114], [431, 6, 130]] as const).forEach(([x0, w, top]) => {
    for (let x = x0; x < x0 + w; x++) {
      for (let y = top; y < CITY_BASE; y++) column(ctx, x === x0 ? '#5b7c9a' : x === x0 + w - 1 ? '#6f93b3' : y % 4 === 0 ? '#bcd6e8' : '#8db3cf', x, y, y + 1);
    }
  });
  column(ctx, '#5b7c9a', 428, 102, 114);
  tubeHouses(ctx, 240, 300, 'tank');
  tubeHouses(ctx, 470, 576, 'tank');
}

/** Ha Noi: Lotte Center's slanted crown, Keangnam's towers, a French-era building and tiled tube houses. */
function hanoi(ctx: Ctx) {
  towers(ctx, [[250, 14, 176], [268, 16, 160], [520, 16, 168], [540, 20, 180]]);
  // Lotte Center: a dark glass slab whose roof slopes down to one side.
  for (let x = 292; x < 308; x++) {
    for (let y = 116 + (x - 292) * 0.6; y < CITY_BASE; y++) column(ctx, x > 303 ? '#3f5c7d' : Math.round(y) % 5 === 0 ? '#7f9cbd' : '#4e6f93', x, y, y + 1);
  }
  // Keangnam Landmark 72: a tall tower with a rounded top between two shorter twins.
  ([[324, 10, 146], [358, 10, 146]] as const).forEach(([x, w, top]) => block(ctx, x, w, top, '#b9c3cc', '#99a5b0', '#d8e1e8', '#ffe08a'));
  for (let x = 336; x < 352; x++) {
    const top = 112 + 0.08 * (x - 344) ** 2;
    for (let y = top; y < CITY_BASE; y++) column(ctx, x > 348 ? '#6d8199' : Math.round(y) % 4 === 0 ? '#c9d6e2' : '#8ea4ba', x, y, y + 1);
  }
  // A French-era building in ochre, with white columns, green shutters and a slate dome.
  land(ctx, '#e3b24a', () => 198, CITY_BASE, 396, 462);
  for (let x = 398; x < 461; x += 4) column(ctx, '#f6efe0', x, 198, CITY_BASE);
  for (let y = 204; y < CITY_BASE - 4; y += 9) for (let x = 400; x < 460; x += 4) column(ctx, '#3f7a4a', x, y, y + 4);
  land(ctx, '#5a5f66', () => 194, 198, 394, 464);
  dome(ctx, 429, 194, 9, '#6b7179', '#5a5f66');
  tubeHouses(ctx, 466, 576, 'tile');
}

/** Hai Phong: a container port, with a cargo ship under ship-to-shore cranes. */
function haiphong(ctx: Ctx) {
  towers(ctx, [[256, 14, 186], [272, 12, 176], [540, 16, 180], [558, 18, 188]]);
  // The ship: a dark hull loaded with containers, its bridge at the back.
  for (let x = 246; x < 350; x++) column(ctx, '#2f3e4f', x, x < 258 ? 216 + (258 - x) * 0.8 : 216, CITY_BASE);
  land(ctx, '#f1ede6', () => 190, 216, 334, 346);
  for (let y = 194; y < 214; y += 5) land(ctx, '#46525e', () => y, y + 2, 336, 344);
  const boxes = ['#c0392b', '#2d6cdf', '#27ae60', '#f39c12', '#8e44ad', '#16a085', '#7f8c8d'];
  const stack = (x0: number, x1: number, rows: number) => {
    for (let r = 0; r < rows; r++) {
      for (let x = x0; x + 6 <= x1; x += 7) {
        if (noise(x * 3 + r) < 0.12) continue;
        const y = (x0 < 350 ? 216 : CITY_BASE) - (r + 1) * 4;
        land(ctx, boxes[Math.floor(noise(x + r * 7) * boxes.length)], () => y, y + 3, x, x + 6);
        column(ctx, '#00000040', x + 5, y, y + 3);
      }
    }
  };
  stack(262, 332, 3);
  stack(400, 540, 4);
  // Ship-to-shore gantry cranes reach out over the ship.
  [[330, '#2d6cdf'], [380, '#d64545'], [452, '#2d6cdf']].forEach(([x, color]) => {
    const cx = x as number;
    const c = color as string;
    [cx, cx + 1, cx + 14, cx + 15].forEach((lx) => column(ctx, c, lx, 146, CITY_BASE));
    land(ctx, c, () => 146, 149, cx - 30, cx + 26);
    land(ctx, c, () => 176, 178, cx, cx + 16);
    line(ctx, c, cx, 146, cx + 7, 124);
    line(ctx, c, cx + 15, 146, cx + 8, 124);
    line(ctx, STEEL, cx + 7, 124, cx - 30, 146);
    line(ctx, STEEL, cx + 8, 124, cx + 25, 146);
    land(ctx, '#f1ede6', () => 149, 154, cx + 4, cx + 10); // the driver's cab
  });
}

/** Bangkok: Wat Arun's porcelain prangs, tiered temple roofs and MahaNakhon's pixel spiral. */
function bangkok(ctx: Ctx) {
  towers(ctx, [[250, 14, 168], [266, 12, 150], [282, 14, 176], [508, 16, 150], [526, 18, 170], [546, 26, 158]]);
  // MahaNakhon: a tall glass tower with a spiral of "missing" pixel cubes cut into it.
  for (let x = 470; x < 486; x++) column(ctx, x > 482 ? '#93a6b8' : '#bccbd8', x, 112, CITY_BASE);
  for (let y = 114; y < CITY_BASE; y += 5) {
    const at = 470 + (((y - 114) / 5) * 3) % 16;
    land(ctx, '#5d7287', () => y, y + 4, at, Math.min(486, at + 4));
  }
  // The prangs: tall corn-cob towers in steps, studded with broken porcelain.
  const prang = (cx: number, top: number, hw: number) => {
    const terrace = Math.max(6, Math.round((CITY_BASE - top) / 6));
    for (let y = top; y < CITY_BASE; y++) {
      const u = (y - top) / (CITY_BASE - top);
      const half = 1 + hw * u ** 1.5 + ((y - top) % terrace < 2 ? 1.5 : 0);
      for (let x = Math.round(cx - half); x <= cx + half; x++) {
        const dot = noise(x * 5 + y * 11) > 0.84;
        column(ctx, dot ? ['#e07a5f', '#3d85c6', '#f2c14e'][Math.floor(noise(x + y) * 3)] : x > cx + half * 0.4 ? '#cfc9bd' : '#ece7dd', x, y, y + 1);
      }
    }
    column(ctx, GOLD, cx, top - 10, top);
  };
  prang(306, 170, 8);
  prang(374, 170, 8);
  prang(340, 122, 20);
  // A temple hall: white walls under three tiers of orange-and-green roof, gold chofa at the ends.
  const cx = 424;
  land(ctx, '#f1ede6', () => 214, CITY_BASE, 400, 448);
  for (let x = 402; x < 448; x += 6) column(ctx, '#7a3b1f', x, 220, 230);
  [0, 1, 2].forEach((i) => {
    const hw = 16 + i * 6;
    const peak = 194 + i * 6;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const top = peak + Math.abs(x - cx) * 0.45;
      column(ctx, '#e0662a', x, top, top + 4);
      column(ctx, '#2e8b57', x, top + 4, top + 5);
    }
    const endTop = peak + hw * 0.45;
    column(ctx, GOLD, cx - hw, endTop - 3, endTop);
    column(ctx, GOLD, cx + hw, endTop - 3, endTop);
  });
  column(ctx, GOLD, cx, 186, 194);
}

/** Singapore: Marina Bay Sands' sky park, the Supertrees and pastel HDB housing blocks. */
function singapore(ctx: Ctx) {
  towers(ctx, [[436, 14, 150], [452, 16, 138], [468, 14, 156]]);
  // HDB flats: long slab blocks in pastel stripes, open "void decks" on the ground floor.
  ([[240, 30, 176, '#f3e3c3', '#e39b5a'], [272, 26, 184, '#cfe3d6', '#4f9a8a'], [500, 32, 172, '#f6d0c4', '#c0504d'], [534, 40, 180, '#d6e2f2', '#4a78b0']] as const)
    .forEach(([x, w, top, wall, accent]) => {
      land(ctx, wall, () => top, CITY_BASE - 5, x, x + w);
      for (let y = top + 2; y < CITY_BASE - 6; y += 4) for (let wx = x + 2; wx < x + w - 1; wx += 3) column(ctx, '#5d6b78', wx, y, y + 1);
      for (let y = top; y < CITY_BASE - 5; y += 12) land(ctx, accent, () => y, y + 1, x, x + w);
      for (let px = x; px < x + w; px += 4) column(ctx, wall, px, CITY_BASE - 5, CITY_BASE);
    });
  // Marina Bay Sands: three towers carrying a long ship-shaped park across their tops.
  [334, 362, 390].forEach((x) => {
    for (let px = x; px < x + 10; px++) column(ctx, px > x + 7 ? '#9fb0be' : (px - x) % 3 === 0 ? '#e1e8ee' : '#c9d4dc', px, 136, CITY_BASE);
    line(ctx, '#b3c2ce', x + 10, 140, x + 15, CITY_BASE);
    line(ctx, '#b3c2ce', x + 11, 140, x + 16, CITY_BASE);
  });
  land(ctx, '#8a9aa6', () => 131, 132, 326, 420);
  land(ctx, '#5b6770', () => 132, 136, 326, 420);
  for (let x = 420; x < 428; x++) column(ctx, '#5b6770', x, 132 + (x - 420) * 0.25, 136 - (x - 420) * 0.25);
  for (let x = 328; x < 418; x += 4) column(ctx, '#4f8f45', x, 129, 131);
  // Supertrees: steel trunks wrapped in plants, opening into purple canopies.
  [[420, 186], [444, 174], [480, 190]].forEach(([cx, top]) => {
    for (let y = top + 6; y < CITY_BASE; y++) {
      const half = 1 + (y - top) / 40;
      for (let x = Math.round(cx - half); x <= cx + half; x++) column(ctx, noise(x * 3 + y) > 0.7 ? '#4f8f45' : '#6b3f7a', x, y, y + 1);
    }
    for (let x = cx - 9; x <= cx + 9; x++) {
      const d = Math.abs(x - cx);
      column(ctx, d % 3 === 0 ? '#c79ae0' : '#8e5aa8', x, top + d * 0.2, top + Math.max(2, 8 - d * 0.7));
    }
  });
}

/** Jakarta: the Monas obelisk with its gold flame, Istiqlal Mosque's dome and the Sudirman towers. */
function jakarta(ctx: Ctx) {
  towers(ctx, [[250, 16, 150], [268, 14, 136], [284, 18, 160], [440, 16, 140], [458, 20, 120], [480, 12, 156], [518, 16, 160], [536, 22, 146], [560, 16, 170]],
    '#8494a6', '#6b7b8e', '#a9bfd2');
  // Monas: a cup-shaped plinth, a white obelisk, a viewing deck and the flame of independence.
  land(ctx, '#e8e4dc', () => 224, CITY_BASE, 330, 392);
  for (let y = 214; y < 224; y++) land(ctx, '#ded9cf', () => y, y + 1, 344 - (y - 214), 378 + (y - 214));
  for (let y = 136; y < 214; y++) {
    const half = 2 + (2 * (y - 136)) / 78;
    for (let x = Math.round(361 - half); x <= 361 + half; x++) column(ctx, x > 361 ? '#cfcac0' : '#f2efe8', x, y, y + 1);
  }
  land(ctx, '#d8d2c6', () => 132, 136, 355, 368);
  for (let x = 357; x < 366; x++) {
    const h = 12 * (1 - Math.abs(x - 361.5) / 5) + 2 * noise(x);
    column(ctx, Math.abs(x - 361.5) < 2 ? '#ffd75e' : '#f2b134', x, 132 - h, 132);
  }
  // Istiqlal Mosque: a wide white hall, its great dome and one tall minaret.
  land(ctx, '#e3e6e9', () => 212, CITY_BASE, 396, 436);
  for (let x = 398; x < 436; x += 4) column(ctx, '#9aa5ae', x, 216, 228);
  dome(ctx, 416, 212, 14, '#eef0f2', '#c9ced3');
  column(ctx, '#d5dadf', 444, 150, CITY_BASE);
  column(ctx, '#b9c0c7', 445, 150, CITY_BASE);
  line(ctx, '#9aa5ae', 444, 150, 444, 142);
}

/** Kuala Lumpur: the Petronas Twin Towers and skybridge, KL Tower and the Moorish domes of Sultan Abdul Samad. */
function kualalumpur(ctx: Ctx) {
  towers(ctx, [[250, 14, 170], [268, 18, 150], [288, 14, 166], [530, 16, 160], [548, 24, 150]]);
  // Petronas: silver towers that step in towards a spire, joined by a bridge halfway up.
  const petronas = (x0: number) => {
    for (let x = x0; x < x0 + 12; x++) {
      const inset = Math.min(x - x0, x0 + 11 - x);
      const top = inset >= 3 ? 112 : inset === 2 ? 120 : inset === 1 ? 130 : 142;
      column(ctx, x > x0 + 7 ? '#9aa6b2' : (x - x0) % 3 === 1 ? '#eef2f5' : '#c8d0d8', x, top, CITY_BASE);
    }
    for (let y = 116; y < CITY_BASE; y += 6) land(ctx, '#aab4be', () => y, y + 1, x0 + Math.min(3, Math.max(0, Math.ceil((146 - y) / 9))), x0 + 12 - Math.min(3, Math.max(0, Math.ceil((146 - y) / 9))));
    column(ctx, '#c8d0d8', x0 + 5, 98, 112);
    column(ctx, '#9aa6b2', x0 + 6, 102, 112);
  };
  petronas(324);
  petronas(360);
  land(ctx, '#7d8a96', () => 160, 163, 336, 360);
  line(ctx, '#7d8a96', 336, 176, 347, 163);
  line(ctx, '#7d8a96', 359, 176, 348, 163);
  // KL Tower: a concrete shaft carrying a glass pod and a long antenna.
  land(ctx, '#d8d2c6', () => 128, CITY_BASE, 428, 432);
  column(ctx, '#bdb6a8', 431, 128, CITY_BASE);
  for (let x = 421; x <= 439; x++) {
    const h = 7 * Math.sqrt(Math.max(0, 1 - ((x - 430) / 9.5) ** 2));
    column(ctx, '#9fb3c4', x, 123 - h, 123 + h * 0.6);
    column(ctx, '#e8f1f7', x, 122, 123);
  }
  column(ctx, '#d6d6d6', 430, 102, 117);
  // Sultan Abdul Samad Building: red brick with white stripes, arches, copper onion domes and a clock tower.
  land(ctx, '#b5532f', () => 206, CITY_BASE, 450, 520);
  for (let y = 210; y < CITY_BASE; y += 8) land(ctx, '#f1e6d0', () => y, y + 1, 450, 520);
  for (let y = 212; y < CITY_BASE - 2; y += 8) for (let x = 452; x < 519; x += 5) column(ctx, '#5a2a1a', x, y, y + 4);
  land(ctx, '#b5532f', () => 180, 206, 481, 489);
  land(ctx, '#f1e6d0', () => 185, 189, 483, 487);
  dome(ctx, 485, 180, 4, '#4f9a8a', '#3a7a6c', true);
  dome(ctx, 458, 206, 5, '#4f9a8a', '#3a7a6c', true);
  dome(ctx, 512, 206, 5, '#4f9a8a', '#3a7a6c', true);
}

/** Metro Manila: Makati's office towers and Manila Cathedral's stone front, dome and bell tower. */
function manila(ctx: Ctx) {
  towers(ctx, [[250, 16, 150], [268, 14, 170], [284, 20, 136], [304, 14, 160], [440, 18, 130], [460, 14, 150], [476, 22, 120],
    [500, 16, 146], [518, 18, 128], [538, 14, 160], [554, 22, 140]], '#7f9ea0', '#678588', '#a7c6c6');
  dome(ctx, 404, 200, 13, '#6f8a74', '#5a735f');
  column(ctx, '#d9c7a0', 404, 178, 186);
  land(ctx, '#d9c7a0', () => 198, CITY_BASE, 352, 394);
  for (let x = 352; x < 394; x++) column(ctx, '#d9c7a0', x, 198 - Math.max(0, 9 - Math.abs(x - 373) * 0.5), 198);
  for (let x = 354; x < 393; x += 6) column(ctx, '#c4b086', x, 200, CITY_BASE);
  dome(ctx, 373, 228, 5, '#4a3a2a', '#4a3a2a');
  land(ctx, '#4a3a2a', () => 228, CITY_BASE, 368, 379);
  dome(ctx, 373, 208, 3, '#8fb3d1', '#8fb3d1'); // rose window
  land(ctx, '#d9c7a0', () => 168, CITY_BASE, 338, 350);
  for (let y = 172; y < 200; y += 10) land(ctx, '#4a3a2a', () => y, y + 6, 342, 346);
  dome(ctx, 344, 168, 5, '#6f8a74', '#5a735f');
}

/** Each city's own skyline, whether a tower crane is at work there, and its red warning lights. */
export const SKYLINES: Record<CityKey, { draw: (ctx: Ctx) => void; crane: boolean; lights: Array<[number, number]> }> = {
  saigon: { draw: saigon, crane: true, lights: [[428, 101]] },
  hanoi: { draw: hanoi, crane: true, lights: [[293, 115], [344, 111]] },
  haiphong: { draw: haiphong, crane: false, lights: [[337, 123], [387, 123], [459, 123]] },
  bangkok: { draw: bangkok, crane: false, lights: [[478, 111]] },
  singapore: { draw: singapore, crane: false, lights: [[459, 137]] },
  jakarta: { draw: jakarta, crane: true, lights: [[466, 119]] },
  kualalumpur: { draw: kualalumpur, crane: false, lights: [[329, 97], [365, 97], [430, 101]] },
  manila: { draw: manila, crane: false, lights: [[486, 119]] },
  ...EUROPE_SKYLINES,
  ...ASIA_SKYLINES,
};
