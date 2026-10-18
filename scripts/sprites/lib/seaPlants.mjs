// Southeast Asian plants (V48): 25x25 or 32x32.
import { Sprite, darker } from './canvas.mjs';

// plants

export function oilPalm() {
  const s = new Sprite(32);
  const trunk = '#6b4a2b', stub = '#4f3620', frond = '#2f6b2a', frond2 = '#3f8a35';
  s.rect(14, 13, 4, 16, trunk);
  for (let y = 15; y < 28; y += 3) s.line(14, y, 17, y + 1, stub, true); // old frond bases
  for (const [deg, len] of [[-170, 13], [-145, 12], [-118, 10], [-90, 9], [-62, 10], [-35, 12], [-10, 13], [160, 9], [20, 9]]) {
    const a = (deg * Math.PI) / 180;
    for (let j = 1; j <= len; j++) {
      const x = 16 + Math.cos(a) * j;
      const y = 11 + Math.sin(a) * j + (j * j) / (len * 2.2);
      s.set(x, y, j % 3 === 0 ? frond2 : frond);
      if (j > 2 && j % 2 === 0) s.set(x, y + 1, frond2);
    }
  }
  s.ell(16, 13, 2.5, 2, '#d2491f'); // bunch of red-orange fruit
  s.dot(15, 12, '#f08a3a');
  return s.finish();
}

export function rafflesia() {
  const s = new Sprite(25);
  const petal = '#b8322a', spot = '#f2d6cf', centre = '#7a1f1c';
  s.line(1, 22, 23, 22, '#6b4a2b'); // the vine it grows on
  for (const [x, y] of [[12, 12], [6, 15], [18, 15], [8, 20], [16, 20]]) s.ell(x, y, 4, 3, petal); // five petals
  for (const [x, y] of [[11, 11], [13, 12], [5, 15], [7, 14], [17, 14], [19, 16], [7, 20], [9, 19], [15, 19], [17, 21]]) s.dot(x, y, spot);
  s.ell(12, 17, 4, 2.5, centre); // the deep cup in the middle
  s.ell(12, 16.5, 2.5, 1.2, '#4a1210');
  return s.finish();
}

export function teak() {
  const s = new Sprite(32);
  const trunk = '#8a6a4a', leaf = '#5a8a3a', leaf2 = '#4a7a30', bloom = '#efe7c9';
  s.rect(15, 14, 3, 15, trunk);
  for (const [x, y, rx, ry, c] of [[16, 12, 11, 6, leaf2], [9, 14, 6, 4, leaf], [23, 14, 6, 4, leaf], [16, 8, 8, 4, leaf], [11, 10, 4, 3, leaf2], [21, 10, 4, 3, leaf2]]) s.ell(x, y, rx, ry, c);
  for (const [x, y] of [[13, 4], [16, 3], [19, 4], [11, 6], [21, 6]]) { // sprays of small pale flowers on top
    s.dot(x, y, bloom);
    s.dot(x, y + 1, bloom);
  }
  for (const [x, y] of [[8, 13], [24, 13], [15, 11]]) s.line(x, y, x + 3, y + 1, darker(leaf, 0.25), true); // veins of the huge leaves
  return s.finish();
}

export function mangosteen() {
  const s = new Sprite(32);
  const trunk = '#6b4a2b', leaf = '#2f5f34', leaf2 = '#3f7442', fruit = '#5b1f4a', cap = '#4f8a3c';
  s.rect(15, 19, 3, 10, trunk);
  s.ell(16, 12, 11, 9, leaf);
  s.ell(13, 9, 5, 4, leaf2);
  s.ell(20, 13, 5, 4, leaf2);
  for (const [x, y] of [[9, 14], [14, 17], [21, 17], [24, 11], [17, 7], [11, 9]]) {
    s.ell(x, y, 1.5, 1.5, fruit);
    s.dot(x, y - 2, cap);
  }
  return s.finish();
}

export function nutmeg() {
  const s = new Sprite(32);
  const trunk = '#6b4a2b', leaf = '#2f6b3a', leaf2 = '#3d7f45', fruit = '#e9c46a', mace = '#c0392b';
  s.rect(15, 18, 3, 11, trunk);
  for (const [x, y, rx, ry, c] of [[16, 13, 9, 7, leaf], [16, 7, 6, 5, leaf2], [10, 15, 4, 4, leaf2], [22, 15, 4, 4, leaf2]]) s.ell(x, y, rx, ry, c);
  for (const [x, y] of [[10, 13], [20, 10], [22, 17], [14, 17], [16, 6]]) { // fruits split open on the red mace
    s.ell(x, y, 1.5, 1.5, fruit);
    s.dot(x, y, mace);
  }
  return s.finish();
}

