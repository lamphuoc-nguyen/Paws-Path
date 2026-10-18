type ProvinceFeature = { properties?: { slug?: string; name?: string; center_lat?: number; center_lng?: number; region?: string | null } | null };

/** "dak-lak" -> "Dak Lak": the fallback when the real name hasn't loaded. */
export function slugToTitle(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * The province's real name from the provinces GeoJSON ("Đắk Lắk", with its accents), falling back
 * to the title-cased slug while the GeoJSON is loading.
 */
export function provinceDisplayName(slug: string, geoJson: { features?: ProvinceFeature[] } | null | undefined): string {
  const name = geoJson?.features?.find((f) => f.properties?.slug === slug)?.properties?.name;
  return name?.trim() || slugToTitle(slug);
}

/** The province's centre (from the provinces GeoJSON), or null while it's loading. */
export function provinceCenter(slug: string, geoJson: { features?: ProvinceFeature[] } | null | undefined): { lat: number; lng: number } | null {
  const props = geoJson?.features?.find((f) => f.properties?.slug === slug)?.properties;
  return typeof props?.center_lat === 'number' && typeof props?.center_lng === 'number'
    ? { lat: props.center_lat, lng: props.center_lng }
    : null;
}

/** The province's natural region ("delta", "rainforest"...) from the provinces GeoJSON, or null. */
export function provinceRegion(slug: string, geoJson: { features?: ProvinceFeature[] } | null | undefined): string | null {
  return geoJson?.features?.find((f) => f.properties?.slug === slug)?.properties?.region ?? null;
}
