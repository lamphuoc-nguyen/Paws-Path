import type { LayerSpecification, StyleSpecification } from 'maplibre-gl';

import { GLOBE_PATTERN_IDS, preloadGlobeImages } from './globeTextures';

type FillPaint = NonNullable<Extract<LayerSpecification, { type: 'fill' }>['paint']>;

/**
 * Kid-friendly globe styles built from MapTiler "basic-v2" or OpenFreeMap "bright" vector tiles:
 * - cartoon: vibrant hand-painted storybook Earth with seamless watercolor biome patterns
 *            (turquoise waves, golden desert dunes, sunlit wildflower meadows, emerald woodlands,
 *            sparkling polar ice), tropical coral-reef coastline glow & sea foam, and crisp labels.
 * - pixel:   cozy 16-bit RPG overworld tile textures rendered at low resolution and upscaled with
 *            nearest-neighbour by MapContainer (see PIXEL_RATIO), so the globe looks like pixel art.
 */
export type KidStyle = 'cartoon' | 'pixel';

/** Fraction of the device resolution the pixel globe is drawn at (lower = chunkier pixels). */
export const PIXEL_RATIO = 0.34;

export interface KidStyleOptions {
  /**
   * Layer custom seamless biome `fill-pattern` / `background-pattern` textures on top of base colours.
   * Requires the map to register `GLOBE_PATTERN_IDS` (GlobeMap's LivingGlobeLayer does this).
   * Defaults to `false` so standalone maps like MemoryTrip stay lightweight with zero missing-image logs.
   */
  textured?: boolean;
}

const PALETTE = {
  cartoon: {
    land: '#9ee46b',
    water: '#33b8f5',
    waterOutline: '#1d8cd6',
    reefGlow: '#5eead4',
    seaFoam: '#e6fcff',
    grass: '#88d957',
    wood: '#45b858',
    sand: '#fde088',
    ice: '#f2fbff',
    residential: '#f7e4ad',
    border: '#fffdf2',
    borderCasing: '#2e5d27',
    road: '#fffaf0',
    label: '#1d2d44',
    halo: '#fffdf7',
  },
  pixel: {
    land: '#7fd14a',
    water: '#2494f5',
    waterOutline: '#1868c7',
    reefGlow: '#38e8d4',
    seaFoam: '#d9f8ff',
    grass: '#6ac43b',
    wood: '#2f9a45',
    sand: '#ffd35a',
    ice: '#effaff',
    residential: '#e9d48f',
    border: '#fff7c2',
    borderCasing: '#264f18',
    road: '#fff3c4',
    label: '#18223d',
    halo: '#ffffff',
  },
} as const;

/** Labels kept per style for MapTiler basic-v2; OpenFreeMap uses regex matching below. */
const KEEP_LABELS_MT: Record<KidStyle, ReadonlySet<string>> = {
  cartoon: new Set(['Continent labels', 'Country labels', 'City labels']),
  // Small text turns to mush at pixel resolution: only the big names.
  pixel: new Set(['Continent labels', 'Country labels']),
};

/** OpenFreeMap "bright" label layer matcher when running on the free fallback basemap. */
function isKeptLabelLayer(id: string, mode: KidStyle): boolean {
  if (KEEP_LABELS_MT[mode].has(id)) return true;
  if (/continent|country/i.test(id) && /label|name|place/i.test(id)) return true;
  if (mode === 'cartoon' && /city|capital/i.test(id) && /label|name|place/i.test(id)) return true;
  return false;
}

/**
 * Multiplies a text-size by k. Zoom expressions must stay top-level, so for interpolate/step the
 * numeric outputs are scaled; legacy {stops} functions likewise.
 */
