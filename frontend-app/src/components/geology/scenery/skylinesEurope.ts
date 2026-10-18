/** Europe's big cities (V49): their famous buildings and everyday housing. */
import { column, land, line, noise, type Ctx } from './pixels';
import { CITY_BASE, dome, GOLD, STEEL, towers } from './cityParts';

/** A wheel (Ferris wheel or the London Eye): a ring, spokes and cabins, on an A-frame. */
function wheel(ctx: Ctx, cx: number, cy: number, r: number, frame: string, cabin: string) {
  for (let a = 0; a < 360; a += 2) {
    const t = (a * Math.PI) / 180;
    column(ctx, frame, Math.round(cx + r * Math.cos(t)), cy + r * Math.sin(t), cy + r * Math.sin(t) + 1);
  }
  for (let k = 0; k < 12; k++) {
    const t = (k * Math.PI) / 6;
    line(ctx, frame, cx, cy, Math.round(cx + r * Math.cos(t)), Math.round(cy + r * Math.sin(t)));
    land(ctx, cabin, () => Math.round(cy + r * Math.sin(t)), Math.round(cy + r * Math.sin(t)) + 3, Math.round(cx + r * Math.cos(t)) - 1, Math.round(cx + r * Math.cos(t)) + 2);
  }
  line(ctx, frame, cx, cy, cx - 12, CITY_BASE);
  line(ctx, frame, cx, cy, cx + 12, CITY_BASE);
}

/** A row of brick terraced houses with white window frames, slate roofs and chimney pots. */
function terraces(ctx: Ctx, x0: number, x1: number, top: number, brick = '#9c4a32') {
  land(ctx, brick, () => top, CITY_BASE, x0, x1);
  land(ctx, '#4a5059', () => top - 3, top, x0, x1);
  for (let x = x0 + 2; x < x1 - 2; x += 5) {
    for (let y = top + 3; y < CITY_BASE - 3; y += 6) land(ctx, '#f1ede6', () => y, y + 3, x, x + 2);
    if ((x - x0) % 15 === 2) land(ctx, '#7a3b2a', () => top - 7, top - 3, x, x + 2); // chimney stack
  }
}

/** Grand stone apartment buildings (Paris, Vienna): pale walls, iron balconies and grey mansard roofs with dormers. */
function apartments(ctx: Ctx, x0: number, x1: number, top: number, wall = '#e7dcc4', roof = '#7d8a96') {
  land(ctx, wall, () => top, CITY_BASE, x0, x1);
  for (let y = top + 4; y < CITY_BASE - 4; y += 6) {
    for (let x = x0 + 2; x < x1 - 1; x += 4) land(ctx, '#5a6470', () => y, y + 3, x, x + 2);
    land(ctx, '#2b2f3a', () => y + 3, y + 4, x0 + 1, x1 - 1); // wrought-iron balconies
  }
  land(ctx, roof, () => top - 6, top, x0, x1);
  for (let x = x0 + 3; x < x1 - 3; x += 7) land(ctx, '#f1ede6', () => top - 5, top - 2, x, x + 2); // dormer windows
}

