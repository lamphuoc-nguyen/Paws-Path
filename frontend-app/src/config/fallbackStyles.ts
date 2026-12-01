import type { RequestParameters, ResourceType, StyleSpecification } from 'maplibre-gl';

import type { MapVariant } from '../components/HUD/StyleSwitcher';
import { makeKidStyle, type KidStyleOptions } from './kidStyles';

/**
 * Free, key-less basemaps used when MapTiler stops serving tiles (utils/mapTilerHealth.ts):
 * OpenFreeMap vector styles (OpenStreetMap data, same OpenMapTiles "building" layer the 3D
 * landmark view extrudes) and EOX Sentinel-2 cloudless imagery for the satellite globe.
 * Both need a visible credit, so the map shows its attribution while a fallback is in use.
 */
const OFM = 'https://tiles.openfreemap.org';

const OFM_STYLE: Record<Exclude<MapVariant, 'satellite'>, string> = {
    streets: `${OFM}/styles/liberty`,
    cartoon: `${OFM}/styles/bright`,
    pixel: `${OFM}/styles/bright`,
    dark: `${OFM}/styles/dark`,
};

const SATELLITE: StyleSpecification = {
    version: 8,
    glyphs: `${OFM}/fonts/{fontstack}/{range}.pbf`,
    sources: {
        satellite: {
            type: 'raster',
            tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],
            tileSize: 256,
            maxzoom: 14,
            attribution:
                '<a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless</a> by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016)',
        },
        // No layers: kept so the 3D landmark view still finds vector buildings to extrude.
        openmaptiles: {
            type: 'vector',
            url: `${OFM}/planet`,
            attribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
        },
    },
    layers: [{ id: 'satellite', type: 'raster', source: 'satellite' }],
};

const cache = new Map<string, Promise<StyleSpecification>>();

/** Fallback style for a variant. Vector styles drop their own 3D buildings (the landmark view adds its own). */
export function loadFallbackStyle(variant: MapVariant, kidOptions: KidStyleOptions = {}): Promise<StyleSpecification> {
    if (variant === 'satellite') return Promise.resolve(SATELLITE);
    const url = OFM_STYLE[variant];
    const cacheKey = `${variant}:${kidOptions.textured ? 'tex' : 'flat'}`;
    let style = cache.get(cacheKey);
    if (!style) {
        style = fetch(url)
            .then((r) => r.json() as Promise<StyleSpecification>)
            .then((s) => {
                const cleaned = { ...s, layers: s.layers.filter((l) => l.type !== 'fill-extrusion') };
                if (variant === 'cartoon' || variant === 'pixel') {
                    return makeKidStyle(cleaned, variant, kidOptions);
                }
                return cleaned;
            });
        style.catch(() => cache.delete(cacheKey));
        cache.set(cacheKey, style);
    }
    return style;
}

/**
 * OpenFreeMap serves single fonts only, but the game's own labels ask for stacks such as
 * "Noto Sans Regular,Arial Unicode MS Regular". Point those requests at the closest Noto font.
 */
export function transformMapRequest(url: string, type?: ResourceType): RequestParameters {
    if (type === 'Glyphs' && url.startsWith(`${OFM}/fonts/`)) {
        const match = url.match(/\/fonts\/([^/]+)\/([^/]+)$/);
        if (match) {
            const first = decodeURIComponent(match[1]).split(',')[0];
            const font = /bold/i.test(first) ? 'Noto Sans Bold' : /italic/i.test(first) ? 'Noto Sans Italic' : 'Noto Sans Regular';
            return { url: `${OFM}/fonts/${encodeURIComponent(font)}/${match[2]}` };
        }
    }
    return { url };
}
