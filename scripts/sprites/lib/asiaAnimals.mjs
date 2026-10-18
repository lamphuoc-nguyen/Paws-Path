// Animals of the rest of Asia (V52): 32x32, facing left, standing on row 28 like the others.
import { Sprite, darker } from './canvas.mjs';
import { quad } from './europeAnimals.mjs';
import { water } from './seaAnimals.mjs';

const EYE = '#1d1d1f';

export function giantPanda() {
  const white = '#f2f0ea', black = '#26262c';
  const s = quad({ coat: white, far: '#1d1d22', legs: black, body: [17, 18, 10, 6.5], legTop: 21, head: [6, 15, 5, 4.5], neck: false });
  s.rect(10, 13, 5, 9, black); // black band over the shoulders into the front legs
  s.ell(3, 11, 1.6, 1.6, black); // round black ears
  s.ell(9, 11, 1.6, 1.6, black);
  s.ell(4, 15, 1.6, 1.3, black); // eye patch
  s.dot(4, 15, '#ffffff');
  s.dot(1, 17, black); // nose
  s.dot(28, 16, white); // stubby tail
  return s.finish();
}

export function redPanda() {
  const rust = '#b5532a', dark = '#2a1e1a', cream = '#f2ede4';
  const s = quad({ coat: rust, far: dark, legs: dark, body: [16, 19, 8, 5], legTop: 22, head: [6, 16, 4, 3.5], neck: false });
  for (let i = 0; i < 9; i++) s.rect(Math.round(23 + i * 0.7), 19 - i, 3, 1, i % 2 ? '#e9c08a' : '#8a3a1a'); // bushy ringed tail
  s.rect(3, 12, 2, 2, rust); // ears with pale rims
  s.rect(7, 12, 2, 2, rust);
  s.dot(3, 12, cream);
  s.dot(8, 12, cream);
  s.dot(3, 17, cream); // white cheek and brow marks
  s.dot(5, 14, cream);
  s.dot(4, 15, EYE);
  s.dot(2, 17, EYE);
  return s.finish();
}

export function snowLeopard() {
  const coat = '#d6d3c9', spot = '#55555c';
  const s = quad({ coat, body: [16, 19, 9, 5], legTop: 22, head: [6, 16, 4, 3.5] });
  for (let i = 0; i < 9; i++) s.rect(24 + i * 0.6, 20 - i * 1.1, 3, 2, coat); // a very long, thick tail curling up
  for (const [x, y] of [[12, 16], [15, 15], [18, 16], [21, 15], [13, 19], [17, 20], [21, 19], [24, 17], [27, 13], [29, 10], [10, 22], [23, 23]]) s.dot(x, y, spot);
  s.dot(4, 12, coat); // small round ears
  s.dot(8, 12, coat);
  s.dot(4, 15, '#8fb0a0'); // pale eye
  s.dot(2, 17, '#c98a8a');
  return s.finish();
}

export function yak() {
  const fur = '#2f2824', horn = '#ece6da';
  const s = quad({ coat: fur, body: [18, 17, 10, 6], legTop: 21, head: [5, 17, 4, 3.5], neck: false });
  s.ell(14, 11, 5, 3, fur); // shoulder hump
  for (let x = 9; x < 28; x += 2) s.line(x, 22, x, 24, '#3d332c'); // long fringe of hair
  s.line(3, 14, 1, 11, horn); // horns
  s.line(7, 14, 9, 11, horn);
  s.rect(1, 18, 2, 2, '#4a3a32'); // muzzle
  s.dot(4, 16, '#8a7a6a');
  s.line(28, 15, 29, 22, fur); // tail
  return s.finish();
}

/** A camel facing left, with one or two humps. */
function camel(coat, humps) {
  const s = new Sprite(32);
  const far = darker(coat, 0.25);
  s.rect(13, 18, 2, 10, far);
  s.rect(24, 18, 2, 10, far);
  s.ell(19, 15, 9, 4, coat);
  if (humps === 2) {
    s.ell(15, 10, 3, 3, coat);
    s.ell(23, 10, 3, 3, coat);
  } else s.ell(19, 9, 5, 4, coat);
  s.rect(11, 18, 2, 10, coat);
  s.rect(26, 18, 2, 10, coat);
  s.line(11, 15, 6, 9, coat); // long neck
  s.line(12, 15, 7, 9, coat);
  s.ell(5, 8, 3, 2, coat);
  s.rect(1, 8, 3, 2, coat); // muzzle
  s.dot(4, 7, EYE);
  s.line(28, 14, 29, 19, coat); // tail
  return s;
}

