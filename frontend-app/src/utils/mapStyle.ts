/**
 * Map style helpers for the main globe: the projection for the graphics tier, and hiding place
 * names that use another country's claim on Vietnam's seas and islands.
 */
import type { FilterSpecification, LayerSpecification, Map as MapLibreMap } from 'maplibre-gl';
import type { GraphicsTier } from '../hooks/useWeather';

/** Globe with a sky halo (medium and high tiers), or a flat map without it (low tier). */
export function applyGlobeProjection(map: MapLibreMap, tier: GraphicsTier) {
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
    // Medium / High: full 3-D globe with atmospheric sky halo.
    map.setProjection({ type: 'globe' });
    map.setSky({
      'sky-color': '#88C6FC',
      'sky-horizon-blend': 0.5,
      'horizon-color': '#ffffff',
      'horizon-fog-blend': 0.1,
      'fog-color': '#0a0a1a',
      'fog-ground-blend': 0.9,
    });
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