/** London: Big Ben and Parliament, the Shard, the Gherkin, the London Eye and brick terraces. */
function london(ctx: Ctx) {
  towers(ctx, [[466, 14, 158], [482, 16, 146], [500, 12, 168]], '#8494a6', '#6b7b8e', '#a9bfd2');
  // The Shard: a glass pyramid with a jagged, open top.
  for (let y = 112; y < CITY_BASE; y++) {
    const half = Math.round(((y - 112) / (CITY_BASE - 112)) * 11);
    for (let x = 400 - half; x <= 400 + half; x++) column(ctx, x > 400 ? '#7f9fb8' : y % 6 === 0 ? '#d4e3ee' : '#a9c4d8', x, y, y + 1);
  }
  [[398, 108], [401, 106], [403, 110]].forEach(([x, y]) => column(ctx, '#a9c4d8', x, y, 114));
  // The Gherkin: a rounded bullet of spiralling glass.
  for (let y = 150; y < CITY_BASE; y++) {
    const u = (y - 150) / (CITY_BASE - 150);
    const half = Math.round(8 * Math.sin(Math.min(1, u * 1.7) * Math.PI * 0.5) - (u > 0.85 ? (u - 0.85) * 20 : 0));
    for (let x = 446 - half; x <= 446 + half; x++) column(ctx, (x + y) % 6 < 2 ? '#3f6f8f' : '#7fa6c6', x, y, y + 1);
  }
  // The Palace of Westminster with the Elizabeth Tower (Big Ben).
  land(ctx, '#c9b07a', () => 206, CITY_BASE, 300, 372);
  for (let x = 302; x < 372; x += 6) column(ctx, '#b09660', x, 200, 206);
  for (let y = 210; y < CITY_BASE - 2; y += 7) for (let x = 302; x < 371; x += 3) column(ctx, '#7a6640', x, y, y + 3);
  land(ctx, '#c9b07a', () => 140, CITY_BASE, 288, 298);
  column(ctx, '#a68a55', 297, 140, CITY_BASE);
  dome(ctx, 293, 156, 4, '#f6f1e0', '#e9e1c8');
  column(ctx, '#2b2f3a', 293, 151, 154);
  for (let x = 286; x < 300; x++) column(ctx, '#4a5560', x, 132 + Math.abs(x - 293) * 1.2, 140);
  column(ctx, GOLD, 293, 124, 132);
  // The London Eye beside the river, and brick terraces.
  wheel(ctx, 258, 186, 22, '#e6ebef', '#bcd3e3');
  terraces(ctx, 512, 576, 208);
}

/** Paris: the Eiffel Tower over rows of Haussmann buildings, with La Défense behind. */
function paris(ctx: Ctx) {
  towers(ctx, [[500, 16, 142], [520, 14, 158], [540, 18, 134], [560, 14, 152]], '#8494a6', '#6b7b8e', '#a9bfd2');
  apartments(ctx, 240, 320, 204);
  apartments(ctx, 404, 500, 200);
  // The Eiffel Tower: four curving iron legs, two platforms, a slender top.
  const cx = 360;
  for (let y = 112; y < CITY_BASE; y++) {
    const u = (y - 112) / (CITY_BASE - 112);
    const half = Math.round(1.5 + 30 * u ** 2.3);
    const inner = y > 200 ? Math.round((half - 3) * Math.sqrt(Math.max(0, (y - 200) / 34))) : 0; // the arch between the legs
    for (let x = cx - half; x <= cx + half; x++) {
      const edge = x <= cx - half + 1 || x >= cx + half - 1;
      const lattice = (x + y) % 4 === 0 || (x - y) % 4 === 0;
      if (Math.abs(x - cx) < inner && !edge) continue;
      if (edge || lattice) column(ctx, x > cx ? '#5a4a38' : '#6b5a45', x, y, y + 1);
    }
  }
  land(ctx, '#5a4a38', () => 196, 199, cx - 15, cx + 16);
  land(ctx, '#5a4a38', () => 166, 168, cx - 7, cx + 8);
  column(ctx, '#6b5a45', cx, 104, 112);
}

/** Berlin: the TV Tower, the Brandenburg Gate, the Reichstag's glass dome and concrete housing blocks. */
function berlin(ctx: Ctx) {
  towers(ctx, [[250, 26, 178], [280, 22, 186]], '#b8b2a6', '#9a9488', '#d8d3c8');
  towers(ctx, [[540, 16, 150], [558, 16, 164]], '#8494a6', '#6b7b8e', '#a9bfd2');
  // The Fernsehturm: a tall concrete shaft with a silver ball and a red-and-white antenna.
  land(ctx, '#d6d6d6', () => 146, CITY_BASE, 328, 333);
  column(ctx, '#b8b8b8', 332, 146, CITY_BASE);
  for (let x = 320; x <= 341; x++) {
    const h = Math.sqrt(Math.max(0, 1 - ((x - 330.5) / 10.5) ** 2)) * 10;
    column(ctx, x > 333 ? '#a7b0ba' : '#c8d0d8', x, 138 - h, 138 + h);
  }
  land(ctx, '#3f4a55', () => 136, 138, 321, 341);
  for (let y = 112; y < 128; y++) column(ctx, Math.floor(y / 3) % 2 ? '#f1ede6' : '#d64545', 330, y, y + 1);
  column(ctx, '#d6d6d6', 330, 128, 130);
  // The Brandenburg Gate: six columns, a heavy top and the four-horse chariot.
  land(ctx, '#d9cba6', () => 206, 213, 404, 452);
  for (let x = 406; x < 452; x += 8) land(ctx, '#d9cba6', () => 213, CITY_BASE, x, x + 3);
  land(ctx, '#c4b48c', () => 213, 214, 404, 452);
  land(ctx, '#3f6a55', () => 199, 206, 422, 434);
  column(ctx, '#3f6a55', 428, 195, 199);
  // The Reichstag with its glass dome.
  land(ctx, '#c9bfa6', () => 210, CITY_BASE, 462, 524);
  for (let y = 214; y < CITY_BASE - 2; y += 7) for (let x = 464; x < 523; x += 4) column(ctx, '#7a6e58', x, y, y + 4);
  dome(ctx, 493, 210, 10, '#bcd3e3', '#9fb8cf');
  for (let x = 485; x < 502; x += 3) column(ctx, '#7f9fb8', x, 201, 210);
}

