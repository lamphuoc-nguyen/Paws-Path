import { type GraphicsTier } from '../hooks/useWeather';
import type { MapVariant } from '../components/HUD/StyleSwitcher';

export const GRAPHICS_STORAGE_KEY = 'paws_path_graphics';
export const MAP_STYLE_STORAGE_KEY = 'paws_path_map_style';

/** Styles the player can pick ('dark' is only set automatically by weather layers). */
const PICKABLE_STYLES: readonly MapVariant[] = ['satellite', 'streets', 'cartoon', 'pixel'];

/** The map style this device last picked, or our vibrant illustrated storybook ("cartoon") globe. */
export function getSavedMapVariant(): MapVariant {
  try {
    const saved = localStorage.getItem(MAP_STYLE_STORAGE_KEY) as MapVariant | null;
    return saved && PICKABLE_STYLES.includes(saved) ? saved : 'cartoon';
  } catch {
    return 'cartoon';
  }
}

export function saveMapVariant(variant: MapVariant): void {
  if (!PICKABLE_STYLES.includes(variant)) return;
  try {
    localStorage.setItem(MAP_STYLE_STORAGE_KEY, variant);
  } catch {
    // preference only
  }
}

/** The item closest to `center` (equirectangular distance, wraps around the date line). */
export function nearestTo<T extends { longitude: number; latitude: number }>(center: { lng: number; lat: number }, items: T[]): T {
  const cosLat = Math.cos((center.lat * Math.PI) / 180);
  const dist = (p: T) => {
    let dLng = Math.abs(p.longitude - center.lng);
    if (dLng > 180) dLng = 360 - dLng;
    return (dLng * cosLat) ** 2 + (p.latitude - center.lat) ** 2;
  };
  return items.reduce((best, p) => (dist(p) < dist(best) ? p : best));
}

export function getFlagEmoji(isoCode: string) {
  if (!isoCode) return '🌍';
  return isoCode.toUpperCase().replace(/./g, char => String.fromCodePoint(char.charCodeAt(0) + 127397));
}

/**
 * Returns the persisted graphics tier from localStorage, falling back to an
 * auto-detected tier based on the number of logical CPU cores.
 */
export function getOptimalGraphicsTier(): GraphicsTier {
  const saved = localStorage.getItem(GRAPHICS_STORAGE_KEY);
  if (saved === 'low' || saved === 'medium' || saved === 'high') return saved;
  const cores = navigator.hardwareConcurrency || 4;
  if (cores <= 4) return 'low';
  if (cores <= 6) return 'medium';
  return 'high';
}
