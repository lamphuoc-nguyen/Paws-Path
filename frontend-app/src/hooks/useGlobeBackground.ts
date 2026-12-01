import { useMemo, type CSSProperties } from 'react';

import { GLOBE_BACKGROUNDS } from '../config/globeBackgrounds';
import type { BackgroundCode } from '../services/shopApi';
import type { MapVariant } from '../components/HUD/StyleSwitcher';

/** The cosmic sky base drawn around the globe for each map style (enhanced by SpaceBackdrop). */
function styleBackground(mapVariant: MapVariant): CSSProperties {
  switch (mapVariant) {
    case 'satellite':
      return {
        background:
          'radial-gradient(ellipse 52% 40% at 72% 24%, rgba(56, 189, 248, 0.2), transparent 68%), ' +
          'radial-gradient(ellipse 48% 38% at 26% 74%, rgba(99, 102, 241, 0.2), transparent 68%), ' +
          'radial-gradient(circle at 50% 50%, #0d1f47 0%, #050c24 58%, #020512 100%)',
        transition: 'background 0.6s ease',
      };
    case 'dark':
      return {
        background: 'radial-gradient(circle at 50% 50%, #0d1633 0%, #050918 62%, #02040c 100%)',
        transition: 'background 0.6s ease',
      };
    case 'cartoon':
      return {
        // Luminous storybook twilight-to-daylight cosmos so Earth pops like a glowing jewel.
        background:
          'radial-gradient(ellipse 58% 44% at 24% 20%, rgba(56, 189, 248, 0.28), transparent 68%), ' +
          'radial-gradient(ellipse 52% 40% at 78% 76%, rgba(129, 140, 248, 0.24), transparent 70%), ' +
          'radial-gradient(circle at 50% 50%, #1c5db8 0%, #0d2b6b 48%, #061336 100%)',
        transition: 'background 0.6s ease',
      };
    case 'pixel':
      return {
        // Cozy retro arcade cosmos.
        background: 'radial-gradient(circle at 50% 50%, #273282 0%, #151b4d 56%, #0b0e2e 100%)',
        transition: 'background 0.6s ease',
      };
    default:
      return {
        background: 'radial-gradient(circle at 50% 50%, #1e4b85 0%, #0e264d 54%, #061229 100%)',
        transition: 'background 0.6s ease',
      };
  }
}

/** The page background behind the globe: a sky bought in the shop replaces the map style's own. */
export function useGlobeBackground(mapVariant: MapVariant, equippedBackground: BackgroundCode | null | undefined): CSSProperties {
  const wrapperStyle = useMemo(() => styleBackground(mapVariant), [mapVariant]);
  return useMemo(
    () => (equippedBackground ? { ...GLOBE_BACKGROUNDS[equippedBackground], transition: 'background 0.6s ease' } : wrapperStyle),
    [equippedBackground, wrapperStyle]
  );
}
