// European animals (V50): 32x32, facing left, standing on row 28 like the Southeast Asian ones.
import { Sprite, darker, lighter } from './canvas.mjs';
import { branch, water } from './seaAnimals.mjs';

/** A four-legged animal side-on: far legs, body, near legs, neck and head. Returns the sprite to add details. */
export function quad({ coat, far = darker(coat, 0.25), legs = coat, body = [17, 17, 10, 6], legTop = 20, head = [6, 14, 4, 3.5], neck = true }) {
  const s = new Sprite(32);
  const [bx, by, rx, ry] = body;
  s.rect(bx - rx + 5, legTop, 2, 28 - legTop, far);
  s.rect(bx + rx - 5, legTop, 2, 28 - legTop, far);
  s.ell(bx, by, rx, ry, coat);
  s.rect(bx - rx + 2, legTop, 3, 28 - legTop, legs);
  s.rect(bx + rx - 3, legTop, 3, 28 - legTop, legs);
  if (neck) s.line(bx - rx + 3, by - 1, head[0] + 2, head[1] + 1, coat);
  s.ell(...head, coat);
  return s;
}

export function brownBear() {
  const fur = '#7a4e2c';
  const s = quad({ coat: fur, body: [17, 17, 11, 7], legTop: 20, head: [5, 16, 4.5, 4], neck: false });
  s.ell(15, 12, 6, 3, fur); // shoulder hump
  s.rect(0, 17, 3, 2, '#a0704a'); // snout
  s.dot(0, 17, '#1d1d1f');
  s.dot(5, 11, fur); // round ears
  s.dot(8, 12, fur);
  s.dot(4, 15, '#1d1d1f');
  return s.finish();
}

export function wolf() {
  const grey = '#8a8f96', pale = '#d3d6da';
  const s = quad({ coat: grey, body: [17, 16, 9, 5], legTop: 18, head: [6, 12, 3.5, 3] });
  s.ell(17, 19, 7, 2, pale); // pale belly
  s.rect(0, 12, 4, 2, grey); // long snout
  s.dot(0, 13, '#1d1d1f');
  s.line(6, 9, 5, 7, grey); // pointed ears
  s.line(8, 9, 8, 7, grey);
  s.dot(5, 11, '#f0c43a'); // yellow eye
  s.line(26, 15, 29, 21, grey); // bushy tail hanging down
  s.line(27, 15, 30, 21, darker(grey, 0.2));
  return s.finish();
}

export function iberianLynx() {
  const tawny = '#c9a46a';
  const s = quad({ coat: tawny, body: [17, 17, 9, 5], legTop: 19, head: [6, 13, 4, 3.5] });
  for (const [x, y] of [[13, 15], [16, 14], [19, 16], [22, 15], [14, 18], [20, 19], [24, 18], [11, 21], [24, 23]]) s.dot(x, y, '#5a3a22');
  s.line(4, 9, 4, 6, '#1d1d1f'); // ear tufts
  s.line(8, 9, 8, 6, '#1d1d1f');
  s.ell(5, 16, 2, 1.5, '#ece2cc'); // the beard-like ruff
  s.dot(4, 12, '#2b5a2b');
  s.rect(26, 13, 2, 3, tawny); // short tail with a black tip
  s.dot(27, 12, '#1d1d1f');
  return s.finish();
}

export function ibex() {
  const coat = '#8a7a62', horn = '#6b5a45';
  const s = quad({ coat, body: [18, 17, 9, 5], legTop: 19, head: [7, 13, 3.5, 3] });
  for (let i = 0; i < 12; i++) { // big ridged horns sweeping back from the head
    const t = i / 11;
    const x = 7 + 9 * t;
    const y = 10 - 7 * Math.sin(t * Math.PI * 0.75);
    s.set(x, y, horn, true);
    s.set(x, y + 1, horn, true);
    if (i % 2) s.set(x, y - 1, lighter(horn, 0.3), true);
  }
  s.rect(3, 15, 2, 2, coat); // beard
  s.dot(6, 12, '#1d1d1f');
  return s.finish();
}