/** Hamburg: the Elbphilharmonie's glass waves on a brick warehouse, the Speicherstadt and the container port. */
function hamburg(ctx: Ctx) {
  // The Speicherstadt: red-brick warehouses with pointed gables and green copper tips.
  [240, 262, 284].forEach((x0) => {
    land(ctx, '#8f3f2a', () => 196, CITY_BASE, x0, x0 + 20);
    for (let x = x0; x < x0 + 20; x++) column(ctx, '#8f3f2a', x, 186 + Math.abs(x - x0 - 10) * 1, 196);
    column(ctx, '#4f9a8a', x0 + 10, 182, 186);
    for (let y = 200; y < CITY_BASE - 3; y += 7) for (let x = x0 + 2; x < x0 + 19; x += 4) column(ctx, '#3f2a20', x, y, y + 4);
  });
  // The Elbphilharmonie: a brick base with a wavy glass top.
  land(ctx, '#8a4a32', () => 196, CITY_BASE, 320, 404);
  for (let y = 200; y < CITY_BASE - 2; y += 4) for (let x = 322; x < 403; x += 3) column(ctx, '#5a2e20', x, y, y + 2);
  for (let x = 320; x < 404; x++) {
    const top = 160 + 6 * Math.sin((x - 320) / 9) - (x > 350 && x < 380 ? 6 : 0);
    column(ctx, '#5f7f9a', x, top, top + 2); // the wavy roof line
    column(ctx, x % 4 === 0 ? '#6f93b3' : '#eef6fb', x, top + 2, 196);
    for (let y = Math.round(top) + 5; y < 196; y += 5) column(ctx, '#9fbfd6', x, y, y + 1);
  }
  // Container cranes and stacks at the port.
  const boxes = ['#c0392b', '#2d6cdf', '#27ae60', '#f39c12', '#8e44ad', '#7f8c8d'];
  for (let r = 0; r < 4; r++) {
    for (let x = 418; x + 6 <= 576; x += 7) {
      if (noise(x * 5 + r) < 0.15) continue;
      const y = CITY_BASE - (r + 1) * 4;
      land(ctx, boxes[Math.floor(noise(x + r * 9) * boxes.length)], () => y, y + 3, x, x + 6);
    }
  }
  [446, 516].forEach((cx) => {
    [cx, cx + 1, cx + 14, cx + 15].forEach((lx) => column(ctx, '#d64545', lx, 146, CITY_BASE));
    land(ctx, '#d64545', () => 146, 149, cx - 26, cx + 24);
    line(ctx, '#d64545', cx, 146, cx + 7, 126);
    line(ctx, '#d64545', cx + 15, 146, cx + 8, 126);
    line(ctx, STEEL, cx + 7, 126, cx - 26, 146);
    line(ctx, STEEL, cx + 8, 126, cx + 23, 146);
  });
}

