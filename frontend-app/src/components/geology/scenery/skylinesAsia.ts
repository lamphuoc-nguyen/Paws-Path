/** Skylines of the big cities of the rest of Asia (V51): their famous towers, gates and temples. */
import { column, crown, land, noise, type Ctx } from './pixels';
import { CITY_BASE, dome, GOLD, towers } from './cityParts';

/** A tapering shaft centred on `cx`: `half(y)` is its half-width at each row, darker on the right. */
function shaft(ctx: Ctx, cx: number, top: number, base: number, half: (y: number) => number, color: string, shade: string, stripe?: (x: number, y: number) => string | null) {
  for (let y = top; y < base; y++) {
    const h = half(y);
    for (let x = Math.round(cx - h); x <= Math.round(cx + h); x++) column(ctx, stripe?.(x, y) ?? (x > cx + h * 0.35 ? shade : color), x, y, y + 1);
  }
}

/** A round ball (sphere) of pixel columns, darker on the right. */
function ball(ctx: Ctx, cx: number, cy: number, r: number, color: string, shade: string) {
  for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const h = Math.sqrt(Math.max(0, r * r - (x - cx) * (x - cx)));
    column(ctx, x > cx + r * 0.3 ? shade : color, x, cy - h, cy + h);
  }
}

/** A sweeping East Asian roof from x0 to x1 with upturned ends, sitting on `y`. */
function eaves(ctx: Ctx, x0: number, x1: number, y: number, h: number, color: string, shade = color) {
  for (let x = x0; x < x1; x++) {
    const edge = Math.min(x - x0, x1 - 1 - x);
    const lift = edge < 3 ? 3 - edge : 0; // the corners curl up
    const ridgeH = h * Math.min(1, edge / ((x1 - x0) * 0.3));
    column(ctx, x > (x0 + x1) / 2 + (x1 - x0) * 0.2 ? shade : color, x, y - ridgeH - lift, y - lift + 1);
  }
}

/** A date palm in front of the buildings. */
function palm(ctx: Ctx, x: number, top: number) {
  column(ctx, '#7d5836', x, top, CITY_BASE);
  for (let i = 0; i < 8; i++) {
    const a = Math.PI + (i / 7) * Math.PI;
    for (let j = 1; j <= 7; j++) column(ctx, i % 2 ? '#4f7a36' : '#3f6a2c', Math.round(x + Math.cos(a) * j), top + Math.sin(a) * j * 0.5 + (j * j) / 12, top + Math.sin(a) * j * 0.5 + (j * j) / 12 + 1);
  }
}

/** Tokyo: Tokyo Skytree, the red-and-white Tokyo Tower and a crowd of office towers. */
function tokyo(ctx: Ctx) {
  towers(ctx, [[446, 16, 150], [464, 14, 166], [480, 18, 142], [500, 14, 160], [532, 16, 172], [550, 18, 152], [568, 8, 168]], '#8796a8', '#6d7c8f', '#a9c0d4');
  // Tokyo Tower: a lattice painted in orange and white bands, with an observation deck.
  const tx = 346;
  for (let y = 142; y < CITY_BASE; y++) {
    const half = 1 + (y - 142) * 0.13;
    const c = Math.floor((y - 142) / 9) % 2 ? '#f4f1ea' : '#e8562a';
    [Math.round(tx - half), Math.round(tx - half) + 1, Math.round(tx + half) - 1, Math.round(tx + half)].forEach((x) => column(ctx, c, x, y, y + 1));
    if ((y - 142) % 6 === 0) for (let x = Math.round(tx - half); x <= tx + half; x++) column(ctx, c, x, y, y + 1);
  }
  land(ctx, '#e8562a', () => 186, 191, tx - 8, tx + 9);
  land(ctx, '#b7c6d4', () => 187, 189, tx - 7, tx + 8);
  column(ctx, '#f4f1ea', tx, 128, 142);
  // Tokyo Skytree: a pale lattice tower with two ring-shaped observation decks.
  const sx = 414;
  shaft(ctx, sx, 112, CITY_BASE, (y) => (y < 150 ? 1.5 : 1.5 + (y - 150) * 0.085), '#e4ecf3', '#b7c6d4', (x, y) => ((x + y) % 4 === 0 ? '#c3d0dc' : null));
  land(ctx, '#9fb4c8', () => 150, 155, sx - 6, sx + 7);
  land(ctx, '#9fb4c8', () => 128, 131, sx - 4, sx + 5);
  column(ctx, '#d8dee4', sx, 106, 112);
}