function scaleSize(size: unknown, k: number): unknown {
  if (typeof size === 'number') return size * k;
  if (Array.isArray(size) && (size[0] === 'interpolate' || size[0] === 'step')) {
    const start = size[0] === 'interpolate' ? 3 : 2; // interpolate: [op, type, input, z, v, ...]; step: [op, input, v0, z, v, ...]
    const isOutput = (i: number) => i >= start && (size[0] === 'step' ? (i - start) % 2 === 0 : (i - start) % 2 === 1);
    // Outputs may be numbers or data expressions (match/case): wrap the latter in a multiply.
    return size.map((v, i) => (!isOutput(i) ? v : typeof v === 'number' ? v * k : ['*', v, k]));
  }
  if (size && typeof size === 'object' && 'stops' in size) {
    const f = size as { stops: [number, number][] };
    return { ...f, stops: f.stops.map(([z, v]) => [z, v * k]) };
  }
  return size ?? 12 * k;
}

type MutableLayer = LayerSpecification & {
  paint?: Record<string, unknown>;
  layout?: Record<string, unknown>;
  filter?: unknown;
  source?: string;
  'source-layer'?: string;
  minzoom?: number;
  maxzoom?: number;
};

/** Builds a matching seamless fill-pattern layer that preserves source, filter, and zoom bounds. */
function makeFillPatternOverlay(
  baseLayer: MutableLayer,
  patternId: string,
  opacity: unknown,
  antialias: boolean,
): LayerSpecification {
  return {
    id: `${baseLayer.id}-paws-pattern`,
    type: 'fill',
    source: baseLayer.source,
    'source-layer': baseLayer['source-layer'],
    ...(baseLayer.filter !== undefined ? { filter: structuredClone(baseLayer.filter) } : {}),
    ...(baseLayer.minzoom !== undefined ? { minzoom: baseLayer.minzoom } : {}),
    ...(baseLayer.maxzoom !== undefined ? { maxzoom: baseLayer.maxzoom } : {}),
    paint: {
      'fill-pattern': patternId,
      'fill-opacity': opacity,
      'fill-antialias': antialias,
    },
  } as LayerSpecification;
}

