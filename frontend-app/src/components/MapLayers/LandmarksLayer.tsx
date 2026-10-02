import { useEffect, useMemo } from 'react';
import { Layer, Marker, Source, useMap } from 'react-map-gl/maplibre';
import type { MapStyleImageMissingEvent } from 'maplibre-gl';
import { useTranslation } from 'react-i18next';

import { localized } from '../../services/landmarkApi';
import type { LandmarkDetail, LandmarkSummary } from '../../services/landmarkApi';

export const LANDMARK_LAYER_ID = 'landmarks-icons';
/** Numbered bubbles for nearby landmarks when zoomed out; clicking one zooms in to split it. */
export const LANDMARK_CLUSTER_LAYER_ID = 'landmarks-clusters';
export const LANDMARK_SOURCE_ID = 'landmarks';
const ICON_ID = 'landmark-monument';

/** Gold monument badge (classical temple glyph), drawn at 2x for crisp rendering. */
const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="72" viewBox="0 0 64 72">
  <path d="M32 70 L22 54 H42 Z" fill="#7c4a03"/>
  <circle cx="32" cy="30" r="27" fill="#7c4a03"/>
  <circle cx="32" cy="29" r="24" fill="#f5b301"/>
  <circle cx="32" cy="27" r="20" fill="#ffd54a"/>
  <path d="M18 23 L32 13 L46 23 Z" fill="#fffbea" stroke="#7c4a03" stroke-width="2" stroke-linejoin="round"/>
  <rect x="20" y="24" width="24" height="3" fill="#fffbea" stroke="#7c4a03" stroke-width="1.5"/>
  <rect x="22" y="28" width="4" height="11" fill="#fffbea" stroke="#7c4a03" stroke-width="1.5"/>
  <rect x="30" y="28" width="4" height="11" fill="#fffbea" stroke="#7c4a03" stroke-width="1.5"/>
  <rect x="38" y="28" width="4" height="11" fill="#fffbea" stroke="#7c4a03" stroke-width="1.5"/>
  <rect x="18" y="39" width="28" height="4" rx="1" fill="#fffbea" stroke="#7c4a03" stroke-width="1.5"/>
</svg>`;

function loadIcon(): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image(64, 72);
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ICON_SVG)}`;
    });
}

type Props = {
    landmarks: LandmarkSummary[];
    selectedId: string | null;
    selected: LandmarkDetail | null;
    /** Pin names under the icons (off for the pixel globe, where small text is unreadable). */
    showNames?: boolean;
};

/**
 * World landmarks: a decluttered symbol layer (WebGL, occluded on the far side of the globe)
 * plus a "3D" highlight for the selected landmark — an upright photo pin that stays facing the
 * viewer and a pulsing ground ring that lies flat on the map, so it reads as 3D when tilted.
 */