/** Osaka: Osaka Castle on its stone walls, the Umeda Sky Building and Tsūtenkaku. */
function osaka(ctx: Ctx) {
  towers(ctx, [[480, 14, 160], [496, 16, 146], [558, 14, 166]], '#8a99aa', '#6f7f92', '#adc3d6');
  // Osaka Castle: tiers of white walls and green copper roofs on a sloping stone base.
  const cx = 352;
  for (let y = 206; y < CITY_BASE; y++) {
    const half = 26 + (y - 206) * 0.25;
    for (let x = Math.round(cx - half); x <= cx + half; x++) column(ctx, (x * 3 + y * 5) % 11 < 2 ? '#757b82' : '#8f949a', x, y, y + 1);
  }
  [[22, 206], [18, 194], [14, 182], [10, 170], [6, 158]].forEach(([half, base]) => {
    land(ctx, '#f4f1ea', () => base - 8, base, cx - half + 2, cx + half - 2);
    for (let x = cx - half + 4; x < cx + half - 3; x += 4) column(ctx, '#3b4a57', x, base - 6, base - 4);
    eaves(ctx, cx - half - 2, cx + half + 3, base - 8, 3, '#3f8f7a', '#2f7464');
    column(ctx, GOLD, cx - half - 2, base - 12, base - 10);
    column(ctx, GOLD, cx + half + 2, base - 12, base - 10);
  });
  column(ctx, GOLD, cx - 2, 144, 148);
  column(ctx, GOLD, cx + 2, 144, 148);
  // The Umeda Sky Building: two towers joined at the top by a floating ring.
  towers(ctx, [[432, 12, 132], [460, 12, 132]], '#a9bfd2', '#8aa1b6', '#d4e3ee');
  for (let x = 432; x < 472; x++) {
    for (let y = 124; y < 134; y++) {
      if ((x - 452) ** 2 + ((y - 129) * 2) ** 2 < 30) continue; // the round hole in the middle
      column(ctx, '#c9d6e1', x, y, y + 1);
    }
  }
  // Tsūtenkaku: a slim tower with a wide, flat top.
  land(ctx, '#c7cfd6', () => 164, CITY_BASE, 540, 548);
  land(ctx, '#aab4bd', () => 156, 166, 535, 553);
  column(ctx, '#aab4bd', 544, 146, 156);
}

/** Seoul: N Seoul Tower on green Namsan, Gwanghwamun Gate and the needle of Lotte World Tower. */
function seoul(ctx: Ctx) {
  towers(ctx, [[536, 14, 158], [552, 16, 144]], '#8a99aa', '#6f7f92', '#adc3d6');
  // Namsan: a wooded hill with the tower on its top.
  const hill = (x: number) => 186 + 0.0045 * (x - 344) ** 2;
  land(ctx, '#4f8a45', hill, CITY_BASE, 288, 400);
  for (let x = 292; x < 398; x += 6) crown(ctx, x, hill(x) + 4, 3, '#5e9c50', '#447a3a');
  shaft(ctx, 344, 140, 188, () => 1.5, '#eef2f5', '#c9d3dc');
  land(ctx, '#c9d3dc', () => 132, 142, 339, 350);
  for (let x = 340; x < 349; x += 2) column(ctx, '#7f93a6', x, 136, 138);
  for (let y = 112; y < 132; y++) column(ctx, Math.floor(y / 4) % 2 ? '#f4f1ea' : '#d64545', 344, y, y + 1);
  // Gwanghwamun: a stone gate with three arches under a wooden hall and a curved roof.
  land(ctx, '#c4baa6', () => 214, CITY_BASE, 410, 464);
  [420, 434, 448].forEach((x) => land(ctx, '#3d342b', () => 222, CITY_BASE, x - 3, x + 3));
  land(ctx, '#9b3b2f', () => 204, 214, 416, 458);
  for (let x = 418; x < 458; x += 5) column(ctx, '#2f6a5a', x, 205, 213);
  eaves(ctx, 408, 467, 204, 5, '#4a5a5e', '#3b484c');
  // Lotte World Tower: a smooth, tapering white spire.
  shaft(ctx, 490, 110, CITY_BASE, (y) => 2 + (y - 110) * 0.068, '#e6edf2', '#c5d2dc', (x, y) => (y < 124 && (x + y) % 3 === 0 ? '#a9bccb' : null));
}