export function makeKidStyle(
  base: StyleSpecification,
  mode: KidStyle,
  options: KidStyleOptions = {},
): StyleSpecification {
  const c = PALETTE[mode];
  const pat = GLOBE_PATTERN_IDS[mode];
  const textured = options.textured === true;
  const labelScale = mode === 'pixel' ? 1.5 : 1.15;

  // Detect MapTiler styles that carry `globallandcover` (zoom 0..9). In MapTiler's planet schema,
  // barren deserts (Sahara, Arabia, Gobi, Outback) have NO `globallandcover` polygon — they are
  // the uncovered base ground while grass/crop/scrub/forest/snow sit on top!
  const hasGlobalLandcover = base.layers.some(
    (layer) => 'source-layer' in layer && layer['source-layer'] === 'globallandcover',
  );

  // Bucket terrain layers into strict z-order so grass, forests, and residential areas
  // NEVER overlap desert sand or polar ice/glaciers on either MapTiler or OpenFreeMap styles.
  const bgLayers: LayerSpecification[] = [];
  const globalMeadowLayers: LayerSpecification[] = [];
  const grassLayers: LayerSpecification[] = [];
  const forestLayers: LayerSpecification[] = [];
  const landuseLayers: LayerSpecification[] = [];
  const sandLayers: LayerSpecification[] = [];
  const iceLayers: LayerSpecification[] = [];
  const waterLayers: LayerSpecification[] = [];
  const iceShelfLayers: LayerSpecification[] = [];
  const topLayers: LayerSpecification[] = [];

  let addedCoastlineGlow = false;
  let vectorSourceName: string | undefined;
  let hasHighZoomIce = false;

  for (const layer of base.layers) {
    const l = structuredClone(layer) as MutableLayer;
    const src = l['source-layer'];
    if (l.source && (src === 'water' || src === 'landcover' || src === 'globallandcover')) {
      vectorSourceName = l.source;
    }

    if (l.type === 'background') {
      if (hasGlobalLandcover) {
        // At globe/continent zooms (0..9), uncovered ground is real barren desert (Sahara, Arabia,
        // Gobi, Outback). At street zoom (9+), smoothly transition uncovered ground to lush meadow
        // while high-zoom OSM `landcover` sand draws local deserts and beaches on top!
        l.paint = { 'background-color': c.sand };
        bgLayers.push(l);
        if (textured) {
          bgLayers.push({
            id: `${l.id}-paws-sand-pattern`,
            type: 'background',
            paint: {
              'background-pattern': pat.sand,
              'background-opacity': ['interpolate', ['linear'], ['zoom'], 8.2, 0.94, 9.6, 0],
            },
          } as LayerSpecification);
        }
        bgLayers.push({
          id: `${l.id}-paws-meadow-zoomed`,
          type: 'background',
          minzoom: 8,
          paint: {
            'background-color': c.land,
            'background-opacity': ['interpolate', ['linear'], ['zoom'], 8.2, 0, 9.6, 1],
          },
        } as LayerSpecification);
        if (textured) {
          bgLayers.push({
            id: `${l.id}-paws-meadow-zoomed-pattern`,
            type: 'background',
            minzoom: 8,
            paint: {
              'background-pattern': pat.land,
              'background-opacity': ['interpolate', ['linear'], ['zoom'], 8.2, 0, 9.6, mode === 'pixel' ? 0.9 : 0.88],
            },
          } as LayerSpecification);
        }
      } else {
        // OpenFreeMap fallback has no `globallandcover`, so default ground stays bright meadow.
        l.paint = { 'background-color': c.land };
        bgLayers.push(l);
        if (textured) {
          bgLayers.push({
            id: `${l.id}-paws-pattern`,
            type: 'background',
            paint: {
              'background-pattern': pat.land,
              'background-opacity': mode === 'pixel' ? 0.9 : 0.88,
            },
          } as LayerSpecification);
        }
      }
      continue;
    }

    if (l.type === 'fill') {
      if (src === 'water') {
        l.paint = {
          'fill-color': c.water,
          'fill-outline-color': c.waterOutline,
          'fill-antialias': mode !== 'pixel',
        };
        waterLayers.push(l);

        if (textured) {
          waterLayers.push(makeFillPatternOverlay(l, pat.ocean, mode === 'pixel' ? 0.92 : 0.9, mode !== 'pixel'));
        }

        // Tropical coral-reef shallows glow + sparkling white sea-foam rim hugging every coastline & island.
        if (!addedCoastlineGlow && l.source) {
          addedCoastlineGlow = true;
          waterLayers.push({
            id: 'paws-coast-shallows',
            type: 'line',
            source: l.source,
            'source-layer': src,
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: {
              'line-color': c.reefGlow,
              'line-width': ['interpolate', ['linear'], ['zoom'], 1, 4.5, 4, 8.5, 7, 13],
              'line-blur': mode === 'pixel' ? 0 : ['interpolate', ['linear'], ['zoom'], 1, 2.5, 4, 5, 7, 7],
              'line-opacity': mode === 'pixel' ? 0.42 : 0.48,
            },
          } as LayerSpecification);
          waterLayers.push({
            id: 'paws-coast-foam',
            type: 'line',
            source: l.source,
            'source-layer': src,
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: {
              'line-color': c.seaFoam,
              'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.2, 5, 2.5],
              'line-opacity': 0.82,
            },
          } as LayerSpecification);
        }
        continue;
      }

      if (src === 'globallandcover' || src === 'landcover' || src === 'park') {
        const isIceShelf = /ice[-_ ]?shelf/i.test(l.id);
        const isIce = isIceShelf || /glacier|ice|snow/i.test(l.id);
        const isSand = /sand|desert|barren/i.test(l.id);
        const isWood = /forest|wood|tree/i.test(l.id);

        if (isIce && src === 'landcover') hasHighZoomIce = true;

        // Extend MapTiler `globallandcover` layers from maxzoom 8 -> 10 (tiles carry data through z9)
        // with a smooth fade-out at z8.2..9.6 so switching to detailed OSM landcover never pops.
        if (src === 'globallandcover') {
          l.maxzoom = 10;
        }

        // Drop basic-v2's artificial minzoom 8 floor on `Sand` so OSM sand polygons show at any zoom.
        if (isSand && l.minzoom !== undefined && l.minzoom > 0) {
          delete l.minzoom;
        }

        const color = isIce ? c.ice : isSand ? c.sand : isWood ? c.wood : c.grass;
        const baseOpacity: FillPaint['fill-opacity'] =
          src === 'globallandcover'
            ? ['interpolate', ['linear'], ['zoom'], 8.2, isIce ? 1 : 0.9, 9.6, 0]
            : isIce || isSand
              ? 1
              : 0.85;

        l.paint = {
          'fill-color': color,
          'fill-opacity': baseOpacity,
          'fill-antialias': mode !== 'pixel',
        };

        const targetBucket = isIceShelf
          ? iceShelfLayers
          : isIce
            ? iceLayers
            : isSand
              ? sandLayers
              : isWood
                ? forestLayers
                : grassLayers;

        targetBucket.push(l);

        if (textured) {
          const patternId = isIce ? pat.ice : isSand ? pat.sand : isWood ? pat.forest : pat.land;
          const peakOpacity = isIce ? 0.94 : isSand ? 0.94 : isWood ? 0.86 : 0.8;
          const patternOpacity: unknown =
            src === 'globallandcover'
              ? ['interpolate', ['linear'], ['zoom'], 8.2, peakOpacity, 9.6, 0]
              : peakOpacity;
          targetBucket.push(makeFillPatternOverlay(l, patternId, patternOpacity, mode !== 'pixel'));
        }
        continue;
      }

      if (src === 'landuse') {
        l.paint = { 'fill-color': c.residential, 'fill-opacity': 0.55 };
        landuseLayers.push(l);
        continue;
      }

      if (src === 'building') {
        l.paint = { 'fill-color': '#f5cba7', 'fill-outline-color': '#c7834e' };
        topLayers.push(l);
        continue;
      }

      if (src === 'transportation' || src === 'aeroway') {
        continue; // bridges/piers/runways: visual noise for kids
      }

      topLayers.push(l);
      continue;
    }

    if (l.type === 'fill-extrusion') {
      continue; // 3D landmark view adds its own buildings
    }

    if (l.type === 'line') {
      if (src === 'waterway') {
        l.paint = { ...(l.paint ?? {}), 'line-color': c.water };
        topLayers.push(l);
      } else if (src === 'boundary') {
        if (!/country|admin_2|border/i.test(l.id) || /maritime|disputed/i.test(l.id)) continue;
        topLayers.push({
          id: `${l.id} casing`,
          type: 'line',
          source: l.source,
          'source-layer': src!,
          ...(l.filter ? { filter: l.filter } : {}),
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': c.borderCasing,
            'line-opacity': 0.34,
            'line-width': ['interpolate', ['linear'], ['zoom'], 1, 3, 6, 7],
          },
        } as LayerSpecification);
        l.layout = { ...(l.layout ?? {}), 'line-join': 'round', 'line-cap': 'round' };
        l.paint = {
          'line-color': c.border,
          'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.4, 6, 3.5],
        };
        topLayers.push(l);
      } else if (src === 'transportation') {
        if (!/road network|highway/i.test(l.id)) continue; // drop paths, rail, transit
        l.paint = {
          ...(l.paint ?? {}),
          'line-color': c.road,
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 5, 0, 7, 0.9],
        };
        topLayers.push(l);
      }
      continue;
    }

    if (l.type === 'symbol') {
      if (!isKeptLabelLayer(l.id, mode)) continue;
      const size = l.layout?.['text-size'];
      const isMajor = /country|continent/i.test(l.id);
      l.layout = {
        ...(l.layout ?? {}),
        'text-size': scaleSize(size, labelScale) as number,
        'text-transform': isMajor ? 'uppercase' : 'none',
        'text-letter-spacing': 0.06,
      };
      l.paint = {
        'text-color': c.label,
        'text-halo-color': c.halo,
        'text-halo-width': 2.5,
        'text-halo-blur': 0.4,
      };
      topLayers.push(l);
      continue;
    }

    topLayers.push(l);
  }

  // Paint all vegetated global landcover (`grass`, `crop`, `scrub`) in lush wildflower meadow
  // over the golden desert base — so green continents and golden deserts appear with true geography!
  if (hasGlobalLandcover && vectorSourceName) {
    const meadowBase: MutableLayer = {
      id: 'paws-global-meadow',
      type: 'fill',
      source: vectorSourceName,
      'source-layer': 'globallandcover',
      maxzoom: 10,
      filter: ['in', ['get', 'class'], ['literal', ['grass', 'crop', 'scrub']]],
      paint: {
        'fill-color': c.land,
        'fill-opacity': ['interpolate', ['linear'], ['zoom'], 8.2, 1, 9.6, 0],
        'fill-antialias': mode !== 'pixel',
      },
    };
    globalMeadowLayers.push(meadowBase);
    if (textured) {
      globalMeadowLayers.push(
        makeFillPatternOverlay(
          meadowBase,
          pat.land,
          ['interpolate', ['linear'], ['zoom'], 8.2, mode === 'pixel' ? 0.9 : 0.88, 9.6, 0],
          mode !== 'pixel',
        ),
      );
    }
  }

  // MapTiler basic-v2 only includes `globallandcover` snow and omits `landcover` ice;
  // add a matching `landcover` ice layer (zoom 0..15) so polar ice & glaciers stay crisp at every zoom!
  if (!hasHighZoomIce && vectorSourceName) {
    const detailedIce: MutableLayer = {
      id: 'paws-landcover-ice',
      type: 'fill',
      source: vectorSourceName,
      'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'ice'],
      paint: {
        'fill-color': c.ice,
        'fill-opacity': 1,
        'fill-antialias': mode !== 'pixel',
      },
    };
    iceLayers.push(detailedIce);
    if (textured) {
      iceLayers.push(makeFillPatternOverlay(detailedIce, pat.ice, 0.94, mode !== 'pixel'));
    }
  }

  const layers: LayerSpecification[] = [
    ...bgLayers,
    ...globalMeadowLayers,
    ...grassLayers,
    ...forestLayers,
    ...landuseLayers,
    ...sandLayers,
    ...iceLayers,
    ...waterLayers,
    ...iceShelfLayers,
    ...topLayers,
  ];

  return { ...base, name: `paws-${mode}${textured ? '-textured' : ''}`, layers };
}

const cache = new Map<string, Promise<StyleSpecification>>();

/** Loads (once per session) and transforms the base style for a kid-friendly variant. */
export function loadKidStyle(
  mode: KidStyle,
  baseUrl: string,
  options: KidStyleOptions = {},
): Promise<StyleSpecification> {
  const key = `${mode}:${baseUrl}:${options.textured ? 'tex' : 'flat'}`;
  if (options.textured) {
    preloadGlobeImages(Object.values(GLOBE_PATTERN_IDS[mode]));
  }
  let p = cache.get(key);
  if (!p) {
    p = fetch(baseUrl)
      .then((r) => {
        if (!r.ok) throw new Error(`style ${r.status}`);
        return r.json() as Promise<StyleSpecification>;
      })
      .then((base) => makeKidStyle(base, mode, options))
      .catch((e) => {
        cache.delete(key);
        throw e;
      });
    cache.set(key, p);
  }
  return p;
}