export default function LandmarksLayer({ landmarks, selectedId, selected, showNames = true }: Props) {
    const { current: mapRef } = useMap();
    const { i18n } = useTranslation();
    const lang = i18n.language;

    // Register the icon, and re-register whenever a style change drops it.
    useEffect(() => {
        const map = mapRef?.getMap();
        if (!map) return;
        let cancelled = false;
        const add = async () => {
            if (map.hasImage(ICON_ID)) return;
            const img = await loadIcon();
            if (!cancelled && !map.hasImage(ICON_ID)) map.addImage(ICON_ID, img, { pixelRatio: 2 });
        };
        const onMissing = (e: MapStyleImageMissingEvent) => {
            if (e.id === ICON_ID) void add();
        };
        void add();
        map.on('styleimagemissing', onMissing);
        return () => {
            cancelled = true;
            map.off('styleimagemissing', onMissing);
        };
    }, [mapRef]);

    const geojson = useMemo<GeoJSON.FeatureCollection<GeoJSON.Point>>(
        () => ({
            type: 'FeatureCollection',
            features: landmarks.map((l) => ({
                type: 'Feature',
                geometry: { type: 'Point', coordinates: [l.longitude, l.latitude] },
                properties: { id: l.id, name: localized(lang, l.nameVi, l.nameEn) },
            })),
        }),
        [landmarks, lang]
    );

    const selectedName = selected ? localized(lang, selected.nameVi, selected.nameEn) : '';

    return (
        <>
            {/* Clustered so pins never pile up, which lets them skip label collisions entirely:
                country and city names always stay visible underneath. */}
            <Source id={LANDMARK_SOURCE_ID} type="geojson" data={geojson} cluster clusterRadius={42} clusterMaxZoom={5}>
                <Layer
                    id={LANDMARK_CLUSTER_LAYER_ID}
                    type="circle"
                    minzoom={1.6}
                    filter={['has', 'point_count']}
                    paint={{
                        'circle-color': '#f5b301',
                        'circle-stroke-color': '#7c4a03',
                        'circle-stroke-width': 3,
                        'circle-radius': ['step', ['get', 'point_count'], 13, 5, 16, 15, 20],
                        'circle-opacity': ['interpolate', ['linear'], ['zoom'], 1.6, 0, 2, 1],
                        'circle-stroke-opacity': ['interpolate', ['linear'], ['zoom'], 1.6, 0, 2, 1],
                    }}
                />
                <Layer
                    id="landmarks-cluster-count"
                    type="symbol"
                    minzoom={1.6}
                    filter={['has', 'point_count']}
                    layout={{
                        'text-field': ['get', 'point_count_abbreviated'],
                        'text-font': ['Noto Sans Regular', 'Arial Unicode MS Regular'],
                        'text-size': 13,
                        'text-allow-overlap': true,
                        'text-ignore-placement': true,
                    }}
                    paint={{ 'text-color': '#4a2c00', 'text-opacity': ['interpolate', ['linear'], ['zoom'], 1.6, 0, 2, 1] }}
                />
                <Layer
                    id={LANDMARK_LAYER_ID}
                    type="symbol"
                    minzoom={1.6}
                    filter={['all', ['!', ['has', 'point_count']], ['!=', ['get', 'id'], selectedId ?? '']]}
                    layout={{
                        'icon-image': ICON_ID,
                        'icon-anchor': 'bottom',
                        'icon-size': ['interpolate', ['linear'], ['zoom'], 1.6, 0.7, 5, 0.9, 10, 1.1],
                        'icon-allow-overlap': true,
                        'icon-ignore-placement': true,
                        // No text below zoom 3 (it is faded out there but would still block labels).
                        'text-field': showNames ? ['step', ['zoom'], '', 3, ['get', 'name']] : '',
                        'text-font': ['Noto Sans Regular', 'Arial Unicode MS Regular'],
                        'text-size': ['interpolate', ['linear'], ['zoom'], 2, 11, 8, 14],
                        'text-anchor': 'top',
                        'text-offset': [0, 0.2],
                        'text-max-width': 9,
                        'text-optional': true,
                    }}
                    paint={{
                        'text-color': '#ffffff',
                        'text-halo-color': '#2b2f45',
                        'text-halo-width': 1.6,
                        'icon-opacity': ['interpolate', ['linear'], ['zoom'], 1.6, 0, 2, 1],
                        'text-opacity': ['interpolate', ['linear'], ['zoom'], 2.5, 0, 3, 1],
                    }}
                />
            </Source>

            {selected && selected.id === selectedId && (
                <>
                    {/* Ground ring: lies on the map plane, becomes an ellipse when the map is pitched. */}
                    <Marker
                        longitude={selected.longitude}
                        latitude={selected.latitude}
                        anchor="center"
                        pitchAlignment="map"
                        rotationAlignment="map"
                    >
                        <span aria-hidden="true" className="relative block h-24 w-24">
                            <span className="absolute inset-0 rounded-full border-4 border-[#ffd54a] opacity-80 motion-safe:animate-ping" />
                            <span className="absolute inset-4 rounded-full border-4 border-[#f5b301] bg-[#ffd54a]/25" />
                        </span>
                    </Marker>

                    {/* Upright photo pin: always faces the viewer. */}
                    <Marker
                        longitude={selected.longitude}
                        latitude={selected.latitude}
                        anchor="bottom"
                        pitchAlignment="viewport"
                        rotationAlignment="viewport"
                    >
                        <span aria-hidden="true" className="flex flex-col items-center drop-shadow-[0_8px_10px_rgba(0,0,0,0.45)]">
                            <span className="block h-20 w-20 overflow-hidden rounded-full border-4 border-[#f5b301] bg-[#2b2f45] ring-4 ring-[#7c4a03]">
                                {selected.imageUrl && (
                                    <img src={selected.imageUrl} alt="" className="h-full w-full object-cover" draggable={false} />
                                )}
                            </span>
                            <span className="-mt-1 max-w-[180px] truncate rounded-md bg-[#2b2f45] px-2 py-0.5 text-xs font-extrabold text-white">
                                {selectedName}
                            </span>
                            <span className="h-10 w-1.5 rounded-b bg-gradient-to-b from-[#f5b301] to-[#7c4a03]" />
                        </span>
                    </Marker>
                </>
            )}
        </>
    );
}
