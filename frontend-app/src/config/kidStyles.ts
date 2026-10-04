import type { LayerSpecification, StyleSpecification } from 'maplibre-gl';

/**
 * Kid-friendly globe styles built from MapTiler "basic-v2" (same vector tiles as the other styles):
 * - cartoon: flat, bright storybook colours, thick white borders, fewer and bolder labels.
 * - pixel:   the cartoon palette (a bit punchier) rendered at low resolution and upscaled with
 *            nearest-neighbour by MapContainer (see PIXEL_RATIO), so the globe looks like pixel art.
 */
export type KidStyle = 'cartoon' | 'pixel';

/** Fraction of the device resolution the pixel globe is drawn at (lower = chunkier pixels). */
export const PIXEL_RATIO = 0.34;

const PALETTE = {
    cartoon: {
        land: '#a8e070',
        water: '#4cc3ff',
        waterOutline: '#2b8fd6',
        grass: '#8fd65b',
        wood: '#6cc96a',
        sand: '#ffe08a',
        ice: '#ffffff',
        residential: '#f6e7b6',
        border: '#ffffff',
        borderCasing: '#3f6b2a',
        road: '#fffaf0',
        label: '#22304a',
        halo: '#ffffff',
    },
    pixel: {
        land: '#7fd14a',
        water: '#2f9bff',
        waterOutline: '#1f6fd1',
        grass: '#6cc23c',
        wood: '#2f9a45',
        sand: '#ffd35a',
        ice: '#f4fbff',
        residential: '#e9d48f',
        border: '#fff7c2',
        borderCasing: '#2f5a1c',
        road: '#fff3c4',
        label: '#1b2440',
        halo: '#ffffff',
    },
} as const;

/** Labels kept per style (by basemap layer id); everything else (roads, POIs, airports) is dropped. */
const KEEP_LABELS: Record<KidStyle, ReadonlySet<string>> = {
    cartoon: new Set(['Continent labels', 'Country labels', 'City labels']),
    // Small text turns to mush at pixel resolution: only the big names.
    pixel: new Set(['Continent labels', 'Country labels']),
};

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

export function makeKidStyle(base: StyleSpecification, mode: KidStyle): StyleSpecification {
    const c = PALETTE[mode];
    const labelScale = mode === 'pixel' ? 1.5 : 1.15;
    const layers: LayerSpecification[] = [];

    for (const layer of base.layers) {
        const l = structuredClone(layer) as LayerSpecification & { paint?: Record<string, unknown>; layout?: Record<string, unknown> };
        const src = 'source-layer' in l ? l['source-layer'] : undefined;

        if (l.type === 'background') {
            l.paint = { 'background-color': c.land };
        } else if (l.type === 'fill') {
            if (src === 'water') {
                l.paint = { 'fill-color': c.water, 'fill-outline-color': c.waterOutline, 'fill-antialias': mode !== 'pixel' };
            } else if (src === 'globallandcover' || src === 'landcover') {
                const color = /glacier|ice/i.test(l.id) ? c.ice : /sand/i.test(l.id) ? c.sand : /forest|wood/i.test(l.id) ? c.wood : c.grass;
                l.paint = { 'fill-color': color, 'fill-opacity': /glacier|ice|sand/i.test(l.id) ? 1 : 0.85 };
            } else if (src === 'landuse') {
                l.paint = { 'fill-color': c.residential, 'fill-opacity': 0.7 };
            } else if (src === 'building') {
                l.paint = { 'fill-color': '#f2c5a0', 'fill-outline-color': '#c98a5a' };
            } else if (src === 'transportation') {
                continue; // bridges/piers: visual noise for kids
            }
        } else if (l.type === 'line') {
            if (src === 'waterway') {
                l.paint = { ...(l.paint ?? {}), 'line-color': c.water };
            } else if (src === 'boundary') {
                if (!/country/i.test(l.id)) continue; // keep only country borders
                layers.push({
                    id: `${l.id} casing`,
                    type: 'line',
                    source: l.source,
                    'source-layer': src!,
                    filter: l.filter,
                    layout: { 'line-join': 'round', 'line-cap': 'round' },
                    paint: { 'line-color': c.borderCasing, 'line-opacity': 0.35, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 3, 6, 7] },
                } as LayerSpecification);
                l.layout = { ...(l.layout ?? {}), 'line-join': 'round', 'line-cap': 'round' };
                l.paint = { 'line-color': c.border, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.4, 6, 3.5] };
            } else if (src === 'transportation') {
                if (!/road network/i.test(l.id)) continue; // drop paths, rail, transit
                l.paint = { ...(l.paint ?? {}), 'line-color': c.road, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 5, 0, 7, 0.9] };
            } else if (src === 'aeroway') {
                continue;
            }
        } else if (l.type === 'symbol') {
            if (!KEEP_LABELS[mode].has(l.id)) continue;
            const size = l.layout?.['text-size'];
            l.layout = {
                ...(l.layout ?? {}),
                'text-size': scaleSize(size, labelScale) as number,
                'text-transform': l.id === 'Country labels' || l.id === 'Continent labels' ? 'uppercase' : 'none',
                'text-letter-spacing': 0.05,
            };
            l.paint = { 'text-color': c.label, 'text-halo-color': c.halo, 'text-halo-width': 2.2, 'text-halo-blur': 0 };
        }
        layers.push(l);
    }

    return { ...base, name: `paws-${mode}`, layers };
}

const cache = new Map<KidStyle, Promise<StyleSpecification>>();

/** Loads (once per session) and transforms the base style for a kid-friendly variant. */
export function loadKidStyle(mode: KidStyle, baseUrl: string): Promise<StyleSpecification> {
    let p = cache.get(mode);
    if (!p) {
        p = fetch(baseUrl)
            .then((r) => {
                if (!r.ok) throw new Error(`style ${r.status}`);
                return r.json() as Promise<StyleSpecification>;
            })
            .then((base) => makeKidStyle(base, mode))
            .catch((e) => {
                cache.delete(mode);
                throw e;
            });
        cache.set(mode, p);
    }
    return p;
}