/** Shanghai: the Oriental Pearl Tower across the river from Pudong's Jin Mao, World Financial Center and Shanghai Tower. */
function shanghai(ctx: Ctx) {
  towers(ctx, [[520, 14, 160], [538, 16, 148], [556, 16, 170]], '#8796a8', '#6d7c8f', '#a9c0d4');
  // The Oriental Pearl Tower: three legs, two pink spheres and a spire.
  const px = 344;
  for (let y = 196; y < CITY_BASE; y++) {
    const spread = (y - 196) * 0.3;
    [px - spread - 1, px, px + spread].forEach((x) => column(ctx, '#c9ced4', Math.round(x), y, y + 1));
  }
  shaft(ctx, px, 136, 196, () => 1.5, '#d6dbe0', '#b8bfc6');
  ball(ctx, px, 190, 10, '#d6407a', '#a92f60');
  ball(ctx, px, 154, 6, '#d6407a', '#a92f60');
  ball(ctx, px, 132, 2, '#d6407a', '#a92f60');
  column(ctx, '#d6dbe0', px, 112, 130);
  // Jin Mao Tower: a stepped, pagoda-like tower.
  [[7, 234, 200], [6, 200, 176], [5, 176, 156], [4, 156, 140], [3, 140, 128], [2, 128, 120]].forEach(([half, base, top]) => {
    shaft(ctx, 398, top, base, () => half, '#8fa0b0', '#728496', (_x, y) => ((y - top) % 4 === 0 ? '#b2c0cc' : null));
  });
  column(ctx, '#9aa8b5', 398, 112, 120);
  // The World Financial Center: a slim tower with a trapezoid opening at the top.
  shaft(ctx, 438, 116, CITY_BASE, (y) => 3 + (y - 116) * 0.05, '#9fb7c9', '#7f99ad');
  for (let y = 118; y < 126; y++) land(ctx, '#cfdde8', () => y, y + 1, 436, 441); // the sky through its "bottle opener" hole
  // Shanghai Tower: a twisting, tapering glass tower, the tallest of the three.
  shaft(ctx, 484, 106, CITY_BASE, (y) => 2 + (y - 106) * 0.072, '#a9c7da', '#86a7bd', (x, y) => ((x - Math.round((y - 106) * 0.06) + 400) % 6 === 0 ? '#d6e6f0' : null));
}

