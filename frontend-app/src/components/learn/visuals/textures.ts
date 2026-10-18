/**
 * The shared texture tiles (public/images/textures): 256 px pixel-art PNGs from the
 * "PNG - Pixel Art Textures" pack (licence in LICENSE-pixel-art-textures.txt there), and the lava
 * and mantle WebPs, cut down to 512 px from a 1024 px lava pack. In SVG use them through
 * <SvgTextures /> (fill="url(#tex-<id>)"); in HTML use textureUrl(id) as a CSS background. Snow, ice,
 * snow-rock, tundra, sand and sandstone come from the same pixel-art pack.
 */

export type TextureId =
  | 'rock'
  | 'crust'
  | 'basalt'
  | 'mantle'
  | 'lava'
  | 'sea'
  | 'grass'
  | 'volcano-rock'
  | 'soil'
  | 'stucco'
  | 'roof'
  | 'door'
  | 'concrete'
  | 'road'
  | 'snow'
  | 'ice'
  | 'snow-rock'
  | 'tundra'
  | 'sand'
  | 'sandstone';

/** File, repeat size in drawing units, and an optional slow drift (a whole tile, so it stays seamless). */
export const TILES: Record<TextureId, { file: string; size: number; drift?: { x: number; y: number; seconds: number } }> = {
  rock: { file: 'rock.png', size: 44 },
  crust: { file: 'crust.png', size: 40 },
  basalt: { file: 'basalt.png', size: 40 },
  mantle: { file: 'mantle.webp', size: 80, drift: { x: 80, y: 0, seconds: 40 } },
  lava: { file: 'lava.webp', size: 64, drift: { x: 64, y: 64, seconds: 14 } },
  sea: { file: 'sea.png', size: 52, drift: { x: 52, y: 0, seconds: 20 } },
  grass: { file: 'grass.png', size: 30 },
  'volcano-rock': { file: 'volcano-rock.png', size: 44 },
  soil: { file: 'soil.png', size: 40 },
  stucco: { file: 'stucco.png', size: 40 },
  roof: { file: 'roof.png', size: 30 },
  door: { file: 'door.png', size: 22 },
  concrete: { file: 'concrete.png', size: 34 },
  road: { file: 'road.png', size: 28 },
  snow: { file: 'snow.png', size: 48 },
  ice: { file: 'ice.png', size: 40 },
  'snow-rock': { file: 'snow-rock.png', size: 40 },
  tundra: { file: 'tundra.png', size: 40 },
  sand: { file: 'sand.png', size: 44 },
  sandstone: { file: 'sandstone.png', size: 48 },
};

export const textureUrl = (id: TextureId) => `${import.meta.env.BASE_URL}images/textures/${TILES[id].file}`;

/**
 * Pixel-art tree sprite sheet: 8 columns × 9 rows of 32 px cells (the last row has 5 trees).
 * Green ones: 17, 22, 33, 36 (slim), 37, 39, 44, 47, 49, 51; pine: 68; autumn: 0-13; snowy: 59-67.
 */
export const TREE_SHEET = `${import.meta.env.BASE_URL}images/TreesPack/trees.png`;
