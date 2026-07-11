import { type GraphicsTier } from '../hooks/useWeather';

export const GRAPHICS_STORAGE_KEY = 'paws_path_graphics';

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
