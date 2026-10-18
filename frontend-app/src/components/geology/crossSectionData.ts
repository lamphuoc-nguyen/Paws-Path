/** The cross-section's data: what can be found, the soil stack, sizes and the helpers around them. */
import type { MouseEvent as ReactMouseEvent } from 'react';
import type { TFunction } from 'i18next';
import type { SoilLayerKey } from '../../config/crossSectionThemes';
import type { RootDepth } from './RootsCanvas';

// ─── Types ────────────────────────────────────────────────────────────────────

export type GeoKind = 'FLORA' | 'FAUNA' | 'MINERAL' | 'LAYER';
export type LayerKey = 'topsoil' | 'subsoil' | 'parent' | 'bedrock';

/** Anything the player can inspect: backend species/minerals, or one of the static soil layers. */
export interface GeoItem {
  id?: string;
  species: {
    id?: string;
    name: string;
    description?: string;
    type?: GeoKind;
    iconUrl?: string;
    /** Vietnamese name/description (null when not translated). */
    nameVi?: string | null;
    descriptionVi?: string | null;
    /** How it got here, what it is good for, what it is worth (English, then Vietnamese). */
    origin?: string | null;
    originVi?: string | null;
    uses?: string | null;
    usesVi?: string | null;
    economy?: string | null;
    economyVi?: string | null;
  };
  regionalDescription?: string;
  /** Static soil layers only: translation key for the display name/description. */
  layerKey?: LayerKey;
}

export type ItemClickHandler = (item: GeoItem, e: ReactMouseEvent<HTMLElement>) => void;

export const XP_PER_DISCOVERY = 15;

export const SOIL_IMG = (key: SoilLayerKey) => `/images/geology/layers/${key}.webp`;

/**
 * Soil art stacked top to bottom, drawn on the sky's 576px-wide pixel grid (resampled from 1600px
 * originals). Every wavy top edge overlaps the layer above by `overlap`, in % of the width so it
 * scales with the image; the stack is about 1545/1600 of the width tall at any size.
 */
export const SOIL_STACK: ReadonlyArray<{ key: SoilLayerKey; overlap: number }> = [
  { key: 'organic', overlap: 0 },
  { key: 'topsoil', overlap: 70 / 16 },
  { key: 'subsoil', overlap: 36 / 16 },
  { key: 'parent', overlap: 44 / 16 },
  { key: 'bedrock', overlap: 24 / 16 },
];

/**
 * The four soil layers the player can discover. `id` is the discovery id sent to onInteract, so it
 * stays the original (English) name regardless of UI language. `top`/`bottom` are % of the soil
 * stack's height (measured where the wavy edges meet); `from`/`to` are typical depths in metres.
 */
export const LAYERS: ReadonlyArray<{ key: LayerKey; id: string; top: number; bottom: number; from: number; to: number | null }> = [
  { key: 'topsoil', id: 'Topsoil Horizon (A)', top: 3.69, bottom: 24.53, from: 0, to: 0.3 },
  { key: 'subsoil', id: 'Subsoil Horizon (B)', top: 24.53, bottom: 49.51, from: 0.3, to: 1 },
  { key: 'parent', id: 'Parent Material (C)', top: 49.51, bottom: 81.68, from: 1, to: 2 },
  { key: 'bedrock', id: 'Bedrock (R)', top: 81.68, bottom: 100, from: 2, to: null },
];

/** Height of the sky and field above the ground; the art keeps its shape (cover, not stretch). */
export const SKY_HEIGHT = 'clamp(360px, 40vw, 560px)';

/** Pixel clouds drifting across the sky: sprite, width in sky-art pixels, height in the sky, speed. */
export const CLOUDS = [
  { src: '/images/geology/cloud-3.png', px: 58, top: '7%', left: '12%', duration: 140, delay: -30 },
  { src: '/images/geology/cloud-1.png', px: 46, top: '16%', left: '58%', duration: 110, delay: -70 },
  { src: '/images/geology/cloud-2.png', px: 34, top: '25%', left: '84%', duration: 90, delay: -10 },
];

/**
 * How big each crop is drawn, so rice isn't as tall as a durian tree: herbs and grains, bushes and
 * canes, trees. By the English name (the API's stable name); anything unknown counts as a bush.
 */
