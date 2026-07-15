import React from 'react';

// ─── Map Variant Types ────────────────────────────────────────────────────────
export type MapVariant = 'satellite' | 'streets' | 'dark';

interface StyleSwitcherProps {
  mapVariant: MapVariant;
  onVariantChange: (variant: MapVariant) => void;
}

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
  // If we are on satellite (or dark mode), the next view is streets, so we preview 'Map'
  const isSatellite = mapVariant === 'satellite' || mapVariant === 'dark';
  const nextVariant = isSatellite ? 'streets' : 'satellite';

  return (
    <div className="absolute bottom-8 left-6 z-10">
        <button
          onClick={() => onVariantChange(nextVariant)}
          className="relative w-[80px] h-[80px] rounded-xl overflow-hidden border-2 border-white/90 shadow-xl transition-all duration-200 hover:scale-105 hover:shadow-2xl hover:border-white active:scale-95 group"
          style={{
            // Provide a generic patterned background representing the 'other' view
            backgroundColor: isSatellite ? '#eef2f5' : '#2b4129',
            backgroundImage: isSatellite
              ? 'radial-gradient(#c8d6e5 15%, transparent 15%), radial-gradient(#c8d6e5 15%, transparent 15%)'
              : 'radial-gradient(#1f2f1e 15%, transparent 15%), radial-gradient(#1f2f1e 15%, transparent 15%)',
            backgroundPosition: '0 0, 10px 10px',
            backgroundSize: '20px 20px',
          }}
        >
          {/* Label area at the bottom with gradient shadow */}
          <div className="absolute inset-x-0 bottom-0 pt-8 pb-1.5 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end justify-center pointer-events-none">
            <span className="text-white text-[13px] font-bold tracking-wide drop-shadow-md">
              {isSatellite ? 'Bản đồ' : 'Vệ tinh'}
            </span>
          </div>
        </button>
    </div>
  );
});

export default StyleSwitcher;