/** Beijing: Tiananmen Gate, the looping CCTV Headquarters and the round Temple of Heaven. */
function beijing(ctx: Ctx) {
  towers(ctx, [[408, 14, 170], [500, 14, 176]], '#8a99aa', '#6f7f92', '#adc3d6');
  // Tiananmen: a red wall with five gateways, a hall of red columns and a double yellow roof.
  land(ctx, '#b3302b', () => 210, CITY_BASE, 276, 372);
  [296, 310, 324, 338, 352].forEach((x, i) => land(ctx, '#3d2a24', () => (i === 2 ? 218 : 222), CITY_BASE, x - 3, x + 3));
  land(ctx, '#c9a227', () => 209, 211, 276, 372);
  land(ctx, '#b3302b', () => 196, 209, 288, 360);
  for (let x = 290; x < 360; x += 6) column(ctx, '#8f2420', x, 197, 209);
  eaves(ctx, 282, 367, 196, 4, '#e5b33a', '#c99a2a');
  land(ctx, '#b3302b', () => 186, 192, 296, 352);
  eaves(ctx, 290, 359, 186, 5, '#e5b33a', '#c99a2a');
  // CCTV Headquarters: two leaning towers joined at the top and the bottom into a loop.
  for (let y = 142; y < CITY_BASE; y++) {
    const u = (CITY_BASE - y) / (CITY_BASE - 142);
    const lx = Math.round(440 + u * 6);
    const rx = Math.round(488 - u * 6);
    land(ctx, '#6f7d8a', () => y, y + 1, lx, lx + 12);
    land(ctx, '#5c6976', () => y, y + 1, rx - 12, rx);
    if (y % 4 === 0) {
      land(ctx, '#9aa8b5', () => y, y + 1, lx + 2, lx + 10);
      land(ctx, '#9aa8b5', () => y, y + 1, rx - 10, rx - 2);
    }
  }
  land(ctx, '#6f7d8a', () => 140, 152, 446, 488);
  for (let x = 448; x < 486; x += 3) column(ctx, '#9aa8b5', x, 143, 150);
  land(ctx, '#6f7d8a', () => 222, CITY_BASE, 440, 488);
  // The Temple of Heaven: a round hall with three blue roofs on a white marble terrace.
  [[16, 228], [13, 224], [10, 220]].forEach(([half, top]) => land(ctx, '#f1ede6', () => top, top + 4, 550 - half, 550 + half + 1));
  land(ctx, '#a8322d', () => 200, 220, 541, 560);
  [[17, 200], [13, 188], [9, 176]].forEach(([half, base]) => {
    eaves(ctx, 550 - half, 550 + half + 1, base, 4, '#2f5fa8', '#244c88');
    if (base < 200) land(ctx, '#a8322d', () => base, base + 7, 550 - half + 4, 550 + half - 3);
  });
  dome(ctx, 550, 172, 3, GOLD, '#c99a2a');
}

/** Guangdong (Guangzhou and Shenzhen): the slender Canton Tower and the Ping An Finance Centre. */
function guangdong(ctx: Ctx) {
  towers(ctx, [[400, 14, 150], [418, 16, 162], [508, 14, 156], [524, 16, 140], [544, 16, 166], [562, 12, 176]], '#8796a8', '#6d7c8f', '#a9c0d4');
  // The Canton Tower: a twisted lattice, wide at the bottom and top and slim at its "waist".
  shaft(ctx, 330, 112, CITY_BASE, (y) => {
    const u = (y - 112) / (CITY_BASE - 112);
    return u < 0.55 ? 2.5 + 4 * (1 - u / 0.55) : 2.5 + 9 * ((u - 0.55) / 0.45);
  }, '#cfd8e0', '#9fb0bf', (x, y) => ((x + y) % 3 === 0 ? '#6f8597' : null));
  column(ctx, '#cfd8e0', 330, 104, 112);
  // The Ping An Finance Centre: a tall silver tower with ribs running up to a spire.
  shaft(ctx, 466, 110, CITY_BASE, (y) => 2 + (y - 110) * 0.07, '#c7d2dc', '#9fb0bf', (x) => (x % 3 === 0 ? '#aebdca' : null));
  column(ctx, '#c7d2dc', 466, 104, 110);
}