export function bactrianCamel() {
  const s = camel('#a9824f', 2);
  for (const [x, y] of [[14, 7], [16, 7], [22, 7], [24, 7], [8, 11], [7, 12]]) s.dot(x, y, '#7a5a34'); // shaggy winter wool
  return s.finish();
}

export const dromedary = () => camel('#d1a86a', 1).finish();

export function takhi() {
  const dun = '#c9a26a', dark = '#3a2a1e';
  const s = quad({ coat: dun, far: dark, legs: dark, body: [18, 16, 9, 5], legTop: 19, head: [5, 11, 3, 3] });
  s.ell(18, 19, 6, 1.5, '#e3cfa4'); // pale belly
  s.rect(1, 11, 3, 3, dun);
  s.rect(1, 12, 3, 2, '#efe2c6'); // pale "mealy" muzzle
  s.dot(1, 12, '#2a2a2a');
  s.line(6, 7, 11, 13, dark); // short, upright dark mane
  s.line(7, 7, 12, 13, dark);
  s.dot(5, 10, EYE);
  s.line(27, 14, 29, 23, dark); // dark tail
  return s.finish();
}

export function snowMonkey() {
  const fur = '#a39484', face = '#d9606a';
  const s = new Sprite(32);
  s.ell(17, 20, 8, 7, fur); // sitting body
  s.ell(12, 26, 4, 2, fur);
  s.ell(23, 26, 4, 2, fur);
  s.line(10, 16, 8, 23, fur); // arm
  s.line(11, 16, 9, 23, fur);
  s.ell(12, 10, 5, 5, fur); // thick-furred head
  s.ell(10, 11, 3, 3, face); // red face
  s.dot(9, 10, EYE);
  s.dot(11, 10, EYE);
  s.rect(9, 5, 6, 1, '#ffffff'); // snow on its head
  s.dot(26, 23, fur); // short tail
  return s.finish();
}

export function redCrownedCrane() {
  const s = new Sprite(32);
  const white = '#f4f2ec', black = '#26262c', leg = '#3a3a40';
  s.line(15, 19, 15, 27, leg);
  s.line(18, 19, 18, 27, leg);
  s.ell(17, 14, 6, 4.5, white);
  s.ell(23, 15, 3.5, 3, black); // black "bustle" of inner wing feathers
  s.line(12, 12, 10, 5, black); // black neck
  s.line(13, 12, 11, 5, black);
  s.ell(10, 4, 2.5, 2, white);
  s.dot(10, 2, '#d63a3a'); // the red crown
  s.dot(11, 2, '#d63a3a');
  s.line(8, 4, 4, 6, '#a9a36a'); // long beak
  s.dot(9, 4, EYE);
  return s.finish();
}

export function peacock() {
  const s = new Sprite(32);
  const blue = '#1f5fbf', green = '#2f8a4a';
  for (let x = 16; x < 32; x++) { // the long green train trailing behind
    const half = 2 + (x - 16) * 0.35;
    for (let y = Math.round(21 - half); y <= 21 + half; y++) s.set(x, y, (x + y) % 3 ? green : '#3f9a5a');
  }
  for (const [x, y] of [[20, 20], [24, 17], [24, 23], [28, 15], [28, 21], [29, 26]]) {
    s.dot(x, y, '#1f3f8f'); // the "eyes" on the train
    s.dot(x + 1, y, '#e8b923');
  }
  s.line(11, 22, 11, 27, '#8a7a6a');
  s.line(13, 22, 13, 27, '#8a7a6a');
  s.ell(13, 18, 5, 4, blue);
  s.line(10, 16, 8, 8, blue);
  s.line(11, 16, 9, 8, blue);
  s.ell(8, 7, 2, 2, blue);
  for (const x of [7, 8, 9]) s.line(x, 5, x, 3, blue); // crest
  s.dot(5, 7, '#c9b48a');
  s.dot(8, 7, '#ffffff');
  return s.finish();
}

export function indianRhino() {
  const grey = '#7d7f86', fold = darker(grey, 0.25);
  const s = quad({ coat: grey, body: [18, 18, 10, 6], legTop: 21, head: [5, 18, 4.5, 3.5], neck: false });
  s.line(2, 16, 1, 12, '#cfc6b8'); // one horn
  s.line(3, 16, 2, 13, '#cfc6b8');
  s.line(11, 13, 11, 23, fold); // armour-like folds of skin
  s.line(23, 13, 23, 23, fold);
  for (const [x, y] of [[25, 15], [26, 18], [24, 20], [14, 20]]) s.dot(x, y, '#9a9ca2'); // studs
  s.dot(7, 13, grey);
  s.dot(8, 13, grey);
  s.dot(5, 17, EYE);
  s.line(28, 17, 29, 21, grey);
  return s.finish();
}

