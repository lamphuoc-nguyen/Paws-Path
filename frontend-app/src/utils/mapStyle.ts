/**
 * Map style helpers for the main globe: the projection for the graphics tier, and hiding place
 * names that use another country's claim on Vietnam's seas and islands.
 */
import type { FilterSpecification, LayerSpecification, Map as MapLibreMap } from 'maplibre-gl';
import type { GraphicsTier } from '../hooks/useWeather';
import type { MapVariant } from '../components/HUD/StyleSwitcher';

/** Atmosphere & sky palette per globe variant so bright kid-friendly styles glow in daylight. */
function skyForVariant(variant: MapVariant = 'cartoon') {
  switch (variant) {
    case 'cartoon':
      return {
        'sky-color': '#5ecbff',
        'sky-horizon-blend': 0.55,
        'horizon-color': '#e8fbff',
        'horizon-fog-blend': 0.25,
        'fog-color': '#9ae5ff',
        'fog-ground-blend': 0.18,
        'atmosphere-blend': 0.85,
      };
    case 'pixel':
      return {
        'sky-color': '#3b82f6',
        'sky-horizon-blend': 0.45,
        'horizon-color': '#bae6fd',
        'horizon-fog-blend': 0.2,
        'fog-color': '#60a5fa',
        'fog-ground-blend': 0.16,
        'atmosphere-blend': 0.72,
      };
    case 'satellite':
      return {
        'sky-color': '#38bdf8',
        'sky-horizon-blend': 0.55,
        'horizon-color': '#d6f3ff',
        'horizon-fog-blend': 0.2,
        'fog-color': '#38bdf8',
        'fog-ground-blend': 0.22,
        'atmosphere-blend': 0.85,
      };
    case 'streets':
      return {
        'sky-color': '#7dd3fc',
        'sky-horizon-blend': 0.5,
        'horizon-color': '#f0f9ff',
        'horizon-fog-blend': 0.2,
        'fog-color': '#bae6fd',
        'fog-ground-blend': 0.22,
        'atmosphere-blend': 0.78,
      };
    case 'dark':
    default:
      return {
        'sky-color': '#1e3a8a',
        'sky-horizon-blend': 0.45,
        'horizon-color': '#38bdf8',
        'horizon-fog-blend': 0.15,
        'fog-color': '#0a0a1a',
        'fog-ground-blend': 0.75,
        'atmosphere-blend': 0.65,
      };
  }
}

/** Globe with a sky halo (medium and high tiers), or a flat map without it (low tier). */
export function applyGlobeProjection(map: MapLibreMap, tier: GraphicsTier, variant: MapVariant = 'cartoon') {
  if (tier === 'low') {
    // Low tier: flat 2-D Mercator — skip globe WebGL, no atmosphere overhead.
    map.setProjection({ type: 'mercator' });
    // Mercator projection renders incorrectly (tiled / tilted) when pitch
    // is non-zero at low zoom levels. Force pitch to 0 immediately.
    if (map.getPitch() !== 0) {
      map.easeTo({ pitch: 0, duration: 300 });
    }
    // Remove sky so the atmosphere shader doesn't run.
    try { map.setSky({}); } catch { /* not all styles support setSky */ }
  } else {
    // Medium / High: full 3-D globe with variant-matched atmospheric sky halo.
    map.setProjection({ type: 'globe' });
    try {
      map.setSky(skyForVariant(variant));
    } catch {
      /* not all styles support setSky */
    }
  }
}

/**
 * Brightens and enriches satellite raster tiles so real-Earth imagery looks sunny, vivid and
 * kid-friendly (emerald continents and azure seas instead of dark muddy tones).
 */
export function enhanceMapVariantStyle(map: MapLibreMap, variant: MapVariant) {
  if (variant !== 'satellite') return;
  const style = map.getStyle();
  if (!style?.layers) return;

  for (const layer of style.layers) {
    if (layer.type !== 'raster') continue;
    if (layer.id.startsWith('mt-weather-')) continue;
    try {
      map.setPaintProperty(layer.id, 'raster-brightness-min', 0.14);
      map.setPaintProperty(layer.id, 'raster-saturation', 0.34);
      map.setPaintProperty(layer.id, 'raster-contrast', 0.08);
    } catch {
      /* ignore non-editable raster layers */
    }
  }
}

