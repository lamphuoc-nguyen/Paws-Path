import React from 'react';

// ─── Map Variant Types ────────────────────────────────────────────────────────
export type MapVariant = 'satellite' | 'streets' | 'dark';

interface StyleSwitcherProps {
  mapVariant: MapVariant;
  onVariantChange: (variant: MapVariant) => void;
}

const VARIANTS: Array<{
  variant: MapVariant;
  label: string;
  emoji: string;
  activeClass: string;
}> = [
  {
    variant: 'satellite',
    label: 'Satellite',
    emoji: '🛰️',
    activeClass: 'bg-sky-500 text-white shadow-md shadow-sky-500/30',
  },
  {
    variant: 'streets',
    label: 'Streets',
    emoji: '🗺️',
    activeClass: 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30',
  },
  {
    variant: 'dark',
    label: 'Dark',
    emoji: '🌑',
    activeClass: 'bg-violet-600 text-white shadow-md shadow-violet-500/30',
  },
];

/**
 * StyleSwitcher
 *
 * Top-center HUD panel: Paws & Path branding header + Satellite / Streets /
 * Dark basemap toggle pill.
 *
 * NOTE: `onVariantChange` is expected to also update any `previousMapVariant`
 * ref in the parent (MapContainer) before calling setMapVariant, so that the
 * auto-dark-switch weather effect can restore the correct variant.
 */
const StyleSwitcher = React.memo(function StyleSwitcher({ mapVariant, onVariantChange }: StyleSwitcherProps) {
  return (
    <div className="absolute top-5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-3">
      {/* ── Branding ── */}
      <div className="flex items-center gap-3 bg-gray-900/70 backdrop-blur-md border border-white/10 rounded-2xl px-6 py-3 shadow-xl pointer-events-none">
        <span className="text-3xl">🐾</span>
        <div>
          <h1 className="text-white font-extrabold text-xl tracking-tight leading-none">
            Paws &amp; Path
          </h1>
          <p className="text-gray-400 text-xs mt-0.5 font-medium">
            Educational Geography Platform
          </p>
        </div>
      </div>

      {/* ── Style pill ── */}
      <div className="flex items-center gap-1 bg-gray-900/80 backdrop-blur-md border border-white/10 rounded-full p-1 shadow-lg">
        {VARIANTS.map(({ variant, label, emoji, activeClass }) => (
          <button
            key={variant}
            id={`btn-map-${variant}`}
            onClick={() => onVariantChange(variant)}
            className={[
              'flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200',
              mapVariant === variant ? activeClass : 'text-gray-400 hover:text-white',
            ].join(' ')}
          >
            <span>{emoji}</span> {label}
          </button>
        ))}
      </div>
    </div>
  );
});

export default StyleSwitcher;
