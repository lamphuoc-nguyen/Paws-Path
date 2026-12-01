import type { Map as MapLibreMap } from 'maplibre-gl';

/**
 * Asset catalog & MapLibre image loader for custom illustrated Earth globe textures and living sprites.
 * Kept centralized here so components never hard-code public asset paths (ui-rules.md 2.3).
 */

export const GLOBE_PATTERN_IDS = {
  cartoon: {
    ocean: 'globe-tex-ocean-cartoon',
    land: 'globe-tex-land-cartoon',
    forest: 'globe-tex-forest-cartoon',
    sand: 'globe-tex-sand-cartoon',
    ice: 'globe-tex-ice-cartoon',
  },
  pixel: {
    ocean: 'globe-tex-ocean-pixel',
    land: 'globe-tex-land-pixel',
    forest: 'globe-tex-forest-pixel',
    sand: 'globe-tex-sand-pixel',
    ice: 'globe-tex-ice-pixel',
  },
  cloudFog: 'globe-tex-cloud-fog',
} as const;

export const GLOBE_SPRITE_IDS = {
  cloud1: 'globe-sprite-cloud-1',
  cloud2: 'globe-sprite-cloud-2',
  whale: 'globe-sprite-whale',
  sailboat: 'globe-sprite-sailboat',
  balloon: 'globe-sprite-balloon',
  compass: 'globe-sprite-compass',
  dolphin: 'globe-sprite-dolphin',
  penguin: 'globe-sprite-penguin',
  camel: 'globe-sprite-camel',
  sparkle: 'globe-sprite-sparkle',
} as const;

interface ImageAsset {
  src: string;
  pixelRatio: number;
}

const IMAGE_CATALOG: Record<string, ImageAsset> = {
  // Seamless Storybook Cartoon biome patterns (2x retina painted tiles)
  [GLOBE_PATTERN_IDS.cartoon.ocean]: { src: '/images/globe-textures/ocean-cartoon.png', pixelRatio: 2 },
  [GLOBE_PATTERN_IDS.cartoon.land]: { src: '/images/globe-textures/land-cartoon.png', pixelRatio: 2 },
  [GLOBE_PATTERN_IDS.cartoon.forest]: { src: '/images/globe-textures/forest-cartoon.png', pixelRatio: 2 },
  [GLOBE_PATTERN_IDS.cartoon.sand]: { src: '/images/globe-textures/sand-cartoon.png', pixelRatio: 2 },
  [GLOBE_PATTERN_IDS.cartoon.ice]: { src: '/images/globe-textures/ice-cartoon.png', pixelRatio: 2 },

  // Seamless 16-bit Pixel Overworld biome patterns (1x crisp pixel tiles)
  [GLOBE_PATTERN_IDS.pixel.ocean]: { src: '/images/globe-textures/ocean-pixel.png', pixelRatio: 1 },
  [GLOBE_PATTERN_IDS.pixel.land]: { src: '/images/globe-textures/land-pixel.png', pixelRatio: 1 },
  [GLOBE_PATTERN_IDS.pixel.forest]: { src: '/images/globe-textures/forest-pixel.png', pixelRatio: 1 },
  [GLOBE_PATTERN_IDS.pixel.sand]: { src: '/images/globe-textures/sand-pixel.png', pixelRatio: 1 },
  [GLOBE_PATTERN_IDS.pixel.ice]: { src: '/images/globe-textures/ice-pixel.png', pixelRatio: 1 },

  // Dreamy fluffy cloud-blanket fog of war pattern
  [GLOBE_PATTERN_IDS.cloudFog]: { src: '/images/globe-textures/cloud-fog.png', pixelRatio: 2 },

  // Illustrated living-globe sprites (2x retina transparent PNGs)
  [GLOBE_SPRITE_IDS.cloud1]: { src: '/images/globe-textures/sprite-cloud-1.png', pixelRatio: 2 },
  [GLOBE_SPRITE_IDS.cloud2]: { src: '/images/globe-textures/sprite-cloud-2.png', pixelRatio: 2 },
  [GLOBE_SPRITE_IDS.whale]: { src: '/images/globe-textures/sprite-whale.png', pixelRatio: 2 },
  [GLOBE_SPRITE_IDS.sailboat]: { src: '/images/globe-textures/sprite-sailboat.png', pixelRatio: 2 },
  [GLOBE_SPRITE_IDS.balloon]: { src: '/images/globe-textures/sprite-balloon.png', pixelRatio: 2 },
  [GLOBE_SPRITE_IDS.compass]: { src: '/images/globe-textures/sprite-compass.png', pixelRatio: 2 },
  [GLOBE_SPRITE_IDS.dolphin]: { src: '/images/globe-textures/sprite-dolphin.png', pixelRatio: 2 },
  [GLOBE_SPRITE_IDS.penguin]: { src: '/images/globe-textures/sprite-penguin.png', pixelRatio: 2 },
  [GLOBE_SPRITE_IDS.camel]: { src: '/images/globe-textures/sprite-camel.png', pixelRatio: 2 },
  [GLOBE_SPRITE_IDS.sparkle]: { src: '/images/globe-textures/sprite-sparkle.png', pixelRatio: 2 },
};

const ALL_IDS = Object.keys(IMAGE_CATALOG);

/** Decoded HTMLImageElement cache shared across style switches so patterns attach instantaneously. */
const decodedCache = new Map<string, Promise<HTMLImageElement>>();

function loadImage(src: string): Promise<HTMLImageElement> {
  let promise = decodedCache.get(src);
  if (!promise) {
    promise = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = (err) => {
        decodedCache.delete(src);
        reject(err);
      };
      img.src = src;
    });
    decodedCache.set(src, promise);
  }
  return promise;
}

/** Preloads a subset (or all) globe textures into browser memory ahead of style switches. */
export function preloadGlobeImages(ids: readonly string[] = ALL_IDS): void {
  for (const id of ids) {
    const asset = IMAGE_CATALOG[id];
    if (asset) void loadImage(asset.src).catch(() => undefined);
  }
}

/**
 * Registers all custom globe textures & living sprites onto a MapLibre map instance.
 * Returns a `handleMissing(id)` callback for MapLibre's `styleimagemissing` event so style switches
 * immediately re-attach cached textures without missing-image warnings.
 */
export function registerGlobeImages(map: MapLibreMap): {
  handleMissing: (id: string) => void;
  cancel: () => void;
} {
  let cancelled = false;

  const ensureOne = (id: string) => {
    const asset = IMAGE_CATALOG[id];
    if (!asset || map.hasImage(id)) return;
    void loadImage(asset.src)
      .then((img) => {
        if (cancelled || map.hasImage(id)) return;
        try {
          map.addImage(id, img, { pixelRatio: asset.pixelRatio });
        } catch {
          // Map may have been removed or style swapped mid-decode.
        }
      })
      .catch((err) => {
        console.warn(`[GlobeTextures] Could not load ${asset.src}`, err);
      });
  };

  for (const id of ALL_IDS) {
    ensureOne(id);
  }

  return {
    handleMissing: (id: string) => {
      if (id in IMAGE_CATALOG) ensureOne(id);
    },
    cancel: () => {
      cancelled = true;
    },
  };
}
