/**
 * Custom artwork catalog for the Brass Subterranean Drill-Pod Explorer
 * (GeologicalStratification). Keeps all public asset paths out of JSX (ui-rules.md 2.3).
 */
import type { SoilLayerKey } from '../../../config/crossSectionThemes';

export const DRILL_POD_ASSETS = {
  /** Custom AI-illustrated steampunk Brass Explorer Drill-Pod (transparent 256×256 PNG). */
  podSprite: '/images/geology/drillpod/drill-pod.png',
  /** Custom AI-illustrated Earth's Molten Mantle & Glowing Core cavern (768×432 JPG). */
  mantlePortal: '/images/geology/drillpod/mantle-portal.jpg',
  /** Full-bleed subterranean basalt pillars & glowing crystal cavern backdrop (1280×720 JPG). */
  deepCavern: '/images/geology/drillpod/deep-cavern-bg.jpg',
  /** Subtle seamless carved dark basalt & mineral-fleck strata texture (960×540 JPG). */
  basaltTexture: '/images/geology/drillpod/basalt-strata-bg.jpg',
  /** Lush painterly storybook sky, misty hills & wildflower meadow backdrop (1280×720 JPG). */
  surfaceMeadow: '/images/geology/drillpod/surface-meadow.jpg',
  /** Handcrafted painterly geological soil & rock strata textures (tinted per biome). */
  strata: {
    organic: '/images/geology/drillpod/strata-topsoil.jpg',
    topsoil: '/images/geology/drillpod/strata-topsoil.jpg',
    subsoil: '/images/geology/drillpod/strata-subsoil.jpg',
    parent: '/images/geology/drillpod/strata-parent.jpg',
    bedrock: '/images/geology/drillpod/strata-bedrock.jpg',
  } satisfies Record<SoilLayerKey, string>,
} as const;
