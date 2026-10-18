import { useEffect, useState } from 'react';
import type { FeatureCollection } from 'geojson';

import { earthService } from '../services/earthService';
import { INTERACTIVE_COUNTRIES } from '../config/mapConfig';

/** The selected country's province shapes (null until they load, or with no country open). */
export function useCountryProvinces(selectedCountry: string | null) {
  /** The last loaded provinces, tagged with the country they belong to. */
  const [loadedProvinces, setLoadedProvinces] = useState<{ slug: string; data: FeatureCollection } | null>(null);
  const activeSlug = selectedCountry ? INTERACTIVE_COUNTRIES[selectedCountry]?.slug : null;

  useEffect(() => {
    if (!selectedCountry || !activeSlug || loadedProvinces?.slug === activeSlug) return;
    let cancelled = false;
    earthService.getProvincesGeoJson(activeSlug)
      .then((data: FeatureCollection) => {
        if (!cancelled) setLoadedProvinces({ slug: activeSlug, data });
      })
      .catch(err => console.error("Failed to fetch provinces GeoJSON", err));
    return () => {
      cancelled = true;
    };
  }, [selectedCountry, activeSlug, loadedProvinces?.slug]);

  // Only the selected country's provinces count; another country's stay cached until replaced.
  return selectedCountry && activeSlug && loadedProvinces?.slug === activeSlug ? loadedProvinces.data : null;
}
