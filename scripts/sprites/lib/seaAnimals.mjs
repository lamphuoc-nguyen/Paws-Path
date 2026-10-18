// Southeast Asian animals (V48): 32x32, standing on row 28.
import { Sprite, darker } from './canvas.mjs';
import { primate } from './vietnam.mjs';

// ── Southeast Asia (V48): animals 32x32 standing on row 28, plants 25 or 32, minerals 16 ─────────

/** A strip of water along the bottom, for animals that live in it. */
export function water(s, top = 26) {
  s.rect(0, top, s.w, s.h - top, '#4ea4d6');
  for (let x = 1; x < s.w; x += 5) s.dot(x, top, '#bfe8f8');
  for (let x = 3; x < s.w; x += 7) s.dot(x, top + 2, '#8fd0f0');
}

/** A horizontal branch for perching birds. */
export function branch(s, x0, x1, y) {
  s.rect(x0, y, x1 - x0, 2, '#6b4a2b');
  s.dot(x0 + 3, y - 1, '#4f8a3c');
  s.dot(x1 - 4, y - 1, '#4f8a3c');
}

export const orangutan = () => {
  const s = primate({ fur: '#c4561f', head: '#b84c1a', face: '#7a5440', hands: '#4a2c1e', thighs: '#b84c1a', tail: null });
  // shaggy hair hanging from the long arms
  for (const [x, y] of [[9, 17], [9, 19], [23, 17], [23, 19], [12, 24], [20, 24]]) s.set(x, y, '#d9692b');
  return s;
};

export const proboscisMonkey = () => {
  const s = primate({ fur: '#c98a4b', head: '#b5562b', face: '#e7a77a', arms: '#ddd8cc', thighs: '#ddd8cc', shins: '#ddd8cc', tail: '#efebe2' });
  // a big, floppy nose over the mouth, and a round belly
  s.set(16, 11, '#d98e64', true);
  s.set(15, 12, '#d98e64', true);
  s.set(16, 12, '#c97a52', true);
  s.set(17, 12, '#d98e64', true);
  s.set(16, 13, '#d98e64', true);
  return s;
};

export function tarsier() {
  const s = new Sprite(32);
  const fur = '#a48c72', dark = '#7d6852', eye = '#e8a33a';
  s.rect(21, 2, 3, 27, '#6b4a2b'); // the trunk it clings to
  s.dot(22, 8, '#4f8a3c');
  s.line(14, 22, 13, 28, dark); // thin tail hanging down
  s.ell(16, 19, 4, 5, fur); // body
  s.ell(17, 24, 3, 2.5, dark); // folded legs
  s.ell(15, 11, 5, 4.5, fur); // big round head
  s.dot(11, 6, fur); // ears
  s.dot(19, 6, fur);
  s.ell(13, 11, 2, 2, eye); // huge eyes
  s.ell(18, 11, 2, 2, eye);
  s.dot(13, 11, '#111111');
  s.dot(18, 11, '#111111');
  s.dot(15, 13, '#5a4636');
  for (const y of [16, 22, 25]) s.rect(19, y, 2, 1, '#e3c8a8'); // long fingers gripping the trunk
  return s.finish();
}

export function philippineEagle() {
  const s = new Sprite(32);
  const brown = '#6b4a2e', wing = '#4f3622', cream = '#efe6d2', beak = '#8ea2b5';
  branch(s, 4, 28, 26);
  s.rect(18, 22, 4, 8, '#5a3d26'); // tail below the branch
  s.ell(17, 17, 6, 8, brown); // body
  s.ell(15, 19, 3.5, 6, cream); // pale belly
  s.ell(20, 16, 4.5, 7, wing); // folded wing
  s.ell(13, 9, 4.5, 4, cream); // head
  // shaggy crest of long feathers sticking out at the back of the head
  for (const [x, y] of [[13, 5], [14, 4], [15, 4], [16, 5], [17, 5], [17, 6], [18, 7], [16, 3], [18, 5], [12, 5]]) s.set(x, y, x > 15 ? brown : '#c9b48f');
  s.rect(7, 9, 3, 3, beak); // big hooked beak
  s.dot(7, 12, darker(beak, 0.4));
  s.dot(11, 8, '#3b6aa0'); // blue-grey eye
  for (const x of [14, 18]) s.rect(x, 25, 2, 1, '#e8c23a'); // yellow feet
  return s.finish();
}