export function marmot() {
  const s = new Sprite(32);
  const fur = '#9a7a52', belly = '#c9ae86';
  s.ell(16, 20, 7, 8, fur); // sitting up
  s.ell(16, 22, 4, 5, belly);
  s.ell(16, 10, 4.5, 4, fur); // head
  s.ell(16, 12, 2.5, 1.5, belly); // muzzle
  s.dot(13, 7, fur);
  s.dot(19, 7, fur);
  s.dot(14, 9, '#1d1d1f');
  s.dot(18, 9, '#1d1d1f');
  s.dot(16, 11, '#3a2a1a');
  s.rect(13, 15, 2, 4, fur); // little front paws
  s.rect(18, 15, 2, 4, fur);
  s.rect(11, 26, 4, 2, darker(fur, 0.2)); // feet
  s.rect(17, 26, 4, 2, darker(fur, 0.2));
  s.rect(22, 24, 4, 2, darker(fur, 0.3)); // tail
  return s.finish();
}

export function goldenEagle() {
  const s = new Sprite(32);
  const brown = '#5a3a22', gold = '#c9a040';
  s.rect(4, 26, 24, 2, '#8a8079'); // rock perch
  s.rect(6, 25, 20, 1, '#9c938b');
  s.ell(17, 16, 6, 8, brown); // body
  s.ell(19, 17, 5, 7, darker(brown, 0.15)); // folded wing
  s.ell(13, 8, 3.5, 3, brown); // head
  s.ell(14, 9, 3, 2, gold); // golden nape
  s.rect(9, 8, 2, 2, '#f0c43a'); // hooked beak
  s.dot(9, 10, '#3a2a1a');
  s.dot(12, 7, '#1d1d1f');
  s.rect(21, 22, 5, 3, darker(brown, 0.2)); // tail
  s.rect(14, 23, 2, 2, '#f0c43a'); // yellow feet
  s.rect(18, 23, 2, 2, '#f0c43a');
  return s.finish();
}

export function whiteStork() {
  const s = new Sprite(32);
  const white = '#f4f2ec', black = '#26262c', red = '#d64545';
  s.line(15, 19, 15, 27, red); // long red legs
  s.line(18, 19, 18, 27, red);
  s.ell(17, 14, 6, 4.5, white); // body
  s.ell(20, 15, 5, 3, black); // black flight feathers
  s.line(12, 12, 10, 6, white); // neck
  s.line(13, 12, 11, 6, white);
  s.ell(10, 5, 2.5, 2, white); // head
  s.line(8, 5, 2, 8, red); // long red beak
  s.line(8, 6, 3, 8, darker(red, 0.15));
  s.dot(10, 4, '#1d1d1f');
  return s.finish();
}

export function puffin() {
  const s = new Sprite(32);
  const black = '#26262c', white = '#f4f2ec';
  s.rect(6, 25, 20, 3, '#8a8079'); // cliff-top rock
  s.ell(16, 17, 6, 7, black); // body
  s.ell(15, 19, 4, 5, white); // white belly
  s.ell(14, 9, 4.5, 4, black); // head
  s.ell(13, 10, 3, 2.5, white); // white face
  s.rect(7, 9, 3, 3, '#e8622c'); // bright beak
  s.rect(7, 9, 3, 1, '#f0c43a');
  s.dot(9, 11, '#c0392b');
  s.dot(12, 9, '#1d1d1f');
  s.rect(13, 23, 3, 2, '#f08a3a'); // orange feet
  s.rect(17, 23, 3, 2, '#f08a3a');
  return s.finish();
}

/** Branching antlers rising from (x, y). */
function antlers(s, x, y, c, palm = false) {
  if (palm) {
    s.ell(x - 3, y - 3, 3, 1.5, c);
    s.ell(x + 3, y - 3, 3, 1.5, c);
    for (const dx of [-6, -4, -2, 2, 4, 6]) s.dot(x + dx, y - 5, c);
    return;
  }
  s.line(x, y, x - 3, y - 7, c);
  s.line(x + 1, y, x + 4, y - 7, c);
  for (const [dx, dy] of [[-1, -3], [-4, -5], [-2, -6], [3, -3], [5, -5], [2, -6]]) s.line(x + (dx > 0 ? 1 : 0), y + dy + 2, x + dx, y + dy, c);
}

export function reindeer() {
  const coat = '#7d6d5a';
  const s = quad({ coat, body: [18, 17, 9, 5], legTop: 19, head: [7, 13, 3.5, 3] });
  s.ell(9, 16, 3, 3, '#ece6da'); // pale neck ruff
  s.rect(3, 13, 2, 2, coat);
  s.dot(3, 14, '#1d1d1f');
  s.dot(6, 12, '#1d1d1f');
  antlers(s, 8, 10, '#c9b48a');
  return s.finish();
}