/** Mumbai: the Gateway of India, the red domes of the Taj Mahal Palace hotel and high-rises by the sea. */
function mumbai(ctx: Ctx) {
  towers(ctx, [[466, 14, 132], [482, 16, 150], [500, 14, 124], [532, 16, 146], [550, 14, 136], [566, 10, 158]], '#9aa7b3', '#7c8995', '#c3d2de');
  // The Gateway of India: a yellow basalt arch with four corner turrets.
  land(ctx, '#d8b77a', () => 186, CITY_BASE, 312, 354);
  land(ctx, '#3d2f22', () => 204, CITY_BASE, 326, 340);
  for (let x = 326; x < 340; x++) column(ctx, '#3d2f22', x, 199 + Math.abs(x - 332.5) * 0.7, 205);
  [314, 322, 344, 352].forEach((x) => {
    land(ctx, '#c9a668', () => 176, 186, x - 2, x + 2);
    dome(ctx, x, 176, 3, '#d8b77a', '#c29a5e');
  });
  land(ctx, '#c29a5e', () => 186, 188, 312, 354);
  // The Taj Mahal Palace hotel: pale walls, rows of arched windows and red domes.
  land(ctx, '#e9dcc4', () => 190, CITY_BASE, 362, 458);
  for (let y = 196; y < CITY_BASE - 4; y += 7) for (let x = 366; x < 456; x += 5) column(ctx, '#8a6a4a', x, y, y + 3);
  dome(ctx, 410, 190, 10, '#c2583a', '#9e4630');
  [372, 448].forEach((x) => dome(ctx, x, 190, 5, '#c2583a', '#9e4630'));
  [258, 302].forEach((x) => palm(ctx, x, 210));
}

/** Delhi: India Gate, the fluted Qutub Minar and the white petals of the Lotus Temple. */
function delhi(ctx: Ctx) {
  towers(ctx, [[536, 14, 168], [552, 16, 154], [568, 8, 176]], '#9aa7b3', '#7c8995', '#c3d2de');
  // India Gate: a tall sandstone arch.
  land(ctx, '#c9a27a', () => 166, CITY_BASE, 322, 358);
  land(ctx, '#4a3a2a', () => 192, CITY_BASE, 332, 348);
  for (let x = 332; x < 348; x++) column(ctx, '#4a3a2a', x, 184 + Math.abs(x - 339.5) * 0.9, 193);
  land(ctx, '#b48d66', () => 160, 166, 320, 360);
  dome(ctx, 340, 160, 6, '#c9a27a', '#b48d66');
  // Qutub Minar: a fluted red sandstone tower with balconies.
  shaft(ctx, 400, 120, CITY_BASE, (y) => 2.5 + (y - 120) * 0.04, '#b5583a', '#934530', (x) => ((x + 1) % 3 === 0 ? '#a14c33' : null));
  [200, 172, 148, 130].forEach((y) => land(ctx, '#e0b08a', () => y, y + 2, 393 - Math.round((y - 120) * 0.04), 408 + Math.round((y - 120) * 0.04)));
  dome(ctx, 400, 120, 3, '#e0b08a', '#c9946e');
  // The Lotus Temple: white marble petals opening on a terrace.
  land(ctx, '#e7ecef', () => 226, CITY_BASE, 428, 506);
  [[440, 12], [454, 22], [467, 30], [480, 22], [494, 12]].forEach(([x, h]) => {
    for (let dx = -9; dx <= 9; dx++) column(ctx, dx > 3 ? '#d5dde3' : '#f7f9fa', x + dx, 226 - h + Math.abs(dx) * (h / 10), 226);
  });
  [262, 302].forEach((x) => crown(ctx, x, 212, 8, '#4f8a3e', '#3b6e30'));
}

/** Tehran: Milad Tower and the white Azadi Tower below the snowy Alborz Mountains. */
function tehran(ctx: Ctx) {
  // The Alborz behind the city (only above the far-off towers).
  for (let x = 236; x < 576; x++) {
    const top = 126 + 16 * Math.sin(x / 47) + 6 * Math.sin(x / 13) + 2 * noise(Math.floor(x / 4));
    column(ctx, '#b4bfcc', x, top, 166);
    if (top < 138) column(ctx, '#f4f8fb', x, top, top + 6 + 3 * noise(Math.floor(x / 3) + 3));
  }
  towers(ctx, [[400, 14, 170], [528, 16, 164], [548, 14, 176]], '#9aa7b3', '#7c8995', '#c3d2de');
  // Milad Tower: a tall shaft with an eight-sided pod and a long antenna.
  shaft(ctx, 340, 150, CITY_BASE, (y) => 2.5 + (y - 150) * 0.05, '#d9dee3', '#b4bcc4');
  shaft(ctx, 340, 136, 150, (y) => 9 - Math.abs(y - 143) * 0.4, '#9aa7b5', '#7d8b9a', (x, y) => (y === 142 && x % 2 === 0 ? '#ffe08a' : null));
  for (let y = 108; y < 136; y++) column(ctx, y % 6 < 1 ? '#9aa7b5' : '#d9dee3', 340, y, y + 1);
  // The Azadi Tower: a white marble arch that rises into a tower.
  for (let y = 166; y < CITY_BASE; y++) {
    const spread = (y - 166) * 0.28;
    land(ctx, '#f1ede6', () => y, y + 1, Math.round(450 - spread - 6), Math.round(450 - spread * 0.2));
    land(ctx, '#ddd7cc', () => y, y + 1, Math.round(470 + spread * 0.2), Math.round(470 + spread + 6));
  }
  land(ctx, '#f1ede6', () => 150, 168, 446, 474);
  for (let x = 448; x < 472; x += 3) column(ctx, '#6fa8c9', x, 156, 158); // turquoise tiles
  land(ctx, '#ddd7cc', () => 146, 150, 450, 470);
}