export type PlantSize = 'small' | 'medium' | 'large';
export const PLANT_SIZE: Record<string, PlantSize> = {
  'Paddy Rice / Grains': 'small', 'Green Onion': 'small', 'Onion / Garlic': 'small', 'Pineapple': 'small', 'Mountain Ginseng': 'small',
  'Cassava': 'medium', 'Maize / Corn': 'medium', 'Coffee Plant': 'medium', 'Tea Leaves': 'medium', 'Black Pepper': 'medium',
  'Dragonfruit': 'medium', 'Sugarcane': 'medium', 'Black Cardamom': 'medium', 'Golden Camellia': 'medium',
  'Cashew Nut': 'large', 'Fruit Orchards': 'large', 'Durian': 'large', 'Longan': 'large', 'Mango': 'large',
  'Citrus / Oranges': 'large', 'Palm / Coconut': 'large', 'Rambutan': 'large', 'Rubber Tree': 'large', 'Star Anise': 'large',
  // Southeast Asia (V48)
  'Rafflesia': 'small', 'Orchid': 'small',
  'Cocoa': 'medium', 'Abacá (Manila Hemp)': 'medium', 'Banana': 'medium', 'Cinnamon': 'medium',
  'Oil Palm': 'large', 'Teak': 'large', 'Mangosteen': 'large', 'Nutmeg': 'large', 'Clove': 'large', 'Sugar Palm': 'large',
  // Europe (V50)
  'Edelweiss': 'small', 'Saffron Crocus': 'small', 'Tulip': 'small', 'Heather': 'small',
  'Lavender': 'medium', 'Sunflower': 'medium', 'Potato': 'medium', 'Wheat': 'medium', 'Grapevine': 'medium', 'Hops': 'medium',
  'Olive Tree': 'large', 'Cork Oak': 'large', 'Apple Tree': 'large', 'English Oak': 'large', 'Norway Spruce': 'large',
  'Lemon Tree': 'large', 'Sweet Chestnut': 'large',
  // The rest of Asia (V52)
  'Sacred Lotus': 'small', 'Soybean': 'small', 'Turmeric': 'small', 'Napa Cabbage': 'small', 'Korean Ginseng': 'small',
  'Cotton': 'medium', 'Jute': 'medium', 'Pomegranate': 'medium', 'Saxaul': 'medium', 'Rhododendron': 'medium',
  'Bamboo': 'large', 'Cherry Blossom': 'large', 'Ginkgo': 'large', 'Date Palm': 'large', 'White Mulberry': 'large',
  'Pistachio': 'large', 'Lychee': 'large',
};
/** Pixel grid each size is redrawn on, so one art pixel is about the same size as the sky's. */
export const PLANT_GRID: Record<PlantSize, number> = { small: 36, medium: 50, large: 64 };
export const ANIMAL_GRID = 32;
export const ORE_GRID = 20;

/** Sets --plant (the art's box size) per size, phone then desktop. */
export const PLANT_BOX: Record<PlantSize, string> = {
  small: '[--plant:6rem] md:[--plant:8rem]',
  medium: '[--plant:8rem] md:[--plant:11rem]',
  large: '[--plant:10rem] md:[--plant:14rem]',
};

/**
 * Farm animals whose art is an animated GIF/WebP: played from pixel-art sprite sheets made from the
 * same frames (public/images/pixel/animals, one 32 px frame per cell), so they keep moving and still
 * match the pixel scenery. `ms` is the length of one loop.
 */
export const ANIMAL_SHEETS: Record<string, { frames: number; ms: number }> = {
  cow: { frames: 2, ms: 1000 },
  chicken: { frames: 16, ms: 6300 },
  duck: { frames: 16, ms: 5840 },
  goat: { frames: 8, ms: 1860 },
  pig: { frames: 16, ms: 5030 },
};

export function animalSheet(iconUrl: string) {
  const name = /\/images\/animals\/([a-z-]+)\.(?:gif|webp)$/.exec(iconUrl)?.[1];
  const sheet = name ? ANIMAL_SHEETS[name] : undefined;
  return name && sheet ? { src: `/images/pixel/animals/${name}.png`, ...sheet } : undefined;
}

export const FALLBACK_ICON: Record<GeoKind, string> = { FLORA: '🌿', FAUNA: '🐄', MINERAL: '💎', LAYER: '🪨' };

export const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80';

/** A species' name and description in the UI language (English when not translated). */
export function speciesText(item: GeoItem, lang: string): { name: string; description?: string } {
  const vi = lang.startsWith('vi');
  return {
    name: vi && item.species.nameVi ? item.species.nameVi : item.species.name,
    description: vi && item.species.descriptionVi ? item.species.descriptionVi : item.regionalDescription || item.species.description,
  };
}

/** The card's extra sections: how it got here, what it is good for, what it is worth (empty ones left out). */
export function speciesSections(item: GeoItem, lang: string): { key: 'origin' | 'uses' | 'economy'; text: string }[] {
  const vi = lang.startsWith('vi');
  const sp = item.species;
  const pick = (en?: string | null, viText?: string | null) => (vi && viText ? viText : en) || '';
  return [
    { key: 'origin' as const, text: pick(sp.origin, sp.originVi) },
    { key: 'uses' as const, text: pick(sp.uses, sp.usesVi) },
    { key: 'economy' as const, text: pick(sp.economy, sp.economyVi) },
  ].filter((section) => section.text);
}

/** Icon beside each card section. */
export const SECTION_ICON = { origin: '🧭', uses: '💡', economy: '💰' } as const;

export function itemKey(item: GeoItem): string | undefined {
  return item.id || item.species?.name;
}

/** Deterministic Fisher-Yates shuffle (Park-Miller PRNG) so render stays pure. */
export function seededShuffle<T>(list: readonly T[], seed: number): T[] {
  const out = [...list];
  let s = Math.floor(seed * 2147483646) + 1;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Where to show the XP popup: the pointer, or the element's centre for keyboard clicks. */
export function popupPoint(e: ReactMouseEvent<HTMLElement>): { x: number; y: number } {
  if (e.detail === 0 || (e.clientX === 0 && e.clientY === 0)) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return { x: e.clientX, y: e.clientY };
}

/** How deep each size of plant roots: herbs stay in the topsoil, bushes reach the subsoil, trees go deep. */
export const ROOT_DEPTH: Record<PlantSize, RootDepth> = { small: 'shallow', medium: 'medium', large: 'deep' };

/** "0-0.3 m deep" or "below 30 m" for a soil layer, in the player's language. */
export function depthRangeText(layer: (typeof LAYERS)[number], t: TFunction, lang: string): string {
  const metres = (m: number) => m.toLocaleString(lang);
  return layer.to === null ? t('depthBelow', { m: metres(layer.from) }) : t('depthRange', { from: metres(layer.from), to: metres(layer.to) });
}
