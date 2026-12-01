import { useEffect, useMemo, useState } from 'react';
import { Layer, Marker, Source, useMap } from 'react-map-gl/maplibre';
import type { MapStyleImageMissingEvent } from 'maplibre-gl';
import { useTranslation } from 'react-i18next';

import { localized } from '../../services/landmarkApi';
import type { Wonder } from '../../services/wondersApi';
import { registerWonderSprites, wonderSpriteId } from './wonderSprites';
import './mapMarkers.css';

/** Undiscovered wonders only glimmer when zoomed in this close (the "sparkle hunt"). */
export const SPARKLE_MIN_ZOOM = 6;

export const WONDER_SOURCE_ID = 'wonders-found-source';
export const WONDER_LAYER_ID = 'wonders-found';

type Props = {
    wonders: Wonder[];
    zoom: number;
    onDiscover: (w: Wonder) => void;
    /** Pin names under icons (off for the pixel globe, where small text is unreadable). */
    showNames?: boolean;
    /** Ambient sparkle animations (off on `low` graphics tier). */
    ambient?: boolean;
};

/**
 * Hidden wonders: nothing is shown for undiscovered ones until the player zooms in near them,
 * then a twinkling sparkle appears to click. Found wonders are drawn on the GPU as 2x Retina
 * Star-Crowned Golden Relic Medallions in a WebGL symbol layer — giving true 3D globe
 * occlusion, unified collision priority over landmarks/lesson pins, and zero DOM repaint cost.
 */
export default function WondersLayer({
    wonders,
    zoom,
    onDiscover,
    showNames = true,
    ambient = true,
}: Props) {
    const { t, i18n } = useTranslation('wonders');
    const { current: mapRef } = useMap();
    const lang = i18n.language;
    const [, setViewVersion] = useState(0);

    const hasUndiscovered = useMemo(() => wonders.some((w) => !w.foundAt), [wonders]);
    const sparklesActive = zoom >= SPARKLE_MIN_ZOOM && hasUndiscovered;

    // Only track pan/zoom bounds when undiscovered sparkles can actually be in view.
    useEffect(() => {
        if (!sparklesActive) return;
        const map = mapRef?.getMap();
        if (!map) return;
        const onMoveEnd = () => setViewVersion((v) => v + 1);
        map.on('moveend', onMoveEnd);
        return () => {
            map.off('moveend', onMoveEnd);
        };
    }, [mapRef, sparklesActive]);

    // Register 2x golden relic sprites on mount and whenever a style switch drops custom images.
    useEffect(() => {
        const map = mapRef?.getMap();
        if (!map) return;
        let handleMissing = registerWonderSprites(map);
        const onMissing = (e: MapStyleImageMissingEvent) => handleMissing(e.id);
        const onStyleLoad = () => {
            handleMissing = registerWonderSprites(map);
        };
        map.on('styleimagemissing', onMissing);
        map.on('style.load', onStyleLoad);
        return () => {
            map.off('styleimagemissing', onMissing);
            map.off('style.load', onStyleLoad);
        };
    }, [mapRef]);

    const foundGeoJson = useMemo<GeoJSON.FeatureCollection<GeoJSON.Point>>(
        () => ({
            type: 'FeatureCollection',
            features: wonders
                .filter((w) => Boolean(w.foundAt))
                .map((w) => ({
                    type: 'Feature',
                    geometry: { type: 'Point', coordinates: [w.longitude, w.latitude] },
                    properties: {
                        code: w.code,
                        icon: wonderSpriteId(w.kind),
                        name: localized(lang, w.nameVi, w.nameEn),
                    },
                })),
        }),
        [wonders, lang],
    );

    const bounds = sparklesActive ? mapRef?.getMap().getBounds() : null;
    const sparkles = bounds
        ? wonders.filter((w) => !w.foundAt && bounds.contains([w.longitude, w.latitude]))
        : [];

    return (
        <>
            <Source id={WONDER_SOURCE_ID} type="geojson" data={foundGeoJson}>
                <Layer
                    id={WONDER_LAYER_ID}
                    type="symbol"
                    minzoom={1.2}
                    layout={{
                        'icon-image': ['get', 'icon'],
                        'icon-anchor': 'bottom',
                        'icon-size': ['interpolate', ['linear'], ['zoom'], 1.6, 0.68, 5, 0.85, 9, 1.0],
                        'icon-allow-overlap': false,
                        'icon-padding': 4,
                        'text-field': showNames ? ['step', ['zoom'], '', 3, ['get', 'name']] : '',
                        'text-font': ['Noto Sans Regular', 'Arial Unicode MS Regular'],
                        'text-size': ['interpolate', ['linear'], ['zoom'], 3, 12, 8, 13.5],
                        'text-anchor': 'top',
                        'text-offset': [0, 0.25],
                        'text-max-width': 10,
                        'text-optional': true,
                        'text-padding': 4,
                    }}
                    paint={{
                        'text-color': '#fde68a',
                        'text-halo-color': '#2b1304',
                        'text-halo-width': 2.2,
                        'icon-opacity': ['interpolate', ['linear'], ['zoom'], 1.2, 0, 1.8, 1],
                        'text-opacity': ['interpolate', ['linear'], ['zoom'], 2.8, 0, 3.2, 1],
                    }}
                />
            </Source>

            {sparkles.map((w) => (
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
                        <span
                            aria-hidden="true"
                            className={`absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(255,244,180,0.95),rgba(250,204,21,0.35)_45%,transparent_70%)] ${ambient ? 'motion-safe:animate-pulse' : ''}`}
                        />
                        <span
                            aria-hidden="true"
                            className={`relative text-3xl leading-none text-white [text-shadow:0_0_8px_#fde047,0_0_16px_#f59e0b] ${ambient ? 'motion-safe:animate-twinkle' : ''}`}
                        >
                            ✦
                        </span>
                        <span
                            aria-hidden="true"
                            className={`absolute right-1 top-1 text-sm text-white [animation-delay:0.6s] [text-shadow:0_0_6px_#fde047] ${ambient ? 'motion-safe:animate-twinkle' : ''}`}
                        >
                            ✦
                        </span>
                    </button>
                </Marker>
            ))}
        </>
    );
}