export function tapir() {
  const s = new Sprite(32);
  const black = '#26262c', white = '#ece9e2', far = '#18181c';
  s.rect(12, 20, 2, 8, far); // far legs
  s.rect(22, 20, 2, 8, far);
  s.ell(17, 16, 10, 6, black); // body
  s.ell(18, 15.5, 5.5, 5.5, white); // white saddle
  s.rect(9, 19, 3, 9, black); // near legs
  s.rect(24, 19, 3, 9, black);
  s.ell(6, 14, 4, 3.5, black); // head
  s.rect(1, 15, 3, 2, black); // short trunk
  s.dot(1, 17, black);
  s.dot(8, 10, black); // ear with a white rim
  s.dot(8, 9, white);
  s.dot(5, 13, '#8a8a92');
  return s.finish();
}

export function hornbill() {
  const s = new Sprite(32);
  const black = '#1d1d22', yellow = '#f2c230', orange = '#e2552b';
  branch(s, 8, 30, 25);
  s.rect(19, 21, 5, 8, '#f4f2ec'); // white tail
  s.rect(19, 25, 5, 1, black); // black band across it
  s.ell(19, 16, 5, 7, black); // body
  s.ell(19, 21, 4, 2, '#f4f2ec'); // white belly
  s.ell(13, 9, 3.5, 3, black); // head
  s.line(10, 11, 2, 15, yellow); // long curved beak
  s.line(10, 12, 3, 16, yellow);
  s.line(9, 13, 4, 16, '#e6a92a');
  s.line(11, 8, 4, 10, orange); // the upturned casque on top
  s.line(11, 9, 5, 11, orange);
  s.dot(3, 9, orange);
  s.dot(13, 8, '#d23b2b'); // red eye
  return s.finish();
}

export function irrawaddyDolphin() {
  const s = new Sprite(32);
  const grey = '#7d8a96', belly = '#b9c3cc';
  water(s, 25);
  s.ell(15, 19, 12, 5, grey); // body
  s.ell(13, 21, 9, 2.5, belly);
  s.ell(5, 18, 4, 4, grey); // round head, no beak
  s.line(18, 14, 21, 12, grey); // small dorsal fin
  s.line(19, 14, 21, 13, grey);
  s.line(26, 18, 30, 14, grey); // tail flukes
  s.line(26, 19, 30, 23, grey);
  s.dot(4, 17, '#1f2328');
  s.line(2, 20, 4, 20, darker(grey, 0.3));
  return s.finish();
}

export function tiger() {
  const s = new Sprite(32);
  const orange = '#e07b28', far = '#b85f1c', white = '#f7efe2', stripe = '#1d1b1a';
  s.rect(13, 20, 2, 8, far); // far legs
  s.rect(24, 20, 2, 8, far);
  s.line(27, 15, 30, 9, orange); // tail
  s.line(28, 15, 31, 9, orange);
  s.ell(18, 17, 9, 5, orange); // body
  s.ell(18, 20, 6, 1.5, white); // pale belly
  s.rect(10, 19, 3, 9, orange); // near legs
  s.rect(21, 19, 3, 9, orange);
  s.ell(7, 13, 4.5, 4, orange); // head
  s.ell(4, 15, 2, 1.5, white); // white muzzle
  s.dot(4, 9, orange); // ears
  s.dot(9, 9, orange);
  s.dot(6, 12, '#2b2b1a');
  s.dot(2, 14, stripe);
  // stripes on the body, legs, tail and face
  for (const x of [14, 17, 20, 23, 26]) s.line(x, 13, x - 1, 16, stripe, true);
  for (const [x, y] of [[10, 22], [21, 22], [10, 25], [21, 25], [29, 11], [30, 13], [8, 11], [6, 11]]) s.dot(x, y, stripe);
  return s.finish();
}

export function baliStarling() {
  const s = new Sprite(32);
  const white = '#f6f6f2', black = '#1d1d22';
  branch(s, 6, 28, 24);
  s.ell(17, 17, 6, 5, white); // body
  s.rect(21, 17, 6, 3, black); // black wing tips
  s.rect(24, 19, 5, 2, black); // black tail tip
  s.ell(11, 12, 3.5, 3, white); // head
  for (const [x, y] of [[11, 8], [12, 7], [10, 7], [13, 8]]) s.dot(x, y, white); // crest
  s.ell(10, 12, 1.8, 1.4, '#2f7fd6'); // blue mask
  s.dot(10, 12, '#111111');
  s.line(6, 13, 8, 13, '#d6c99a'); // beak
  for (const x of [15, 18]) s.line(x, 22, x, 23, '#8a8a92'); // legs
  return s.finish();
}