/** One check per word and name property: the label must not contain the word. */
function forbiddenNameConditions(): unknown[] {
  const forbiddenWords = ['south china sea', 'sansha', 'nansha', 'paracel', 'spratly', 'xisha'];
  const textProperties = ['name:en', 'name', 'name:latin', 'name_en', 'name_int', 'name:nonlatin'];

  const conditions: unknown[] = [];
  forbiddenWords.forEach(word => {
    textProperties.forEach(prop => {
      conditions.push([
        '==',
        ['index-of', word, ['downcase', ['to-string', ['coalesce', ['get', prop], '']]]],
        -1
      ]);
    });
  });
  return conditions;
}

/**
 * Hides symbol labels whose name mentions a forbidden word, keeping each layer's own filter.
 * `originalFilters` remembers those filters by layer id across calls (cleared on a style switch).
 */
export function hideDisputedNames(map: MapLibreMap, originalFilters: Record<string, unknown>) {
  const style = map.getStyle();
  if (!style || !style.layers) return;

  const conditions = forbiddenNameConditions();

  style.layers.forEach((layer: LayerSpecification) => {
    // Skip custom app layers, weather SDK-managed layers, and non-symbol types.
    // The weather SDK owns its own layers (prefixed 'mt-weather-') and
    // calling setFilter on them causes 'detached layer' errors.
    if (!layer.id) return;
    if (layer.id.startsWith('custom-')) return;
    if (layer.id.startsWith('mt-weather-')) return;
    if (layer.id === 'city-weather-labels') return;

    // CRITICAL: Only apply content-filter expressions to 'symbol' layers.
    // Line/fill layers (waterway, water-area, etc.) use old-style 'in' filters
    // where array values must be strings — injecting expression conditions into
    // them causes: "string expected, array found".
    if (layer.type !== 'symbol') return;

    const textField = (layer.layout as Record<string, unknown> | undefined)?.['text-field'];
    if (!textField) return;
    const textStr = JSON.stringify(textField);
    if (!textStr.includes('name')) return;

    // Remember the layer's own filter. Read it from the map each time: a style switch can
    // replace a layer without a 'style.load' (diffed styles), so a cached value may belong to
    // the previous style. Only when the current filter is already ours (it contains the
    // forbidden-words check) do we fall back to the cached original.
    let current: unknown;
    try {
      current = map.getFilter(layer.id);
    } catch {
      return; // layer may not be ready yet
    }
    const isOurs = Array.isArray(current) && current[0] === 'case' && JSON.stringify(current).includes('south china sea');
    if (!isOurs) originalFilters[layer.id] = current ?? null;

    const convertOldToNew = (f: unknown): unknown => {
      if (!Array.isArray(f) || f.length === 0) return f;
      const op = f[0];

      const getKey = (k: string) => k === '$type' ? ['geometry-type'] : k === '$id' ? ['id'] : ['get', k];

      if (['==', '!=', '>', '<', '>=', '<='].includes(op) && typeof f[1] === 'string') {
        return [op, getKey(f[1]), f[2]];
      }
      if (op === 'in' && typeof f[1] === 'string') {
        return ['in', getKey(f[1]), ['literal', f.slice(2)]];
      }
      if (op === '!in' && typeof f[1] === 'string') {
        return ['!', ['in', getKey(f[1]), ['literal', f.slice(2)]]];
      }
      if (op === 'has' && typeof f[1] === 'string') {
        return f[1] === '$type' || f[1] === '$id' ? true : ['has', f[1]];
      }
      if (op === '!has' && typeof f[1] === 'string') {
        return f[1] === '$type' || f[1] === '$id' ? false : ['!', ['has', f[1]]];
      }
      if (['all', 'any'].includes(op)) {
        return [op, ...f.slice(1).map(convertOldToNew)];
      }
      if (op === 'none') {
        return ['!', ['any', ...f.slice(1).map(convertOldToNew)]];
      }
      return f;
    };

    const baseFilter = convertOldToNew(originalFilters[layer.id]);

    let newFilter: unknown[];
    if (baseFilter && Array.isArray(baseFilter)) {
      newFilter = ['all', baseFilter, ...conditions];
    } else {
      newFilter = ['all', ...conditions];
    }

    // Force MapLibre to parse this strictly as a new expression
    const finalFilter = ['case', newFilter, true, false];

    try {
      map.setFilter(layer.id, finalFilter as FilterSpecification);
    } catch (err) {
      console.warn(`[applyFilters] Could not apply filter to layer ${layer.id}`, err);
    }
  });
}
