import React, { useId } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import { playUiSound } from '../../utils/uiSound';
import SkinFrame, { skinStyle } from './skin/SkinFrame';
import { buttonPiece, ON_COLOR } from './skin/uiSkin';

// ─── Map Variant Types ────────────────────────────────────────────────────────
/** 'cartoon' and 'pixel' are kid-friendly styles built from a MapTiler base (config/kidStyles.ts). */
export type MapVariant = 'satellite' | 'streets' | 'cartoon' | 'pixel' | 'dark';

interface StyleSwitcherProps {
  mapVariant: MapVariant;
  onVariantChange: (variant: MapVariant) => void;
}

/** Little patterned swatch hinting at what each basemap looks like. */
const PREVIEW: Record<Exclude<MapVariant, 'dark'>, CSSProperties> = {
  satellite: {
    backgroundColor: '#2b4129',
    backgroundImage: 'radial-gradient(#1f2f1e 15%, transparent 15%), radial-gradient(#4f6b3a 15%, transparent 15%)',
    backgroundPosition: '0 0, 8px 8px',
    backgroundSize: '16px 16px',
  },
  streets: {
    backgroundColor: '#eef2f5',
    backgroundImage: 'radial-gradient(#c8d6e5 15%, transparent 15%), radial-gradient(#c8d6e5 15%, transparent 15%)',
    backgroundPosition: '0 0, 8px 8px',
    backgroundSize: '16px 16px',
  },
  cartoon: {
    backgroundColor: '#4cc3ff',
    backgroundImage: 'radial-gradient(ellipse at 30% 40%, #a8e070 0 34%, transparent 36%), radial-gradient(ellipse at 75% 70%, #ffe08a 0 22%, transparent 24%)',
  },
  pixel: {
    backgroundColor: '#2f9bff',
    backgroundImage: 'conic-gradient(#7fd14a 25%, transparent 0 50%, #7fd14a 0 75%, transparent 0)',
    backgroundSize: '8px 8px',
    imageRendering: 'pixelated',
  },
};

const OPTIONS = ['satellite', 'streets', 'cartoon', 'pixel'] as const;

/**
 * StyleSwitcher
 *
 * Bottom-left HUD tiles (Satellite / Map / Cartoon / Pixel) drawn with Kenney UI-pack square
 * buttons; the active basemap is green with aria-pressed. The 'dark' variant is
 * only set automatically by temperature/rain weather layers, during which the
 * parent ignores changes, so both tiles are shown locked.
 *
 * NOTE: `onVariantChange` is expected to also update any `previousMapVariant`
 * ref in the parent (MapContainer) before calling setMapVariant, so that the
 * auto-dark-switch weather effect can restore the correct variant.
 */
const StyleSwitcher = React.memo(function StyleSwitcher({ mapVariant, onVariantChange }: StyleSwitcherProps) {
  const { t } = useTranslation('mapui');
  const labelId = useId();
  const lockedId = useId();
  const locked = mapVariant === 'dark';

  return (
    <SkinFrame
      skin="panel"
      role="group"
      aria-labelledby={labelId}
      aria-describedby={locked ? lockedId : undefined}
      className="absolute bottom-6 left-3 z-10 px-1.5 pb-1 pt-1 drop-shadow-[0_6px_16px_rgba(0,0,0,0.4)] sm:bottom-8 sm:left-6"
    >
      <p id={labelId} className="mb-1 px-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#2b2f45]">
        {t('mapStyle.group')}
      </p>
      <div className="grid grid-cols-2 gap-1.5">
        {OPTIONS.map((variant) => {
          const active = mapVariant === variant;
          const color = active ? 'green' : 'grey';
          return (
            <button
              key={variant}
              type="button"
              aria-pressed={active}
              disabled={locked}
              onClick={() => {
                if (active) return;
                playUiSound('click');
                onVariantChange(variant);
              }}
              className="flex w-[68px] flex-col items-center gap-1 pt-1 text-xs font-extrabold leading-tight transition-[transform,filter] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-700 enabled:hover:brightness-105 enabled:active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-75"
              style={{ ...skinStyle(buttonPiece(color, 'square', 'depth_flat')), color: ON_COLOR[color] }}
            >
              <span
                aria-hidden="true"
                className="block h-7 w-full rounded border-2 border-white/90 shadow-inner"
                style={PREVIEW[variant]}
              />
              <span>{t(`mapStyle.${variant}`)}</span>
            </button>
          );
        })}
      </div>
      {locked && (
        <p id={lockedId} className="mt-1 max-w-[142px] px-0.5 text-[11px] leading-snug text-[#3d4257]">
          {t('mapStyle.locked')}
        </p>
      )}
    </SkinFrame>
  );
});

export default StyleSwitcher;
