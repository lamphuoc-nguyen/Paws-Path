import type { SoilLayerKey } from '../../config/crossSectionThemes';
import SkinFrame from '../HUD/skin/SkinFrame';
import { UI_SPRITES } from '../HUD/skin/uiSkin';
import { SOIL_IMG } from './crossSectionData';

/** Small pieces of the cross-section: name tags, badges, shadows, soil swatches. */

/** Hover/focus name tag in a white pack field. Decorative: the button carries the accessible name. */
export function NameTag({ name, offset = '-top-10' }: { name: string; offset?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute ${offset} left-1/2 z-40 -translate-x-1/2 whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100`}
    >
      <SkinFrame skin="field" as="span" className="block px-2 py-0.5 text-xs font-bold text-[#2b2f45]">
        {name}
      </SkinFrame>
    </span>
  );
}

export function DiscoveredBadge({ size = 24, className = '-right-2 -top-2' }: { size?: number; className?: string }) {
  return (
    <img
      src={UI_SPRITES.checkGreen}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`absolute z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/** A soft shadow where something stands on the ground. */
export function GroundShadow({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-[50%] bg-black/25 blur-[2px] ${className}`}
    />
  );
}

/** A swatch of a soil layer's own texture, tinted like the layer, for its label. */
export function SoilSwatch({ layer, filter }: { layer: SoilLayerKey; filter: string }) {
  return (
    <span
      aria-hidden="true"
      className="block h-5 w-5 shrink-0 rounded-md ring-2 ring-[#2b2f45]/60"
      style={{ backgroundImage: `url("${SOIL_IMG(layer)}")`, backgroundSize: '600% auto', backgroundPosition: '40% 70%', filter, imageRendering: 'pixelated' }}
    />
  );
}
