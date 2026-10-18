// Draws the pixel-art sprites for the plants, animals (V44) and rocks (Learn panel) that have no art
// yet, and writes them as PNGs into frontend-app/public/images. Each sprite is drawn on a small grid
// (32x32 for animals and big trees, 25x25 for bushes, 16x16 for rocks) with simple shapes, then gets
// a dark outline and light/dark edges, and is saved 8x larger with hard pixel edges. The
// cross-section redraws plants and animals on a 32/50/64-cell grid, so a 32-cell sprite maps to it
// exactly.
//
//   node scripts/sprites/draw-sprites.mjs [preview.png]
//
// No dependencies: PNG encoding uses node:zlib. The drawing lives in lib/: canvas.mjs (the Sprite
// and colours), png.mjs, vietnam.mjs, seaAnimals.mjs, seaPlants.mjs and rocks.mjs (rocks, minerals).

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePng, scaled } from './lib/png.mjs';
import { cardamom, catBaLangur, crab, deer, douc, elephant, goldenCamellia, hatinhLangur, horse, oyster, shrimp, starAnise } from './lib/vietnam.mjs';
import { MINERALS, ROCKS } from './lib/rocks.mjs';
import * as EU_ANIMALS from './lib/europeAnimals.mjs';
import * as EU_PLANTS from './lib/europePlants.mjs';
import * as ASIA_ANIMALS from './lib/asiaAnimals.mjs';
import * as ASIA_PLANTS from './lib/asiaPlants.mjs';
import { baliStarling, betta, birdOfParadise, cassowary, crocodile, giantCatfish, hornbill, irrawaddyDolphin, javanRhino, komodo, orangutan, otter, philippineEagle, proboscisMonkey, seaTurtle, tapir, tarsier, tiger, whaleShark } from './lib/seaAnimals.mjs';
import { abaca, banana, cinnamon, clove, cocoa, mangosteen, nutmeg, oilPalm, orchid, rafflesia, sugarPalm, teak } from './lib/seaPlants.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PUBLIC = join(ROOT, 'frontend-app', 'public', 'images');
const SCALE = 8;

