/**
 * Asset catalog for the 3D Isometric Diorama map-style switcher.
 * Kept here so JSX components never hard-code public asset paths (ui-rules.md 2.3).
 */
import type { MapVariant } from '../StyleSwitcher';

export type SelectableMapVariant = Exclude<MapVariant, 'dark'>;

/** Custom illustrated 3D diorama thumbnails stored under /public/images/map-styles/. */
export const DIORAMA_ART: Record<SelectableMapVariant, string> = {
  satellite: '/images/map-styles/satellite.jpg',
  streets: '/images/map-styles/streets.jpg',
  cartoon: '/images/map-styles/cartoon.jpg',
  pixel: '/images/map-styles/pixel.jpg',
};
