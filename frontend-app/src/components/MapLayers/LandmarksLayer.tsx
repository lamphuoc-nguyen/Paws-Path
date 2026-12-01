import { useEffect, useMemo, useState } from 'react';
import { Layer, Marker, Source, useMap } from 'react-map-gl/maplibre';
import type { MapStyleImageMissingEvent } from 'maplibre-gl';
import { useTranslation } from 'react-i18next';

import { localized } from '../../services/landmarkApi';
import type { LandmarkDetail, LandmarkSummary } from '../../services/landmarkApi';
import './mapMarkers.css';

export const LANDMARK_LAYER_ID = 'landmarks-icons';
const LANDMARK_SOURCE_ID = 'landmarks';
const ICON_ID = 'landmark-monument-crest-v2';

/** Landmarks not stamped yet stay hidden; they only sparkle when zoomed in this close (a country fills the screen). */
export const LANDMARK_SPARKLE_MIN_ZOOM = 5;
const SPARKLE_SRC = '/vfx/landmark-sparkle.svg';

/**
 * Heirloom Royal Wax-Crimson & Riveted Brass Monument Crest (drawn at 2x for sharp retina WebGL rendering).
 * Distinct silhouette from Lesson Pins (round compass medallions) and Wonders (sunburst relics).
 */
const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="84" viewBox="0 0 72 84">
  <defs>
    <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff7c8"/>
      <stop offset="48%" stop-color="#e5a630"/>
      <stop offset="100%" stop-color="#7c490b"/>
    </linearGradient>
    <radialGradient id="crimson" cx=".38" cy=".32" r=".75">
      <stop offset="0%" stop-color="#e64852"/>
      <stop offset="58%" stop-color="#b51e2a"/>
      <stop offset="100%" stop-color="#6b0d16"/>
    </radialGradient>
  </defs>
  <!-- Sculpted brass pointer spike -->
  <path d="M36 81 L24 61 H48 Z" fill="url(#brass)" stroke="#442205" stroke-width="2.4" stroke-linejoin="round"/>
  <!-- Outer riveted brass crest ring -->
  <circle cx="36" cy="36" r="29" fill="url(#brass)" stroke="#442205" stroke-width="2.6"/>
  <!-- 4 cardinal tiny rivets -->
  <circle cx="36" cy="10.2" r="2" fill="#fff9db" stroke="#5b3206" stroke-width="1"/>
  <circle cx="61.8" cy="36" r="2" fill="#fff9db" stroke="#5b3206" stroke-width="1"/>
  <circle cx="36" cy="61.8" r="2" fill="#fff9db" stroke="#5b3206" stroke-width="1"/>
  <circle cx="10.2" cy="36" r="2" fill="#fff9db" stroke="#5b3206" stroke-width="1"/>
  <!-- Deep crimson-enamel inner disc -->
  <circle cx="36" cy="36" r="22.5" fill="url(#crimson)" stroke="#5b3206" stroke-width="2"/>
  <circle cx="36" cy="36" r="19.5" fill="none" stroke="#fbd985" stroke-width="1" stroke-dasharray="2.5 3.5" opacity=".7"/>
  <!-- Sculpted ivory & gold classical monument temple -->
  <path d="M21 31 L36 20 L51 31 Z" fill="#fff9e8" stroke="#5c2808" stroke-width="1.8" stroke-linejoin="round"/>
  <rect x="23" y="31.5" width="26" height="3.2" fill="#fde08d" stroke="#5c2808" stroke-width="1.3"/>
  <rect x="25" y="35.5" width="4.2" height="11" rx=".8" fill="#fff9e8" stroke="#5c2808" stroke-width="1.3"/>
  <rect x="33.9" y="35.5" width="4.2" height="11" rx=".8" fill="#fff9e8" stroke="#5c2808" stroke-width="1.3"/>
  <rect x="42.8" y="35.5" width="4.2" height="11" rx=".8" fill="#fff9e8" stroke="#5c2808" stroke-width="1.3"/>
  <rect x="21" y="46.5" width="30" height="4.2" rx="1.4" fill="#fde08d" stroke="#5c2808" stroke-width="1.4"/>
  <!-- Curved glass glare -->
  <ellipse cx="28" cy="24" rx="10" ry="4.8" fill="#ffffff" opacity=".26" transform="rotate(-24 28 24)"/>
  <!-- Tiny crown star at apex -->
  <polygon points="36,1.5 37.8,5.8 42.4,6.2 38.9,9.2 40,13.6 36,11.2 32,13.6 33.1,9.2 29.6,6.2 34.2,5.8" fill="#fde047" stroke="#5c3306" stroke-width="1.3" stroke-linejoin="round"/>
</svg>`;

function loadIcon(): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image(72, 84);
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ICON_SVG)}`;
    });
}

type Props = {
    landmarks: LandmarkSummary[];
    /** Landmarks already in the passport: they keep a brass-crimson crest pin at every zoom. */
    stampedIds: ReadonlySet<string>;
    zoom: number;
    selectedId: string | null;
    selected: LandmarkDetail | null;
    /** Opens a hidden landmark from its sparkle. */
    onSparkleClick: (landmark: LandmarkSummary) => void;
    /** Pin names under the icons (off for the pixel globe, where small text is unreadable). */
    showNames?: boolean;
    /** A 3D model of the selected landmark is showing: drop its photo pin and ring so they don't cover it. */
    selectedModelShown?: boolean;
};

