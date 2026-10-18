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

/**
 * Countries you can click on the globe to explore province by province. `zoom` is how close the
 * camera flies in (default ZOOMED_IN_ZOOM): wide island countries need to start further out.
 */
export const INTERACTIVE_COUNTRIES: Record<string, { name: string; slug: string; coordinates: [number, number]; zoom?: number }> = {
  VN: { name: 'Vietnam', slug: 'viet-nam', coordinates: [108.2772, 14.0583] },
  JP: { name: 'Japan', slug: 'japan', coordinates: [137.5, 37.0], zoom: 4.6 },
  // The rest of Southeast Asia (V47).
  LA: { name: 'Laos', slug: 'laos', coordinates: [103.9, 18.3], zoom: 5.6 },
  KH: { name: 'Cambodia', slug: 'cambodia', coordinates: [104.9, 12.6], zoom: 6.2 },
  MM: { name: 'Myanmar', slug: 'myanmar', coordinates: [96.6, 19.4], zoom: 4.8 },
  TH: { name: 'Thailand', slug: 'thailand', coordinates: [100.9, 13.4], zoom: 5 },
  MY: { name: 'Malaysia', slug: 'malaysia', coordinates: [109.6, 3.9], zoom: 4.8 },
  SG: { name: 'Singapore', slug: 'singapore', coordinates: [103.82, 1.35], zoom: 9.6 },
  BN: { name: 'Brunei', slug: 'brunei', coordinates: [114.7, 4.55], zoom: 8.2 },
  ID: { name: 'Indonesia', slug: 'indonesia', coordinates: [118.0, -2.5], zoom: 3.7 },
  PH: { name: 'Philippines', slug: 'philippines', coordinates: [122.4, 12.2], zoom: 5 },
  TL: { name: 'Timor-Leste', slug: 'timor-leste', coordinates: [125.9, -8.8], zoom: 7.6 },
  // Europe (V49): mainland centres (the Canaries, the Azores and Madeira are reached by panning).
  GB: { name: 'United Kingdom', slug: 'united-kingdom', coordinates: [-2.8, 54.6], zoom: 4.6 },
  FR: { name: 'France', slug: 'france', coordinates: [2.4, 46.6], zoom: 4.9 },
  DE: { name: 'Germany', slug: 'germany', coordinates: [10.4, 51.1], zoom: 5.2 },
  IT: { name: 'Italy', slug: 'italy', coordinates: [12.6, 42.2], zoom: 4.9 },
  ES: { name: 'Spain', slug: 'spain', coordinates: [-3.6, 40.2], zoom: 5 },
  PT: { name: 'Portugal', slug: 'portugal', coordinates: [-8.2, 39.6], zoom: 5.8 },
  NL: { name: 'Netherlands', slug: 'netherlands', coordinates: [5.4, 52.2], zoom: 6.6 },
  CH: { name: 'Switzerland', slug: 'switzerland', coordinates: [8.2, 46.8], zoom: 7 },
  AT: { name: 'Austria', slug: 'austria', coordinates: [13.4, 47.6], zoom: 6.4 },
  PL: { name: 'Poland', slug: 'poland', coordinates: [19.3, 52.0], zoom: 5.4 },
  GR: { name: 'Greece', slug: 'greece', coordinates: [23.0, 38.6], zoom: 5.6 },
  NO: { name: 'Norway', slug: 'norway', coordinates: [14.5, 65.0], zoom: 3.8 },
  // The rest of Asia (V51); Japan is above. Big countries start further out.
  CN: { name: 'China', slug: 'china', coordinates: [104.0, 35.5], zoom: 3.4 },
  KR: { name: 'South Korea', slug: 'south-korea', coordinates: [127.8, 36.3], zoom: 6.2 },
  IN: { name: 'India', slug: 'india', coordinates: [79.5, 22.5], zoom: 3.8 },
  PK: { name: 'Pakistan', slug: 'pakistan', coordinates: [69.5, 30.0], zoom: 4.6 },
  BD: { name: 'Bangladesh', slug: 'bangladesh', coordinates: [90.3, 23.7], zoom: 6.2 },
  LK: { name: 'Sri Lanka', slug: 'sri-lanka', coordinates: [80.7, 7.8], zoom: 6.8 },
  NP: { name: 'Nepal', slug: 'nepal', coordinates: [84.1, 28.3], zoom: 6.2 },
  MN: { name: 'Mongolia', slug: 'mongolia', coordinates: [103.5, 46.8], zoom: 4.4 },
  KZ: { name: 'Kazakhstan', slug: 'kazakhstan', coordinates: [67.5, 48.0], zoom: 4.0 },
  IR: { name: 'Iran', slug: 'iran', coordinates: [53.7, 32.4], zoom: 4.6 },
  SA: { name: 'Saudi Arabia', slug: 'saudi-arabia', coordinates: [45.0, 24.0], zoom: 4.4 },
};