import { useMemo, type CSSProperties } from 'react';

import { GLOBE_BACKGROUNDS } from '../config/globeBackgrounds';
import type { BackgroundCode } from '../services/shopApi';
import type { MapVariant } from '../components/HUD/StyleSwitcher';

/** The sky drawn around the globe for each map style. */
function styleBackground(mapVariant: MapVariant): CSSProperties {
  switch (mapVariant) {
    case 'satellite':
      return {
        backgroundColor: '#000000',
        backgroundImage: "url('/images/space-bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        transition: 'background 0.6s ease',
      };
    case 'dark':
      return {
        backgroundColor: '#050510',
        transition: 'background 0.6s ease',
      };
    case 'cartoon':
      return {
        // Bright storybook sky around the globe.
        background: 'radial-gradient(circle at center, #f0fbff 0%, #8fdcff 45%, #3a8ee6 100%)',
        transition: 'background 0.6s ease',
      };
    case 'pixel':
      return {
        // Night sky with chunky pixel stars.
        backgroundColor: '#1d2260',
        backgroundImage:
          'linear-gradient(#fff 0 0), linear-gradient(#fde68a 0 0), linear-gradient(#fff 0 0), linear-gradient(#93c5fd 0 0)',
        backgroundSize: '4px 4px, 4px 4px, 4px 4px, 4px 4px',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: '12% 18%, 78% 12%, 64% 82%, 22% 70%',
        imageRendering: 'pixelated',
        transition: 'background-color 0.6s ease',
      };
    default:
      return {
        background: 'radial-gradient(circle at center, #c5e1eb 0%, #4a729c 40%, #243b55 100%)',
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