/** Riyadh: the Kingdom Centre with its arched top, the Al Faisaliah Tower's golden ball, and date palms. */
function riyadh(ctx: Ctx) {
  towers(ctx, [[520, 14, 176], [540, 16, 168]], '#c7b69a', '#a99878', '#e3d6bd');
  land(ctx, '#d9c7a4', () => 212, CITY_BASE, 250, 300);
  land(ctx, '#cbb894', () => 206, CITY_BASE, 380, 420);
  // The Kingdom Centre: a tall tower whose top opens into a huge upside-down arch with a skybridge.
  for (let y = 114; y < CITY_BASE; y++) {
    const half = 7 + (y - 114) * 0.03;
    const gap = y < 152 ? Math.round(5.5 * Math.sqrt(Math.max(0, 1 - ((y - 114) / 38) ** 2))) : -1;
    for (let x = Math.round(340 - half); x <= 340 + half; x++) {
      if (Math.abs(x - 340) <= gap) continue;
      column(ctx, x > 340 + half * 0.35 ? '#6d8295' : y % 4 === 0 ? '#b3c6d4' : '#8fa6b8', x, y, y + 1);
    }
  }
  land(ctx, '#6d8295', () => 140, 142, 334, 347);
  // The Al Faisaliah Tower: a narrowing tower holding a golden ball, topped by a spire.
  shaft(ctx, 456, 134, CITY_BASE, (y) => 1 + (y - 134) * 0.1, '#a9b8c4', '#8797a5', (x, y) => ((x + y) % 5 === 0 ? '#cbd6df' : null));
  ball(ctx, 456, 152, 5, GOLD, '#c99a2a');
  column(ctx, '#a9b8c4', 456, 120, 134);
  [262, 296, 420, 496].forEach((x) => palm(ctx, x, 212));
}

/** Each city's skyline (no tower cranes: the landmarks fill that spot) and red warning lights. */
export const ASIA_SKYLINES = {
  tokyo: { draw: tokyo, crane: false, lights: [[414, 105], [346, 127]] as Array<[number, number]> },
  osaka: { draw: osaka, crane: false, lights: [[544, 145]] as Array<[number, number]> },
  seoul: { draw: seoul, crane: false, lights: [[490, 109], [344, 111]] as Array<[number, number]> },
  shanghai: { draw: shanghai, crane: false, lights: [[484, 105], [344, 111]] as Array<[number, number]> },
  beijing: { draw: beijing, crane: false, lights: [[467, 139]] as Array<[number, number]> },
  guangdong: { draw: guangdong, crane: false, lights: [[330, 103], [466, 103]] as Array<[number, number]> },
  mumbai: { draw: mumbai, crane: false, lights: [[506, 123]] as Array<[number, number]> },
  delhi: { draw: delhi, crane: false, lights: [[559, 153]] as Array<[number, number]> },
  tehran: { draw: tehran, crane: false, lights: [[340, 107]] as Array<[number, number]> },
  riyadh: { draw: riyadh, crane: false, lights: [[340, 113], [456, 119]] as Array<[number, number]> },
};
