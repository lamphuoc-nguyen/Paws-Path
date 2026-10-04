import { useEffect, useState } from 'react';
import { Marker, useMap } from 'react-map-gl/maplibre';
import { useTranslation } from 'react-i18next';

import { localized } from '../../services/landmarkApi';
import type { Wonder } from '../../services/wondersApi';

/** Undiscovered wonders only glimmer when zoomed in this close (the "sparkle hunt"). */
export const SPARKLE_MIN_ZOOM = 6;

type Props = {
    wonders: Wonder[];
    zoom: number;
    onDiscover: (w: Wonder) => void;
    onOpen: (w: Wonder) => void;
};

/**
 * Hidden wonders: nothing is shown for undiscovered ones until the player zooms in near them,
 * then a twinkling sparkle appears to click. Sparkles outside the visible map aren't rendered at
 * all, so keyboard and screen-reader users can't find every wonder by tabbing through the page.
 * Found wonders keep a gold pin to revisit.
 */
export default function WondersLayer({ wonders, zoom, onDiscover, onOpen }: Props) {
    const { t, i18n } = useTranslation('wonders');
    const { current: mapRef } = useMap();
    const lang = i18n.language;
    const [, setViewVersion] = useState(0);

    // Re-check which sparkles are on screen after each pan/zoom.
    useEffect(() => {
        const map = mapRef?.getMap();
        if (!map) return;
        const onMoveEnd = () => setViewVersion((v) => v + 1);
        map.on('moveend', onMoveEnd);
        return () => {
            map.off('moveend', onMoveEnd);
        };
    }, [mapRef]);

    const bounds = zoom >= SPARKLE_MIN_ZOOM ? mapRef?.getMap().getBounds() : null;

    return (
        <>
            {wonders.map((w) => {
                if (!w.foundAt) {
                    if (!bounds || !bounds.contains([w.longitude, w.latitude])) return null;
                    return (
                        <Marker key={w.code} longitude={w.longitude} latitude={w.latitude} anchor="center">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDiscover(w);
                                }}
                                aria-label={t('sparkle')}
                                title={t('sparkle')}
                                className="relative flex h-14 w-14 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                            >
                                <span aria-hidden="true" className="absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(255,244,180,0.95),rgba(250,204,21,0.35)_45%,transparent_70%)] motion-safe:animate-pulse" />
                                <span aria-hidden="true" className="relative animate-twinkle text-3xl leading-none text-white [text-shadow:0_0_8px_#fde047,0_0_16px_#f59e0b]">✦</span>
                                <span aria-hidden="true" className="absolute right-1 top-1 animate-twinkle text-sm text-white [animation-delay:0.6s] [text-shadow:0_0_6px_#fde047]">✦</span>
                            </button>
                        </Marker>
                    );
                }
                const name = localized(lang, w.nameVi, w.nameEn);
                return (
                    <Marker key={w.code} longitude={w.longitude} latitude={w.latitude} anchor="bottom">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onOpen(w);
                            }}
                            aria-label={t('openFound', { name })}
                            className="flex flex-col items-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                        >
                            <span className="flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-[#7c4a03] bg-gradient-to-b from-[#fde047] to-[#f59e0b] text-lg shadow-[0_0_12px_rgba(250,204,21,0.8)]">
                                <span aria-hidden="true">{w.kind === 'ANCIENT' ? '🏛️' : '⛰️'}</span>
                            </span>
                            {zoom >= 3 && (
                                <span className="mt-0.5 max-w-[140px] truncate rounded bg-[#2b2f45]/90 px-1.5 py-0.5 text-[11px] font-extrabold text-[#fde047]">{name}</span>
                            )}
                        </button>
                    </Marker>
                );
            })}
        </>
    );
}