export function moose() {
  const coat = '#4a3426';
  const s = quad({ coat, body: [19, 14, 9, 5], legTop: 17, head: [7, 13, 3.5, 3] });
  s.rect(2, 13, 4, 3, coat); // long drooping nose
  s.dot(2, 15, '#1d1d1f');
  s.line(7, 16, 7, 19, coat); // dewlap
  s.dot(6, 12, '#1d1d1f');
  antlers(s, 9, 10, '#c9b48a', true);
  return s.finish();
}

export function bison() {
  const coat = '#4a3324', shag = '#5e4230';
  const s = quad({ coat, body: [18, 18, 10, 6], legTop: 21, head: [6, 17, 4, 4], neck: false });
  s.ell(12, 13, 6, 6, shag); // huge shaggy hump
  s.ell(6, 19, 3, 2, shag); // beard
  s.line(3, 13, 2, 11, '#d8d0c0'); // short horns
  s.line(9, 13, 10, 11, '#d8d0c0');
  s.dot(4, 16, '#1d1d1f');
  s.dot(28, 18, coat); // little tail
  return s.finish();
}

export function redSquirrel() {
  const s = new Sprite(32);
  const fur = '#b5532f', pale = '#f1e6d0';
  branch(s, 2, 30, 24);
  s.ell(14, 18, 4.5, 5, fur); // body
  s.ell(14, 20, 2.5, 3, pale);
  s.ell(10, 12, 3.5, 3, fur); // head
  s.line(9, 8, 9, 6, fur); // ear tufts
  s.line(12, 9, 12, 6, fur);
  s.dot(9, 11, '#1d1d1f');
  for (let i = 0; i < 12; i++) s.ell(20 + Math.sin(i / 3) * 2, 21 - i * 1.3, 3, 2, i % 3 ? fur : lighter(fur, 0.15)); // big bushy tail
  s.dot(6, 14, '#8a5a2b'); // a nut in its paws
  s.dot(7, 15, '#8a5a2b');
  return s.finish();
}

export function salmon() {
  const s = new Sprite(32);
  water(s, 24);
  const silver = '#a9b6c2';
  for (let x = 5; x < 26; x++) { // a leaping salmon arching over the water
    const y = 17 - 6 * Math.sin(((x - 5) / 21) * Math.PI);
    const h = 3.2 * Math.sin(((x - 4) / 23) * Math.PI) + 0.8;
    for (let dy = -h; dy <= h; dy++) s.set(x, y + dy, dy < -h / 3 ? '#5f7487' : dy > h / 3 ? '#e6ebef' : silver);
    if (x > 8 && x < 22) s.set(x, y, '#e88a9a', true); // pink side stripe
  }
  s.line(26, 17, 29, 14, silver); // tail
  s.line(26, 17, 29, 20, silver);
  s.dot(6, 15, '#1d1d1f');
  return s.finish();
}

export function cod() {
  const s = new Sprite(32);
  water(s, 25);
  const body = '#9a8a5a';
  s.ell(15, 17, 11, 5, body);
  s.ell(15, 19, 9, 2.5, '#e6e0cc'); // pale belly
  s.line(5, 16, 25, 16, '#f1ede6', true); // white lateral line
  for (const [x, y] of [[8, 14], [12, 13], [17, 14], [21, 13], [10, 15], [19, 15]]) s.dot(x, y, '#5f5236');
  s.line(26, 17, 30, 13, body); // tail
  s.line(26, 17, 30, 21, body);
  s.line(13, 12, 18, 10, body); // dorsal fin
  s.dot(6, 15, '#1d1d1f');
  s.line(4, 20, 4, 23, '#5f5236', true); // whisker under the chin
  return s.finish();
}

export function highlandCattle() {
  const ginger = '#c06a2b';
  const s = quad({ coat: ginger, body: [18, 17, 10, 6], legTop: 20, head: [6, 15, 4, 3.5], neck: false });
  for (let x = 9; x < 28; x += 2) s.line(x, 21, x - 1, 24, darker(ginger, 0.15)); // long shaggy coat hanging down
  s.line(1, 11, 5, 13, '#e8dcc0'); // wide horns
  s.line(11, 11, 7, 13, '#e8dcc0');
  s.rect(3, 13, 6, 2, lighter(ginger, 0.15)); // fringe over the eyes
  s.rect(2, 17, 3, 2, '#d8a070');
  s.dot(2, 18, '#1d1d1f');
  return s.finish();
}

