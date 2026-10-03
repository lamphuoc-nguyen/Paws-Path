import { useSyncExternalStore } from 'react';

import { MAPTILER_KEY } from '../config/maptiler';

/**
 * Is MapTiler serving map tiles? When the key runs out of quota (or is blocked) MapTiler still
 * answers style/TileJSON requests but refuses tiles, and the globe goes blank. We probe one tile
 * at start-up and also count tile errors from the live map; once MapTiler is "down" the map
 * switches to free fallback styles (config/fallbackStyles.ts) for the rest of the session.
 */
type Health = 'checking' | 'ok' | 'down';

let health: Health = 'checking';
const listeners = new Set<() => void>();

function set(next: Health) {
    if (health === next || health === 'down') return;
    health = next;
    listeners.forEach((l) => l());
}

/** Tile errors from MapTiler sources before giving up on it (one bad tile is not an outage). */
const ERRORS_TO_FAIL = 3;
let errors = 0;

/** Call for each map 'error' event; switches to the fallback after a few MapTiler tile failures. */
export function reportMapError(url: string | undefined) {
    if (!url?.includes('api.maptiler.com')) return;
    errors += 1;
    if (errors >= ERRORS_TO_FAIL) set('down');
}

async function probe() {
    try {
        const tilejson = await fetch(`https://api.maptiler.com/tiles/v4/tiles.json?key=${MAPTILER_KEY}`);
        if (!tilejson.ok) return set('down');
        const { tiles } = (await tilejson.json()) as { tiles: string[] };
        const tile = await fetch(tiles[0].replace('{z}', '0').replace('{x}', '0').replace('{y}', '0'));
        set(tile.ok ? 'ok' : 'down');
    } catch {
        // A refused tile has no CORS headers, so it surfaces as a network error.
        set(navigator.onLine ? 'down' : 'ok');
    }
}

let probed = false;

function subscribe(listener: () => void) {
    listeners.add(listener);
    // The first subscriber (on mount, not during render) starts the one-off probe.
    if (!probed) {
        probed = true;
        void probe();
    }
    return () => listeners.delete(listener);
}

/** 'checking' until the start-up probe answers, then 'ok' or 'down'. */
export function useMapTilerHealth(): Health {
    return useSyncExternalStore(subscribe, () => health);
}