/**
 * World landmarks are a hunt: ones the player hasn't stamped are invisible on the zoomed-out globe
 * and only sparkle once the player zooms in near them. Stamped landmarks keep a royal brass &
 * crimson monument crest pin (WebGL symbol layer, occluded on the far side of the globe).
 */
export default function LandmarksLayer({ landmarks, stampedIds, zoom, selectedId, selected, onSparkleClick, showNames = true, selectedModelShown = false }: Props) {
    const { current: mapRef } = useMap();
    const { t, i18n } = useTranslation('landmarks');
    const lang = i18n.language;
    const [, setViewVersion] = useState(0);

    const sparklesActive = zoom >= LANDMARK_SPARKLE_MIN_ZOOM;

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
            features: landmarks.filter((l) => stampedIds.has(l.id)).map((l) => ({
                type: 'Feature',
                geometry: { type: 'Point', coordinates: [l.longitude, l.latitude] },
                properties: { id: l.id, name: localized(lang, l.nameVi, l.nameEn) },
            })),
        }),
        [landmarks, stampedIds, lang]
    );

    const bounds = zoom >= LANDMARK_SPARKLE_MIN_ZOOM ? mapRef?.getMap().getBounds() : null;
    const sparkles = bounds
        ? landmarks.filter((l) => !stampedIds.has(l.id) && l.id !== selectedId && bounds.contains([l.longitude, l.latitude]))
        : [];

    const selectedName = selected ? localized(lang, selected.nameVi, selected.nameEn) : '';

    return (
        <>
            <Source id={LANDMARK_SOURCE_ID} type="geojson" data={geojson}>
                <Layer
                    id={LANDMARK_LAYER_ID}
                    type="symbol"
                    minzoom={1.6}
                    filter={['!=', ['get', 'id'], selectedId ?? '']}
                    layout={{
                        'icon-image': ICON_ID,
                        'icon-anchor': 'bottom',
                        'icon-size': ['interpolate', ['linear'], ['zoom'], 1.6, 0.72, 5, 0.92, 10, 1.12],
                        'icon-allow-overlap': false,
                        'icon-ignore-placement': false,
                        'icon-padding': 4,
                        'text-field': showNames ? ['step', ['zoom'], '', 3, ['get', 'name']] : '',
                        'text-font': ['Noto Sans Regular', 'Arial Unicode MS Regular'],
                        'text-size': ['interpolate', ['linear'], ['zoom'], 2, 11.5, 8, 14],
                        'text-anchor': 'top',
                        'text-offset': [0, 0.25],
                        'text-max-width': 9,
                        'text-optional': true,
                        'text-padding': 4,
                    }}
                    paint={{
                        'text-color': '#fef3c7',
                        'text-halo-color': '#351a06',
                        'text-halo-width': 1.9,
                        'icon-opacity': ['interpolate', ['linear'], ['zoom'], 1.6, 0, 2, 1],
                        'text-opacity': ['interpolate', ['linear'], ['zoom'], 2.5, 0, 3, 1],
                    }}
                />
            </Source>

            {sparkles.map((l) => (
                <Marker key={l.id} longitude={l.longitude} latitude={l.latitude} anchor="center">
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onSparkleClick(l);
                        }}
                        aria-label={t('sparkle')}
                        title={t('sparkle')}
                        className="relative block h-12 w-12 rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                    >
                        <img
                            src={SPARKLE_SRC}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="pointer-events-none absolute left-1/2 top-1/2 h-36 w-36 max-w-none -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]"
                        />
                    </button>
                </Marker>
            ))}

            {selected && selected.id === selectedId && !selectedModelShown && (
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
                            <span className="absolute inset-0 rounded-full border-4 border-[#fde047] opacity-80 motion-safe:animate-ping" />
                            <span className="absolute inset-4 rounded-full border-4 border-[#d99926] bg-[#fde047]/25" />
                        </span>
                    </Marker>

                    {/* Upright brass porthole photo pin: always faces the viewer. */}
                    <Marker
                        longitude={selected.longitude}
                        latitude={selected.latitude}
                        anchor="bottom"
                        pitchAlignment="viewport"
                        rotationAlignment="viewport"
                    >
                        <span aria-hidden="true" className="flex flex-col items-center">
                            <span className="lm-photo-bezel">
                                <span className="block h-full w-full overflow-hidden rounded-full border border-[#472505] bg-[#162246]">
                                    {selected.imageUrl && (
                                        <img src={selected.imageUrl} alt="" className="h-full w-full object-cover" draggable={false} />
                                    )}
                                </span>
                            </span>
                            <span className="lm-photo-label">{selectedName}</span>
                            <span className="h-9 w-1.5 rounded-b bg-gradient-to-b from-[#f5cb69] to-[#7c490b] shadow" />
                        </span>
                    </Marker>
                </>
            )}
        </>
    );
}