export function gharial() {
  const s = new Sprite(32);
  water(s, 25);
  const olive = '#6f7a4a', dark = '#5a6338';
  s.ell(19, 22, 10, 3, olive);
  s.ell(10, 21, 2.5, 2, olive);
  s.rect(1, 22, 9, 2, olive); // the long, thin snout
  s.ell(2, 21, 1.5, 1.2, dark); // the pot-shaped knob of a male
  for (let x = 2; x < 9; x += 2) s.dot(x, 24, '#efe9dc'); // teeth
  for (let x = 13; x < 27; x += 3) s.dot(x, 19, dark); // ridges along the back
  s.line(28, 22, 31, 24, olive);
  s.rect(12, 24, 2, 1, olive);
  s.rect(23, 24, 2, 1, olive);
  s.dot(10, 19, '#e8d27a');
  return s.finish();
}

export function riverDolphin() {
  const s = new Sprite(32);
  water(s, 24);
  for (let x = 5; x < 27; x++) { // arching up out of the muddy river
    const y = 18 - 5 * Math.sin(((x - 5) / 22) * Math.PI);
    const h = 3.4 * Math.sin(((x - 4) / 24) * Math.PI) + 0.8;
    for (let dy = -h; dy <= h; dy++) s.set(x, y + dy, dy < -h / 3 ? '#8f8584' : dy > h / 3 ? '#e3cfcf' : '#b8a9a6');
  }
  s.line(0, 17, 5, 17, '#a8999a'); // long, thin beak
  s.line(1, 18, 5, 18, '#a8999a');
  s.line(26, 18, 29, 15, '#a8999a'); // tail flukes
  s.line(26, 18, 29, 21, '#a8999a');
  s.dot(7, 15, EYE);
  return s.finish();
}

export function asiaticLion() {
  const tawny = '#c9973f', mane = '#8a5a2a';
  const s = quad({ coat: tawny, body: [18, 17, 9, 5], legTop: 20, head: [6, 14, 4, 3.5] });
  s.ell(8, 14, 4.5, 5, mane); // short mane
  s.ell(5, 14, 3, 3, tawny);
  s.rect(1, 15, 3, 2, '#e3c08a');
  s.dot(1, 15, '#3a2a2a');
  s.dot(4, 13, '#3a2a1a');
  s.line(12, 22, 22, 22, darker(tawny, 0.15)); // the fold of skin along the belly
  s.line(26, 15, 30, 20, tawny);
  s.ell(30, 21, 1.2, 1.5, mane);
  return s.finish();
}

export function arabianOryx() {
  const white = '#ece8de', mark = '#4a3a32';
  const s = quad({ coat: white, legs: white, body: [18, 18, 9, 5], legTop: 21, head: [6, 14, 3.5, 3] });
  s.rect(10, 23, 3, 2, mark); // dark leg bands
  s.rect(23, 23, 3, 2, mark);
  s.line(5, 12, 5, 16, mark); // dark face mask
  s.dot(3, 15, mark);
  s.line(6, 11, 15, 2, '#3a3030'); // long, straight horns
  s.line(7, 11, 16, 3, '#3a3030');
  s.line(26, 16, 28, 21, mark);
  return s.finish();
}

export function saiga() {
  const coat = '#c9ac7a';
  const s = quad({ coat, body: [18, 18, 8, 4.5], legTop: 21, head: [6, 15, 3.5, 3] });
  s.ell(18, 21, 6, 1.5, '#f1ead8'); // white belly
  s.ell(3, 17, 2.5, 2, coat); // the big, drooping nose
  s.dot(2, 18, '#3a2a2a');
  s.line(6, 12, 5, 8, '#e6d29a'); // short, pale amber horns
  s.line(8, 12, 8, 8, '#e6d29a');
  s.dot(6, 14, EYE);
  return s.finish();
}

export function markhor() {
  const coat = '#9a8a72', beard = '#e8e1d2', horn = '#5a4a3a';
  const s = quad({ coat, body: [18, 18, 9, 5], legTop: 21, head: [6, 14, 3.5, 3] });
  s.rect(4, 16, 3, 6, beard); // a long white beard and neck ruff
  s.rect(8, 15, 4, 7, beard);
  for (let i = 0; i < 10; i++) { // corkscrew horns twisting up
    const wiggle = i % 2 ? 1 : -1;
    s.dot(6 + i * 0.3 + wiggle, 11 - i, horn);
    s.dot(9 + i * 0.4 + wiggle, 11 - i, horn);
  }
  s.dot(5, 13, EYE);
  return s.finish();
}