/** Vienna: St. Stephen's spire and patterned roof, the Giant Ferris Wheel, the DC Tower and grand old buildings. */
function vienna(ctx: Ctx) {
  apartments(ctx, 240, 300, 206, '#ead9a8', '#6b7280');
  // The DC Tower: a dark, folded glass tower by the Danube.
  for (let x = 520; x < 538; x++) column(ctx, (x - 520) % 4 === 0 ? '#3a4656' : x > 532 ? '#45556a' : '#5a6b80', x, 124, CITY_BASE);
  // St. Stephen's Cathedral: a gothic spire beside a steep roof of coloured zigzag tiles.
  for (let y = 112; y < CITY_BASE; y++) {
    const half = Math.round(1 + 6 * Math.min(1, (y - 112) / 70));
    for (let x = 330 - half; x <= 330 + half; x++) column(ctx, x > 330 ? '#8f846c' : (y % 8 === 0 ? '#a99e84' : '#b9ae95'), x, y, y + 1);
  }
  land(ctx, '#b9ae95', () => 206, CITY_BASE, 336, 404);
  for (let x = 336; x < 404; x++) {
    const top = 182 + Math.abs(x - 370) * 0.35;
    for (let y = Math.round(top); y < 206; y++) {
      const zig = (Math.abs(((x - 336) % 8) - 4) + y) % 6;
      column(ctx, zig < 2 ? '#d9b13a' : zig < 4 ? '#3f7a5a' : '#f1ede6', x, y, y + 1);
    }
  }
  // The Giant Ferris Wheel in the Prater, with its red cabins.
  wheel(ctx, 466, 190, 24, '#7a3b2a', '#c0392b');
}

/** Madrid: the four skyscrapers of the Cuatro Torres, the Puerta de Alcalá and apartment blocks with balconies. */
function madrid(ctx: Ctx) {
  // Apartment blocks in warm colours, with balconies.
  ([[240, 34, 186, '#e6b98a'], [278, 30, 196, '#f1e3c8'], [392, 36, 190, '#d99a6c']] as const).forEach(([x0, w, top, wall]) => {
    land(ctx, wall, () => top, CITY_BASE, x0, x0 + w);
    for (let y = top + 3; y < CITY_BASE - 3; y += 6) {
      for (let x = x0 + 2; x < x0 + w - 2; x += 5) land(ctx, '#5a4a3a', () => y, y + 3, x, x + 3);
      land(ctx, '#2b2f3a', () => y + 3, y + 4, x0 + 1, x0 + w - 1);
    }
  });
  // The Puerta de Alcalá: a granite gate with three arches.
  land(ctx, '#d6cbb5', () => 206, CITY_BASE, 326, 384);
  [[334, 8], [351, 8], [368, 8]].forEach(([x, w]) => {
    for (let px = x; px < x + w; px++) column(ctx, '#3f3a36', px, 214 + Math.abs(px - x - w / 2) * 0.8, CITY_BASE);
  });
  land(ctx, '#c4b89e', () => 200, 206, 340, 370);
  // The Cuatro Torres: glass, curved, crowned and arched.
  for (let x = 464; x < 480; x++) column(ctx, x > 476 ? '#7f9fb8' : (x - 464) % 3 === 0 ? '#d4e3ee' : '#a9c4d8', x, 116, CITY_BASE);
  for (let x = 486; x < 502; x++) column(ctx, x > 498 ? '#6b7f93' : '#9fb3c4', x, 124 + Math.abs(x - 494) * 0.3, CITY_BASE);
  for (let x = 508; x < 524; x++) column(ctx, x > 520 ? '#8a8f96' : '#b8bec4', x, 130, CITY_BASE);
  land(ctx, '#5a6470', () => 126, 130, 510, 522);
  for (let x = 530; x < 550; x++) {
    const hole = x > 535 && x < 545;
    column(ctx, x > 545 ? '#7f8a96' : '#a9b6c2', x, hole ? 146 : 130, CITY_BASE);
  }
  land(ctx, '#a9b6c2', () => 130, 134, 530, 550);
}

/** Each European city's skyline (no tower cranes: the landmarks fill that spot) and warning lights. */
export const EUROPE_SKYLINES = {
  london: { draw: london, crane: false, lights: [[400, 105]] as Array<[number, number]> },
  paris: { draw: paris, crane: false, lights: [[360, 103]] as Array<[number, number]> },
  berlin: { draw: berlin, crane: false, lights: [[330, 110]] as Array<[number, number]> },
  hamburg: { draw: hamburg, crane: false, lights: [[453, 125], [523, 125]] as Array<[number, number]> },
  vienna: { draw: vienna, crane: false, lights: [[528, 123]] as Array<[number, number]> },
  madrid: { draw: madrid, crane: false, lights: [[471, 115]] as Array<[number, number]> },
};