export function clove() {
  const s = new Sprite(32);
  const trunk = '#7a5230', leaf = '#3f7d3a', leaf2 = '#2f6a34', bud = '#d9534f';
  s.rect(15, 20, 3, 9, trunk);
  for (const [x, y, rx, ry, c] of [[16, 16, 8, 5, leaf2], [16, 11, 7, 5, leaf], [16, 6, 5, 4, leaf2], [16, 3, 3, 2, leaf]]) s.ell(x, y, rx, ry, c); // a tall cone of leaves
  for (const [x, y] of [[10, 15], [22, 15], [12, 10], [20, 10], [14, 5], [18, 6], [16, 18]]) { // clusters of pink-red buds
    s.dot(x, y, bud);
    s.dot(x + 1, y, bud);
    s.dot(x, y - 1, '#f08a7a');
  }
  return s.finish();
}

export function cocoa() {
  const s = new Sprite(25);
  const trunk = '#6b4a2b', leaf = '#3d7f45', leaf2 = '#2f6b3a';
  s.rect(11, 8, 3, 15, trunk);
  for (const [x, y, rx, ry, c] of [[12, 6, 9, 5, leaf2], [7, 8, 4, 3, leaf], [18, 8, 4, 3, leaf], [12, 3, 5, 3, leaf]]) s.ell(x, y, rx, ry, c);
  // big ridged pods growing straight from the trunk
  for (const [x, y, c] of [[9, 14, '#d98a2b'], [15, 13, '#a63d2b'], [9, 19, '#c9a12b'], [15, 18, '#d98a2b']]) {
    s.ell(x, y, 1.5, 2.5, c);
    s.dot(x, y, darker(c, 0.25));
  }
  return s.finish();
}

/** Banana-family plant: a stem of rolled leaves with long leaves arching out. */
export function bananaPlant(leaf, withFruit) {
  const s = new Sprite(25);
  const stem = '#6a9a3a';
  s.rect(11, 9, 3, 13, stem);
  for (const [x1, y1] of [[1, 6], [3, 1], [12, 0], [21, 1], [23, 7], [2, 12], [22, 13]]) {
    s.line(12, 9, x1, y1, leaf);
    s.line(12, 10, x1 + (x1 < 12 ? 1 : -1), y1 + 1, darker(leaf, 0.12));
  }
  if (withFruit) {
    for (const [x, y] of [[15, 11], [16, 12], [15, 13], [16, 14], [17, 13], [15, 15]]) s.dot(x, y, '#f2d23c');
    s.ell(16, 17, 1, 1.5, '#7a2a4a'); // purple flower bud
  }
  return s.finish();
}
export const abaca = () => bananaPlant('#4f9a3a', false);
export const banana = () => bananaPlant('#6bbf4a', true);

export function sugarPalm() {
  const s = new Sprite(32);
  const trunk = '#4a4440', leaf = '#3f7d4a', leaf2 = '#5a9a5a';
  s.rect(15, 9, 2, 20, trunk);
  s.rect(14, 26, 4, 3, trunk);
  for (let i = 0; i < 16; i++) { // a round crown of fan-shaped leaves
    const a = (i / 16) * Math.PI * 2;
    s.line(16, 7, 16 + Math.cos(a) * 7, 7 + Math.sin(a) * 5, i % 2 ? leaf : leaf2);
  }
  s.ell(16, 10, 2, 1.5, '#2b2420'); // dark fruit
  return s.finish();
}

export function orchid() {
  const s = new Sprite(25);
  const leaf = '#3d8a45', petal = '#c45ac9', lip = '#f7e8fa';
  s.ell(9, 20, 5, 2, leaf); // broad leaves at the base
  s.ell(15, 21, 5, 1.8, darker(leaf, 0.1));
  s.line(12, 19, 12, 9, '#5a7a3a'); // arching flower stem
  s.line(12, 9, 18, 5, '#5a7a3a');
  for (const [x, y] of [[11, 11], [14, 7], [17, 5], [20, 7], [12, 15]]) {
    s.ell(x, y, 1.5, 1.3, petal);
    s.dot(x, y, lip);
  }
  return s.finish();
}

export function cinnamon() {
  const s = new Sprite(25);
  const trunk = '#8a4b2b', leaf = '#2f6b3a', young = '#d9634a';
  s.rect(11, 12, 3, 11, trunk);
  for (const [x, y, rx, ry] of [[12, 8, 9, 6], [7, 11, 4, 3], [17, 11, 4, 3]]) s.ell(x, y, rx, ry, leaf);
  for (const [x, y] of [[8, 5], [15, 4], [18, 9], [6, 10], [12, 3]]) { // reddish new leaves at the tips
    s.dot(x, y, young);
    s.dot(x + 1, y, young);
  }
  s.rect(3, 21, 5, 1, '#a0602f'); // rolled sticks of bark drying on the ground
  s.rect(16, 21, 5, 1, '#a0602f');
  return s.finish();
}
