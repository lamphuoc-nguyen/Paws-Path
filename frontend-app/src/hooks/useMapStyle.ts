import { useState, useEffect } from 'react';
import { MAPTILER_KEY } from '../config/maptiler';
import type { StyleSpecification } from 'maplibre-gl';
import { MAP_STYLES } from '../config/mapConfig';
import { loadKidStyle } from '../config/kidStyles';
import type { KidStyle } from '../config/kidStyles';
import type { MapVariant } from '../components/HUD/StyleSwitcher';

const KID_STYLES: KidStyle[] = ['cartoon', 'pixel'];
const urlOf = (variant: MapVariant) => `${MAP_STYLES[variant]}?key=${MAPTILER_KEY}`;

/**
 * Basemap style for a variant. MapTiler styles are URLs; the kid-friendly "cartoon" and "pixel"
 * styles are built in the browser from a base style. Both are preloaded once so switching to
 * them is instant; until one is ready the plain "streets" map stands in.
 */
export function useMapStyle(mapVariant: MapVariant): string | StyleSpecification {
  const [kid, setKid] = useState<Partial<Record<KidStyle, StyleSpecification>>>({});

  useEffect(() => {
    let cancelled = false;
    for (const mode of KID_STYLES) {
      loadKidStyle(mode, urlOf(mode))
        .then((s) => !cancelled && setKid((k) => ({ ...k, [mode]: s })))
        .catch((err) => console.error(`Failed to build the ${mode} map style`, err));
    }
    return () => {
      cancelled = true;
    };
  }, []);

  if (mapVariant === 'cartoon' || mapVariant === 'pixel') return kid[mapVariant] ?? urlOf('streets');
  return urlOf(mapVariant);
}
