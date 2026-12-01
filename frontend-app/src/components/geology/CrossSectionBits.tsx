import type { SoilLayerKey } from '../../config/crossSectionThemes';
import GameIcon from '../HUD/skin/GameIcon';
import { DRILL_POD_ASSETS } from './drillpod/drillPodAssets';

/** Small pieces of the cross-section: name tags, badges, shadows, brass core-sample swatches. */

/** Hover/focus name tag styled as a riveted dark-brass telemetry pill. Decorative: the button carries the accessible name. */
export function NameTag({ name, offset = '-top-10' }: { name: string; offset?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute ${offset} left-1/2 z-40 -translate-x-1/2 whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100`}
    >
      <span className="block rounded-full border border-amber-300/75 bg-[#0b1836]/92 px-2.5 py-0.5 font-display text-xs font-extrabold leading-normal text-amber-50 shadow-[0_4px_12px_rgba(0,0,0,0.55)]">
        {name}
      </span>
    </span>
  );
}

/** Crisp handcrafted Brass & Emerald Check Medallion on discovered plants, animals, and minerals. */
export function DiscoveredBadge({ size = 22, className = '-right-2 -top-2' }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute z-10 inline-flex drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] ${className}`}
    >
      <GameIcon name="checked" size={size} />
    </span>
  );
}

/** A soft shadow where something stands on the ground. */
export function GroundShadow({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-[50%] bg-black/30 blur-[2px] ${className}`}
    />
  );
}

/** Circular glass core-sample lens framed in brushed brass showing a soil layer's own texture. */
export function SoilSwatch({ layer, filter, size = 26 }: { layer: SoilLayerKey; filter: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative block shrink-0 overflow-hidden rounded-full border-2 border-[#e5b34f] shadow-[inset_0_1px_4px_rgba(0,0,0,0.55),0_1px_4px_rgba(0,0,0,0.45)]"
      style={{
        width: size,
        height: size,
        backgroundImage: `url("${DRILL_POD_ASSETS.strata[layer]}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        filter,
      }}
    >
      <span
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{ background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.42), transparent 56%)' }}
      />
    </span>
  );
}