export function giantCatfish() {
  const s = new Sprite(32);
  const grey = '#8a949c', top = '#5f6b75', belly = '#d4d9dd';
  water(s, 25);
  s.ell(15, 18, 13, 5, grey); // long body
  s.ell(14, 15, 11, 2, top); // darker back
  s.ell(13, 21, 10, 2, belly);
  s.line(27, 18, 31, 13, grey); // forked tail
  s.line(27, 18, 31, 23, grey);
  s.line(28, 18, 31, 15, grey);
  s.line(28, 18, 31, 21, grey);
  s.line(14, 13, 16, 10, top); // dorsal fin
  s.line(15, 13, 17, 11, top);
  s.dot(5, 19, '#1f2328'); // small eye set low
  s.line(2, 20, 4, 20, darker(grey, 0.3)); // wide mouth
  return s.finish();
}

export function seaTurtle() {
  const s = new Sprite(32);
  const shell = '#5f7a3a', scute = '#8a9c4f', skin = '#8a8f6a';
  s.ell(8, 24, 4, 1.6, skin); // front flipper
  s.ell(25, 25, 3, 1.4, skin); // back flipper
  s.ell(16, 19, 10, 6, shell); // domed shell
  for (const [x, y] of [[12, 16], [16, 15], [20, 16], [14, 19], [18, 19], [11, 21], [21, 21]]) {
    s.ell(x, y, 1.2, 1, scute);
  }
  s.ell(16, 24, 9, 1.5, '#d8c88f'); // pale under-shell
  s.ell(4, 20, 3, 2.5, skin); // head
  s.dot(3, 19, '#1f2328');
  return s.finish();
}

export function whaleShark() {
  const s = new Sprite(32);
  const body = '#3d5a73', belly = '#c9d6e0', spot = '#e8f0f5';
  water(s, 26);
  s.ell(15, 18, 13, 5, body);
  s.ell(14, 21, 10, 2, belly);
  s.rect(1, 16, 4, 5, body); // wide, flat head
  s.line(1, 19, 4, 19, '#1f3345'); // wide mouth
  s.line(16, 13, 19, 9, body); // dorsal fin
  s.line(17, 13, 20, 10, body);
  s.line(27, 17, 31, 10, body); // tail
  s.line(27, 18, 31, 22, body);
  for (const [x, y] of [[7, 15], [10, 16], [13, 15], [16, 16], [19, 15], [22, 16], [9, 18], [12, 18], [15, 18], [18, 18], [21, 18], [24, 18]]) s.dot(x, y, spot);
  s.dot(5, 17, '#111111');
  return s.finish();
}

export function cassowary() {
  const s = new Sprite(32);
  const black = '#1c1c20', blue = '#3a7bd5', leg = '#7d8a55';
  s.rect(17, 20, 2, 8, leg); // thick legs
  s.rect(21, 20, 2, 8, leg);
  s.rect(15, 28, 5, 1, leg);
  s.rect(20, 28, 4, 1, leg);
  s.ell(19, 15, 7, 6, black); // shaggy body
  for (const [x, y] of [[13, 19], [15, 21], [22, 21], [25, 18]]) s.dot(x, y, '#2e2e34');
  s.rect(10, 6, 3, 9, blue); // long blue neck
  s.ell(11, 5, 2.5, 2, blue); // head
  s.rect(10, 1, 3, 3, '#a47c45'); // horn-like casque
  s.dot(7, 6, '#3a3a40'); // beak
  s.dot(8, 6, '#3a3a40');
  s.dot(10, 5, '#111111');
  s.dot(11, 11, '#d42a2a'); // red wattles
  s.dot(12, 12, '#d42a2a');
  s.dot(12, 13, '#e8752a');
  return s.finish();
}

export function birdOfParadise() {
  const s = new Sprite(32);
  const body = '#6b3a1f', head = '#f2d23c', plume = '#f7b02b', plume2 = '#fde68a';
  branch(s, 3, 22, 21);
  // long golden plumes fanning out behind
  for (const [x1, y1] of [[30, 5], [31, 10], [31, 15], [29, 20], [26, 25]]) {
    s.line(17, 15, x1, y1, plume);
    s.dot(x1, y1, plume2);
  }
  s.line(18, 16, 28, 23, plume2);
  s.ell(14, 14, 4, 5, body); // body
  s.ell(12, 8, 3, 2.5, head); // yellow head
  s.dot(10, 10, '#1f8a5a'); // emerald throat
  s.dot(11, 10, '#1f8a5a');
  s.dot(8, 8, '#9aa3ad'); // beak
  s.dot(11, 7, '#111111');
  s.line(13, 19, 13, 20, '#8a8a92');
  return s.finish();
}