export function sheep() {
  const s = new Sprite(32);
  const wool = '#f1ede4', face = '#26262c';
  s.rect(11, 20, 2, 8, face);
  s.rect(21, 20, 2, 8, face);
  for (const [x, y, r] of [[12, 15, 4], [17, 13, 5], [22, 15, 4], [15, 18, 4], [20, 18, 4], [25, 17, 3]]) s.ell(x, y, r, r - 0.5, wool);
  s.rect(9, 20, 2, 8, face);
  s.rect(23, 20, 2, 8, face);
  s.ell(6, 13, 3, 3.5, face); // black face
  s.dot(4, 11, face);
  s.dot(9, 11, face);
  s.dot(5, 12, '#f0c43a');
  return s.finish();
}

export function iberianPig() {
  const coat = '#3f3a40';
  const s = quad({ coat, body: [18, 17, 9, 5], legTop: 20, head: [6, 15, 4, 3.5], neck: false });
  s.rect(0, 16, 3, 2, darker(coat, 0.1)); // long snout
  s.dot(0, 17, '#1d1d1f');
  s.line(6, 12, 3, 14, coat); // floppy ear over the eye
  s.dot(5, 14, '#c9a46a');
  s.line(27, 15, 29, 13, coat); // tail
  return s.finish();
}

export function flamingo() {
  const s = new Sprite(32);
  const pink = '#f08ca0';
  water(s, 26);
  s.line(17, 18, 16, 27, '#e06a85'); // long legs
  s.line(19, 18, 21, 22, '#e06a85'); // one leg tucked up
  s.line(21, 22, 19, 23, '#e06a85');
  s.ell(18, 14, 6, 4, pink); // body
  s.ell(21, 14, 3, 2.5, '#26262c'); // black wing tips
  for (let i = 0; i < 12; i++) s.set(12 + Math.sin(i / 2.2) * 2, 13 - i, pink); // S-shaped neck
  s.ell(12, 2, 2, 1.5, pink); // head
  s.line(10, 2, 9, 5, '#f4f2ec'); // bent beak with a black tip
  s.dot(9, 6, '#26262c');
  s.dot(12, 1, '#26262c');
  return s.finish();
}

export function monkSeal() {
  const s = new Sprite(32);
  const coat = '#6b6560';
  s.rect(2, 25, 28, 3, '#8a8079'); // rock ledge in a sea cave
  s.ell(17, 21, 12, 4.5, coat); // long, round body lying down
  s.ell(17, 23, 10, 2, '#a59c90'); // pale belly
  s.ell(6, 19, 4, 3.5, coat); // head
  s.dot(4, 18, '#1d1d1f');
  s.dot(2, 20, '#1d1d1f');
  s.line(28, 21, 31, 18, coat); // tail flippers
  s.line(28, 22, 31, 24, coat);
  s.line(12, 24, 9, 26, darker(coat, 0.2)); // front flipper
  return s.finish();
}

export function loggerhead() {
  const s = new Sprite(32);
  water(s, 25);
  const shell = '#a0602e', skin = '#c9a46a';
  s.ell(17, 17, 9, 6, shell);
  for (const [x, y] of [[13, 15], [17, 14], [21, 15], [15, 19], [19, 19]]) s.dot(x, y, '#6b3f1f'); // shell plates
  s.ell(5, 16, 4, 3.5, skin); // big head
  s.dot(4, 15, '#1d1d1f');
  s.line(11, 22, 7, 26, skin); // flippers
  s.line(23, 22, 27, 25, skin);
  s.line(11, 12, 7, 9, skin);
  return s.finish();
}

export function redDeer() {
  const coat = '#9a5a32';
  const s = quad({ coat, body: [18, 17, 9, 5], legTop: 19, head: [7, 12, 3, 3] });
  s.ell(10, 15, 2.5, 3, darker(coat, 0.15)); // shaggy neck
  s.ell(25, 16, 2, 2, '#e6d8c0'); // pale rump
  s.rect(3, 12, 2, 2, coat);
  s.dot(3, 13, '#1d1d1f');
  s.dot(6, 11, '#1d1d1f');
  antlers(s, 8, 9, '#c9b48a');
  return s.finish();
}

export function wildBoar() {
  const coat = '#4a3a30';
  const s = quad({ coat, body: [18, 18, 9, 5], legTop: 21, head: [6, 17, 4.5, 3.5], neck: false });
  for (let x = 12; x < 22; x += 2) s.line(x, 12, x, 14, darker(coat, 0.2)); // bristly mane
  s.rect(0, 17, 3, 3, '#6b5a4a'); // snout
  s.dot(0, 18, '#1d1d1f');
  s.line(2, 20, 2, 17, '#f1ede6', true); // tusk
  s.dot(5, 15, '#1d1d1f');
  s.dot(7, 13, coat);
  return s.finish();
}
