// Generates the HUD pixel-art sprites in public/ui/pixel at native resolution.
// Run from frontend-app: npm i -D sharp && node scripts/generate-pixel-ui.cjs
const sharp = require('sharp');
const OUT = require('path').join(__dirname, '../public/ui/pixel/');
const PAL = {
  K: [27, 21, 48], G: [242, 179, 61], g: [176, 106, 31], Y: [255, 226, 138],
  N: [42, 53, 97], n: [30, 38, 71], B: [61, 74, 125],
  P: [232, 70, 110], p: [168, 40, 79], Q: [255, 138, 165],
  R: [232, 70, 110], T: [110, 195, 192], t: [62, 140, 150], D: [18, 15, 36],
};
async function save(name, w, h, fn, previewScale = 8) {
  const buf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = fn(x, y); const i = (y * w + x) * 4;
    if (c && c !== '.') { const [r, g, b] = PAL[c]; buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = 255; }
  }
  const img = sharp(buf, { raw: { width: w, height: h, channels: 4 } });
  await img.clone().png({ compressionLevel: 9 }).toFile(OUT + name + '.png');
}

// 24x24 panel, 9-slice at 8px: outline, bevelled gold rim, navy fill, gold corner plates with a gem.
function panel(gem) {
  return (x, y) => {
    const W = 24, d = Math.min(x, y, W - 1 - x, W - 1 - y);
    const corner = (x < 7 || x > 16) && (y < 7 || y > 16);
    if (corner) {
      const u = x < 7 ? x : 23 - x, v = y < 7 ? y : 23 - y;
      if (u === 0 || v === 0 || u === 6 || v === 6) return 'K';
      if ((u === 3 && v === 3)) return gem;
      if ((u === 2 && v === 3) || (u === 3 && v === 2)) return gem === 'R' ? 'Q' : 'T';
      if ((u === 4 && v === 3) || (u === 3 && v === 4)) return gem === 'R' ? 'p' : 't';
      if (u === 1 || v === 1) return 'Y';
      if (u === 5 || v === 5) return 'g';
      return 'G';
    }
    if (d === 0) return 'K';
    if (d === 1) return (y < 12 && y === 1) || (x === 1 && x < 12) ? 'Y' : 'G';
    if (d === 2) return 'g';
    if (d === 3) return 'K';
    if (d === 4) return 'B';
    return 'N';
  };
}

// 24x12 ribbon, 3-slice at 7px: swallowtail ends, highlight/shadow rows.
function ribbon(x, y) {
  const W = 24;
  const u = x < 12 ? x : W - 1 - x;            // distance from nearest end
  if (y === 0 || y === 11) return u >= 2 ? 'K' : '.';
  const depth = 3 - Math.floor(Math.abs(y - 5.5)); // notch depth at this row
  if ((y === 1 || y === 10) && u < 1) return '.';
  if (u < depth) return '.';
  if (u === depth || u === 1 && depth < 1) return 'K';
  if (u <= 4) return y < 5 ? 'P' : 'p';         // pink swallowtail
  if (u === 5) return 'K';                      // fold line
  if (y === 1) return 'K';
  if (y === 10) return 'K';
  if (y === 2) return 'G';                      // gold trim
  if (y === 9) return 'g';
  if (y === 3) return 'B';
  return 'N';                                   // navy band keeps every title effect readable
}

// 16x10 bar frame, 3-slice at 5px: gold rim with clipped corners, dark track.
function bar(x, y) {
  const W = 16, H = 10;
  const cx = Math.min(x, W - 1 - x), cy = Math.min(y, H - 1 - y);
  if (cx === 0 && cy === 0) return '.';
  const d = Math.min(cx, cy);
  if (d === 0 || (cx === 1 && cy === 1)) return 'K';
  if (d === 1) return y === 1 ? 'Y' : 'G';
  if (d === 2) return 'K';
  return 'D';
}

// 15x15 octagonal level badge.
function badge(x, y) {
  const c = 7, ax = Math.abs(x - c), ay = Math.abs(y - c);
  const r = Math.max(ax, ay) + Math.floor((Math.min(ax, ay)) / 2);
  if (r > 7 || ax + ay > 10) return '.';
  if (r === 7 || ax + ay === 10) return 'K';
  if (r === 6 || ax + ay === 9) return (y < c) ? 'Y' : 'g';
  if (y < c - 2) return 'Y';
  return 'G';
}

(async () => {
  await save('panel', 24, 24, panel('R'));
  await save('portrait', 24, 24, panel('T'));
  await save('ribbon', 24, 12, ribbon);
  await save('bar', 16, 10, bar);
  await save('badge', 15, 15, badge);
  console.log('done');
})();