/** Every sprite, by its path under public/images (without .png). */
const SPRITES = {
  'animals/orangutan': () => orangutan(),
  'animals/proboscis-monkey': () => proboscisMonkey(),
  'animals/tarsier': tarsier,
  'animals/philippine-eagle': philippineEagle,
  'animals/tapir': tapir,
  'animals/hornbill': hornbill,
  'animals/irrawaddy-dolphin': irrawaddyDolphin,
  'animals/tiger': tiger,
  'animals/bali-starling': baliStarling,
  'animals/giant-catfish': giantCatfish,
  'animals/sea-turtle': seaTurtle,
  'animals/whale-shark': whaleShark,
  'animals/cassowary': cassowary,
  'animals/bird-of-paradise': birdOfParadise,
  'animals/betta': betta,
  'animals/javan-rhino': javanRhino,
  'animals/crocodile': crocodile,
  'animals/otter': otter,
  'animals/komodo': komodo,
  'crops/oil-palm': oilPalm,
  'crops/rafflesia': rafflesia,
  'crops/teak': teak,
  'crops/mangosteen': mangosteen,
  'crops/nutmeg': nutmeg,
  'crops/clove': clove,
  'crops/cocoa': cocoa,
  'crops/abaca': abaca,
  'crops/banana': banana,
  'crops/sugar-palm': sugarPalm,
  'crops/orchid': orchid,
  'crops/cinnamon': cinnamon,
  ...Object.fromEntries(Object.entries(MINERALS).map(([k, f]) => [`ores/${k}`, f])),
  'animals/elephant': elephant,
  'animals/shrimp': shrimp,
  'animals/crab': crab,
  'animals/horse': horse,
  'animals/deer': deer,
  'animals/oyster': oyster,
  'animals/douc': douc,
  'animals/cat-ba-langur': catBaLangur,
  'animals/hatinh-langur': hatinhLangur,
  'crops/star-anise': starAnise,
  'crops/cardamom': cardamom,
  'crops/golden-camellia': goldenCamellia,
  ...Object.fromEntries(Object.entries(ROCKS).map(([k, f]) => [`rocks/${k}`, f])),
  // Europe (V50).
  ...Object.fromEntries(Object.entries({
    'brown-bear': EU_ANIMALS.brownBear, wolf: EU_ANIMALS.wolf, 'iberian-lynx': EU_ANIMALS.iberianLynx, ibex: EU_ANIMALS.ibex,
    marmot: EU_ANIMALS.marmot, 'golden-eagle': EU_ANIMALS.goldenEagle, 'white-stork': EU_ANIMALS.whiteStork, puffin: EU_ANIMALS.puffin,
    reindeer: EU_ANIMALS.reindeer, moose: EU_ANIMALS.moose, bison: EU_ANIMALS.bison, 'red-squirrel': EU_ANIMALS.redSquirrel,
    salmon: EU_ANIMALS.salmon, cod: EU_ANIMALS.cod, 'highland-cattle': EU_ANIMALS.highlandCattle, sheep: EU_ANIMALS.sheep,
    'iberian-pig': EU_ANIMALS.iberianPig, flamingo: EU_ANIMALS.flamingo, 'monk-seal': EU_ANIMALS.monkSeal,
    loggerhead: EU_ANIMALS.loggerhead, 'red-deer': EU_ANIMALS.redDeer, 'wild-boar': EU_ANIMALS.wildBoar,
  }).map(([k, f]) => [`animals/${k}`, f])),
  ...Object.fromEntries(Object.entries({
    olive: EU_PLANTS.olive, grapevine: EU_PLANTS.grapevine, 'cork-oak': EU_PLANTS.corkOak, lavender: EU_PLANTS.lavender,
    sunflower: EU_PLANTS.sunflower, tulip: EU_PLANTS.tulip, potato: EU_PLANTS.potato, 'bread-wheat': EU_PLANTS.breadWheat,
    apple: EU_PLANTS.apple, hops: EU_PLANTS.hops, oak: EU_PLANTS.oak, spruce: EU_PLANTS.spruce, edelweiss: EU_PLANTS.edelweiss,
    heather: EU_PLANTS.heather, lemon: EU_PLANTS.lemon, saffron: EU_PLANTS.saffron, chestnut: EU_PLANTS.chestnut,
  }).map(([k, f]) => [`crops/${k}`, f])),
  ...Object.fromEntries(Object.entries(EU_PLANTS.EUROPE_MINERALS).map(([k, f]) => [`ores/${k}`, f])),
  // The rest of Asia (V52).
  ...Object.fromEntries(Object.entries({
    'giant-panda': ASIA_ANIMALS.giantPanda, 'red-panda': ASIA_ANIMALS.redPanda, 'snow-leopard': ASIA_ANIMALS.snowLeopard,
    yak: ASIA_ANIMALS.yak, 'bactrian-camel': ASIA_ANIMALS.bactrianCamel, dromedary: ASIA_ANIMALS.dromedary, takhi: ASIA_ANIMALS.takhi,
    'snow-monkey': ASIA_ANIMALS.snowMonkey, 'red-crowned-crane': ASIA_ANIMALS.redCrownedCrane, peacock: ASIA_ANIMALS.peacock,
    'indian-rhino': ASIA_ANIMALS.indianRhino, gharial: ASIA_ANIMALS.gharial, 'river-dolphin': ASIA_ANIMALS.riverDolphin,
    'asiatic-lion': ASIA_ANIMALS.asiaticLion, 'arabian-oryx': ASIA_ANIMALS.arabianOryx, saiga: ASIA_ANIMALS.saiga,
    markhor: ASIA_ANIMALS.markhor, sturgeon: ASIA_ANIMALS.sturgeon, silkworm: ASIA_ANIMALS.silkworm, koi: ASIA_ANIMALS.koi,
    'blue-whale': ASIA_ANIMALS.blueWhale, hilsa: ASIA_ANIMALS.hilsa,
  }).map(([k, f]) => [`animals/${k}`, f])),
  ...Object.fromEntries(Object.entries({
    bamboo: ASIA_PLANTS.bamboo, lotus: ASIA_PLANTS.lotus, 'cherry-blossom': ASIA_PLANTS.cherryBlossom, ginkgo: ASIA_PLANTS.ginkgo,
    'date-palm': ASIA_PLANTS.datePalm, cotton: ASIA_PLANTS.cotton, jute: ASIA_PLANTS.jute, soybean: ASIA_PLANTS.soybean,
    mulberry: ASIA_PLANTS.mulberry, turmeric: ASIA_PLANTS.turmeric, pistachio: ASIA_PLANTS.pistachio,
    pomegranate: ASIA_PLANTS.pomegranate, saxaul: ASIA_PLANTS.saxaul, rhododendron: ASIA_PLANTS.rhododendron,
    'napa-cabbage': ASIA_PLANTS.napaCabbage, lychee: ASIA_PLANTS.lychee, 'korean-ginseng': ASIA_PLANTS.koreanGinseng,
  }).map(([k, f]) => [`crops/${k}`, f])),
  ...Object.fromEntries(Object.entries(ASIA_PLANTS.ASIA_MINERALS).map(([k, f]) => [`ores/${k}`, f])),
};

const drawn = Object.entries(SPRITES).map(([name, draw]) => [name, draw()]);
for (const [name, s] of drawn) {
  const file = join(PUBLIC, `${name}.png`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, encodePng(scaled(s, SCALE)));
}
console.log(`wrote ${drawn.length} sprites to ${PUBLIC}`);

// Optional contact sheet, to look at them all at once.
const preview = process.argv[2];
if (preview) {
  const cell = 34 * 4;
  const cols = 6;
  const rows = Math.ceil(drawn.length / cols);
  const sheet = Array.from({ length: rows * cell }, (_, y) =>
    Array.from({ length: cols * cell }, (_, x) => (((x >> 3) + (y >> 3)) % 2 ? [205, 225, 245, 255] : [225, 238, 250, 255])));
  drawn.forEach(([, s], i) => {
    const k = Math.floor((cell - 8) / Math.max(s.w, s.h));
    const ox = (i % cols) * cell + 4;
    const oy = Math.floor(i / cols) * cell + 4;
    scaled(s, k).forEach((row, y) => row.forEach((p, x) => p[3] && (sheet[oy + y][ox + x] = p)));
  });
  writeFileSync(preview, encodePng(sheet));
  console.log(`preview: ${preview}`);
}