export function betta() {
  const s = new Sprite(32);
  const glass = '#d6eef8', water1 = '#a9d8ee', red = '#c0283a', fin = '#8e1a2f', blue = '#3b5bdb';
  // a little glass jar of water, with gravel at the bottom
  s.rect(5, 6, 22, 23, glass);
  s.rect(6, 9, 20, 19, water1);
  s.rect(6, 25, 20, 3, '#c9a77a');
  for (const x of [8, 12, 17, 22]) s.dot(x, 25, '#9c7a52');
  s.rect(4, 5, 24, 2, '#eaf6fb'); // rim
  // the fish: small body, huge flowing fins
  s.ell(20, 16, 5, 6, fin); // tail fan
  for (const y of [12, 15, 18, 21]) s.line(18, 16, 24, y, blue, true);
  s.ell(15, 11, 3, 2, fin); // top fin
  s.ell(15, 20, 4, 2.5, fin); // bottom fin
  s.ell(13, 16, 5, 2.5, red); // body
  s.dot(10, 15, '#111111');
  return s.finish();
}

export function javanRhino() {
  const s = new Sprite(32);
  const grey = '#7d7a74', far = '#64615c', fold = '#5a5752';
  s.rect(13, 21, 3, 7, far); // far legs
  s.rect(22, 21, 3, 7, far);
  s.ell(18, 17, 10, 6.5, grey); // body
  s.rect(9, 20, 4, 8, grey); // near legs
  s.rect(23, 20, 4, 8, grey);
  for (const x of [12, 23]) s.line(x, 12, x, 22, fold, true); // armour-like skin folds
  s.line(9, 19, 27, 19, fold, true);
  s.ell(6, 16, 4.5, 3.5, grey); // head
  s.line(3, 13, 4, 11, '#5c5852'); // one small horn
  s.line(4, 13, 4, 12, '#5c5852');
  s.dot(9, 11, grey); // ear
  s.dot(6, 15, '#1f1d1b');
  for (const x of [9, 12, 23, 26]) s.dot(x, 28, '#3a3836');
  return s.finish();
}

export function crocodile() {
  const s = new Sprite(32);
  const green = '#4f5a2f', scute = '#3a4322', belly = '#a9a26a';
  s.line(26, 23, 31, 26, green); // tapering tail
  s.line(26, 24, 30, 26, green);
  s.ell(17, 22, 10, 3.5, green); // long, low body
  s.ell(17, 24, 8, 1.2, belly);
  s.rect(1, 21, 7, 3, green); // long snout
  s.ell(9, 21, 3, 2.2, green); // head
  for (const x of [11, 14, 17, 20, 23, 26]) s.dot(x, 19, scute); // ridged back
  s.rect(10, 24, 2, 4, green); // short legs
  s.rect(22, 24, 2, 4, green);
  s.dot(9, 19, '#e8c23a'); // eye on top of the head
  for (const x of [2, 4, 6]) s.dot(x, 24, '#f4f2ec'); // teeth
  return s.finish();
}

export function otter() {
  const s = new Sprite(32);
  const brown = '#6b4a33', pale = '#c9b08f';
  s.line(23, 23, 31, 27, brown); // long tapering tail
  s.line(23, 24, 30, 27, brown);
  s.ell(16, 22, 8, 4, brown); // long body
  s.ell(14, 24, 6, 1.5, pale);
  s.rect(10, 25, 2, 3, brown); // short legs
  s.rect(19, 25, 2, 3, brown);
  s.ell(7, 19, 3.5, 3, brown); // head
  s.ell(6, 21, 2.5, 1.5, pale); // pale chin and cheeks
  s.dot(9, 16, brown); // small ear
  s.dot(3, 19, '#1f1d1b'); // nose
  s.dot(6, 18, '#111111');
  return s.finish();
}

export function komodo() {
  const s = new Sprite(32);
  const body = '#7a6e58', dark = '#5e5443', light = '#9a8e74';
  s.line(25, 22, 31, 24, body); // long, heavy tail
  s.line(25, 23, 31, 25, body);
  s.ell(16, 22, 10, 3.5, body);
  for (const [x, y] of [[11, 21], [15, 20], [19, 21], [23, 21], [13, 23], [21, 23]]) s.dot(x, y, light);
  s.ell(6, 21, 4, 2.5, body); // head
  s.line(0, 22, 2, 22, '#f2c230'); // forked yellow tongue
  s.dot(0, 21, '#f2c230');
  s.dot(5, 20, '#1f1d1b');
  for (const [x0, x1] of [[10, 8], [22, 24]]) {
    s.line(x0, 24, x1, 27, dark); // bent legs
    s.line(x0 + 1, 24, x1 + 1, 27, dark);
    s.rect(x1 - 1, 28, 3, 1, '#3a342a');
  }
  return s.finish();
}
