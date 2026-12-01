import type { CSSProperties } from 'react';

import type { BackgroundCode } from '../services/shopApi';

/**
 * Rich non-repeating cosmic base gradients for shop skies (also rendered inside ShopPanel's
 * preview swatches). Fine twinkling stars, animated aurora ribbons, constellations, and
 * distant celestial bodies layer on top via `SpaceBackdrop`.
 */
export const GLOBE_BACKGROUNDS: Record<BackgroundCode, CSSProperties> = {
  BG_CANDY: {
    background:
      'radial-gradient(ellipse 55% 40% at 22% 18%, rgba(255, 241, 249, 0.85), transparent 65%), ' +
      'radial-gradient(ellipse 50% 45% at 78% 76%, rgba(165, 243, 252, 0.72), transparent 68%), ' +
      'linear-gradient(155deg, #fbcfe8 0%, #ddd6fe 44%, #bae6fd 82%, #a5f3fc 100%)',
  },
  BG_AURORA: {
    background:
      'radial-gradient(ellipse 68% 36% at 24% 12%, rgba(52, 211, 153, 0.42), transparent 70%), ' +
      'radial-gradient(ellipse 58% 34% at 74% 10%, rgba(167, 139, 250, 0.36), transparent 72%), ' +
      'radial-gradient(ellipse 75% 32% at 50% 24%, rgba(34, 211, 238, 0.24), transparent 70%), ' +
      'radial-gradient(circle at 50% 52%, #0c234d 0%, #06122e 55%, #020718 100%)',
  },
  BG_SUNSET: {
    background:
      'radial-gradient(ellipse 65% 42% at 50% 98%, rgba(254, 240, 138, 0.88), transparent 62%), ' +
      'radial-gradient(ellipse 55% 35% at 24% 76%, rgba(251, 146, 60, 0.5), transparent 70%), ' +
      'linear-gradient(180deg, #0f1035 0%, #3b1d78 28%, #9d2775 56%, #ea580c 82%, #fde047 100%)',
  },
  BG_GALAXY: {
    background:
      'radial-gradient(ellipse 52% 38% at 26% 32%, rgba(236, 72, 153, 0.38), transparent 70%), ' +
      'radial-gradient(ellipse 48% 36% at 74% 64%, rgba(99, 102, 241, 0.42), transparent 70%), ' +
      'radial-gradient(ellipse 44% 30% at 58% 24%, rgba(56, 189, 248, 0.25), transparent 72%), ' +
      'radial-gradient(circle at 50% 50%, #191345 0%, #090720 62%, #030310 100%)',
  },
};
