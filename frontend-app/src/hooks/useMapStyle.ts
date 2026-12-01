import { useState, useEffect } from 'react';
import { MAPTILER_KEY } from '../config/maptiler';
import type { StyleSpecification } from 'maplibre-gl';
import { MAP_STYLES } from '../config/mapConfig';
import { loadFallbackStyle } from '../config/fallbackStyles';
import { loadKidStyle } from '../config/kidStyles';
import { useMapTilerHealth } from '../utils/mapTilerHealth';
import type { KidStyle } from '../config/kidStyles';
import type { MapVariant } from '../components/HUD/StyleSwitcher';

const KID_STYLES: KidStyle[] = ['cartoon', 'pixel'];
const urlOf = (variant: MapVariant) => `${MAP_STYLES[variant]}?key=${MAPTILER_KEY}`;

/**
 * Basemap style for a variant. MapTiler styles are URLs; the kid-friendly "cartoon" and "pixel"
 * styles are built in the browser from a base style. Both are preloaded once so switching to
 * them is instant; until one is ready the plain "streets" map stands in. If MapTiler stops serving
 * tiles (quota used up), every variant switches to a free fallback style (config/fallbackStyles.ts).
 */
export function useMapStyle(mapVariant: MapVariant): string | StyleSpecification {
  const [kid, setKid] = useState<Partial<Record<KidStyle, StyleSpecification>>>({});
  const [fallback, setFallback] = useState<Partial<Record<MapVariant, StyleSpecification>>>({});
  const down = useMapTilerHealth() === 'down';

  useEffect(() => {
    if (!down || fallback[mapVariant]) return;
    let cancelled = false;
    loadFallbackStyle(mapVariant, { textured: true })
      .then((s) => !cancelled && setFallback((f) => ({ ...f, [mapVariant]: s })))
      .catch((err) => console.error(`Failed to load the fallback ${mapVariant} map style`, err));
    return () => {
      cancelled = true;
    };
  }, [down, mapVariant, fallback]);

  useEffect(() => {
    let cancelled = false;
    for (const mode of KID_STYLES) {
      loadKidStyle(mode, urlOf(mode), { textured: true })
        .then((s) => !cancelled && setKid((k) => ({ ...k, [mode]: s })))
        .catch((err) => console.error(`Failed to build the ${mode} map style`, err));
    }
    return () => {
      cancelled = true;
    };
  }, []);

  if (down && fallback[mapVariant]) return fallback[mapVariant];
  if (mapVariant === 'cartoon' || mapVariant === 'pixel') return kid[mapVariant] ?? urlOf('streets');
  return urlOf(mapVariant);
}
