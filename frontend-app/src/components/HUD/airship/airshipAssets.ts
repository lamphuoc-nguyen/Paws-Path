/**
 * Asset catalog for the Airship Captain's Control Deck settings modal.
 * Kept here so JSX components never hard-code public asset paths (ui-rules.md 2.3).
 */
import type { GraphicsTier } from '../../../hooks/useWeather';

export const AIRSHIP_ART = {
  portholeSky: '/images/airship-settings/porthole-sky.jpg',
  maiChibi: '/images/AI/CHIBI_4.png',
  tier: {
    low: '/images/airship-settings/tier-low.jpg',
    medium: '/images/airship-settings/tier-medium.jpg',
    high: '/images/airship-settings/tier-high.jpg',
  } as Record<GraphicsTier, string>,
} as const;