/** A fish swimming left over a strip of water: body colours from the back down to the belly. */
function fish(back, side, belly, { len = 24, depth = 3, x0 = 3 } = {}) {
  const s = new Sprite(32);
  water(s, 26);
  for (let x = x0; x < x0 + len; x++) {
    const h = depth * Math.sin(((x - x0 + 1) / (len + 1)) * Math.PI) + 0.6;
    for (let dy = -h; dy <= h; dy++) s.set(x, 18 + dy, dy < -h / 3 ? back : dy > h / 3 ? belly : side);
  }
  return s;
}

export function sturgeon() {
  const s = fish('#5f6b72', '#8f9aa1', '#d8dde0', { len: 24, depth: 2.6, x0: 2 });
  s.rect(0, 18, 2, 1, '#5f6b72'); // pointed snout
  for (let x = 6; x < 24; x += 3) s.dot(x, 16, '#e6ebee'); // bony plates along the back
  s.dot(4, 21, '#5f6b72'); // whiskers under the snout
  s.dot(6, 21, '#5f6b72');
  s.line(26, 18, 31, 12, '#5f6b72'); // shark-like tail, longer on top
  s.line(26, 18, 29, 21, '#5f6b72');
  s.dot(4, 17, EYE);
  return s.finish();
}

export function koi() {
  const s = fish('#f4f1ea', '#f4f1ea', '#f4f1ea', { len: 22, depth: 3.4, x0: 4 });
  for (const [x, y, rx, ry] of [[9, 16, 3, 1.5], [17, 17, 3.5, 2], [23, 18, 2, 1.5]]) s.ell(x, y, rx, ry, '#e2572a'); // red-orange patches
  for (const [x, y] of [[13, 19], [20, 16]]) s.dot(x, y, '#1d1d1f');
  s.line(26, 18, 30, 14, '#f4f1ea'); // flowing tail
  s.line(26, 18, 30, 22, '#f4f1ea');
  s.line(5, 20, 3, 22, '#e2572a'); // whiskers
  s.dot(6, 17, EYE);
  return s.finish();
}

export function blueWhale() {
  const s = new Sprite(32);
  water(s, 22);
  const blue = '#5f7f9a';
  s.ell(15, 21, 14, 4, blue);
  s.ell(14, 23, 11, 1.5, '#9fb4c4'); // paler throat grooves
  for (const [x, y] of [[8, 19], [13, 18], [19, 19], [23, 18], [11, 20]]) s.dot(x, y, '#8aa3b8'); // mottled spots
  s.line(24, 18, 25, 16, blue); // tiny dorsal fin
  s.line(28, 20, 31, 17, blue); // tail flukes
  s.line(28, 21, 31, 23, blue);
  for (const [x, y] of [[4, 11], [7, 10], [10, 11]]) s.line(7, 16, x, y, '#e6f4fb', true); // spout from the blowhole
  s.dot(4, 20, EYE);
  return s.finish();
}

export function hilsa() {
  const s = fish('#6f8aa0', '#c9d6df', '#eef2f5', { len: 23, depth: 4, x0: 3 });
  s.dot(9, 17, '#3a4a5a'); // dark spot behind the gills
  s.line(6, 16, 6, 20, '#9fb4c4', true); // gill line
  s.line(25, 18, 30, 13, '#c9d6df'); // deeply forked tail
  s.line(25, 18, 30, 23, '#c9d6df');
  s.dot(4, 17, EYE);
  return s.finish();
}

export function silkworm() {
  const s = new Sprite(32);
  s.ell(16, 25, 13, 3.5, '#5f9a3a'); // a mulberry leaf
  s.line(4, 25, 28, 25, '#4a7a2e', true);
  for (let x = 7; x < 22; x += 3) s.ell(x, 20, 2, 2, '#efe9dc'); // pale segmented body
  for (let x = 8; x < 22; x += 3) s.dot(x, 18, '#d9d2c2');
  s.ell(5, 20, 2.2, 2.2, '#e3dccb');
  s.dot(4, 19, EYE);
  s.ell(26, 18, 3, 2, '#fbfaf6'); // a silk cocoon
  s.line(24, 18, 28, 18, '#e6e1d4', true);
  return s.finish();
}
