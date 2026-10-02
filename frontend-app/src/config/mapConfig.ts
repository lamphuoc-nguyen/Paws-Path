import type { MapVariant } from '../components/HUD/StyleSwitcher';

export const MAP_STYLES: Record<MapVariant, string> = {
  satellite: 'https://api.maptiler.com/maps/hybrid-v4/style.json',
  streets: 'https://api.maptiler.com/maps/streets-v4/style.json',
  dark: 'https://api.maptiler.com/maps/topo-v2-dark/style.json',
  // Kid-friendly styles are recoloured in the browser from this base (see config/kidStyles.ts).
  cartoon: 'https://api.maptiler.com/maps/basic-v2/style.json',
  pixel: 'https://api.maptiler.com/maps/basic-v2/style.json',
};

export const GLOBE_VIEW = { longitude: 105.8, latitude: 14.0, zoom: 2, pitch: 20, bearing: 0 };
export const FLY_DURATION = 2000;
export const CROSS_SECTION_ZOOM_THRESHOLD = 5;
export const ZOOMED_IN_ZOOM = 6;

export const INTERACTIVE_COUNTRIES: Record<string, { name: string; slug: string; coordinates: [number, number] }> = {
  VN: { name: 'Vietnam', slug: 'viet-nam', coordinates: [108.2772, 14.0583] },
  JP: { name: 'Japan', slug: 'japan', coordinates: [138.2529, 36.2048] }
};