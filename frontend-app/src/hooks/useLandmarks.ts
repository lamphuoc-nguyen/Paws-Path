import { useCallback, useEffect, useRef, useState } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';

import type { LandmarkModel } from '../config/landmarkModels';
import { landmarkApi } from '../services/landmarkApi';
import { useMapOrbit } from './useMapOrbit';
import type { LandmarkDetail, LandmarkSummary } from '../services/landmarkApi';

const BUILDINGS_LAYER = 'landmark-3d-buildings';
const MODEL_LAYER = 'landmark-3d-model';
/** Buildings this close (metres) to the landmark's point are the monument itself. */
const MONUMENT_RADIUS_M = 30;

type Monument = { lng: number; lat: number; color: string; model: LandmarkModel | null };

const NO_PADDING = { top: 0, bottom: 0, left: 0, right: 0 };

/** All landmarks (static, cached for the session) + the selected one's details. */
export function useLandmarks(enabled: boolean) {
    const [landmarks, setLandmarks] = useState<LandmarkSummary[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [detail, setDetail] = useState<LandmarkDetail | null>(null);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [detailError, setDetailError] = useState(false);

    useEffect(() => {
        if (!enabled) return;
        let cancelled = false;
        landmarkApi
            .list()
            .then((list) => !cancelled && setLandmarks(list))
            .catch(() => undefined); // markers are optional decoration; the map still works
        return () => {
            cancelled = true;
        };
    }, [enabled]);

    const select = useCallback((id: string) => {
        setSelectedId(id);
        setDetail(null);
        setDetailError(false);
        setLoadingDetail(true);
        landmarkApi
            .detail(id)
            .then((d) => setDetail((cur) => (cur === null ? d : cur)))
            .catch(() => setDetailError(true))
            .finally(() => setLoadingDetail(false));
    }, []);

    const retry = useCallback(() => {
        if (selectedId) select(selectedId);
    }, [selectedId, select]);

    const clear = useCallback(() => {
        setSelectedId(null);
        setDetail(null);
        setDetailError(false);
    }, []);

    return { landmarks, selectedId, detail: detail?.id === selectedId ? detail : null, loadingDetail, detailError, select, retry, clear };
}

/**
 * Cinematic 3D view of a landmark: tilted fly-in, extruded buildings from the basemap's vector
 * tiles, then a slow orbit (useMapOrbit). Landmarks with a detailed model (config/landmarkModels.ts)
 * show it in place of the basemap buildings under it; otherwise the monument's building is painted
 * its real-life colour. Other buildings are plain stone that turns to glass as they get taller.
 */
export function useLandmark3DView(mapRef: React.RefObject<MapRef | null>) {
    const [active, setActive] = useState(false);
    const [hasModel, setHasModel] = useState(false);
    const monument = useRef<Monument | null>(null);
    const { orbiting, startOrbit, stopOrbit } = useMapOrbit(mapRef);

    const removeBuildings = useCallback(() => {
        const map = mapRef.current?.getMap();
        if (map?.getLayer(MODEL_LAYER)) map.removeLayer(MODEL_LAYER);
        if (map?.getLayer(BUILDINGS_LAYER)) map.removeLayer(BUILDINGS_LAYER);
    }, [mapRef]);

    const addBuildings = useCallback(() => {
        const map = mapRef.current?.getMap();
        const m = monument.current;
        if (!map || !m || map.getLayer(BUILDINGS_LAYER)) return;
        // Use the basemap's own vector tiles (OpenMapTiles schema has a "building" layer).
        const source = Object.entries(map.getStyle().sources).find(([, s]) => s.type === 'vector')?.[0];
        if (!source) return;
        const beforeId = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
        const point = { type: 'Point' as const, coordinates: [m.lng, m.lat] };
        map.addLayer(
            {
                id: BUILDINGS_LAYER,
                type: 'fill-extrusion',
                source,
                'source-layer': 'building',
                minzoom: 13,
                // The model replaces the buildings standing under it.
                ...(m.model ? { filter: ['>', ['distance', point], m.model.footprint] } : {}),
                paint: {
                    'fill-extrusion-color': [
                        'case',
                        ['<', ['distance', point], MONUMENT_RADIUS_M],
                        m.color,
                        ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], ['get', 'height'], 0], 0, '#d9d4cc', 80, '#c9ccd0', 200, '#a9b8c6'],
                    ],
                    'fill-extrusion-height': ['coalesce', ['get', 'render_height'], ['get', 'height'], 8],
                    'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], ['get', 'min_height'], ['get', 'height_min'], 0],
                    'fill-extrusion-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0, 14.5, 0.9],
                },
            },
            beforeId
        );
        if (m.model) {
            const model = m.model;
            // three.js is only downloaded the first time a model is shown.
            void import('../components/MapLayers/landmarkModelLayer').then(({ createLandmarkModelLayer }) => {
                if (monument.current !== m || !map.getLayer(BUILDINGS_LAYER) || map.getLayer(MODEL_LAYER)) return;
                map.addLayer(createLandmarkModelLayer(MODEL_LAYER, model, [m.lng, m.lat]), beforeId);
            });
        }
    }, [mapRef]);

    /** `moveCamera` false: only show the model and buildings (a student whose camera follows the teacher). */
    const enter = useCallback(
        (lng: number, lat: number, color: string, model: LandmarkModel | null = null, moveCamera = true) => {
            const map = mapRef.current?.getMap();
            if (!map) return;
            stopOrbit();
            monument.current = { lng, lat, color, model };
            removeBuildings();
            addBuildings();
            setActive(true);
            setHasModel(!!model);
            // Tall models: pull back, look up less and push the base down the screen (top padding keeps
            // the orbit pivoting on the base) so the whole monument fits — Burj Khalifa is 828 m.
            const height = model?.height ?? 0;
            const zoom = 16.2 - Math.log2(Math.max(1, height / 250));
            const pitch = height > 300 ? 55 : 62;
            const padding = { ...NO_PADDING, top: Math.round(map.getCanvas().clientHeight * Math.min(0.45, height / 1800)) };
            if (!moveCamera) {
                // Same padding as the teacher's view, so the same centre frames the monument the same way
                map.setPadding(padding);
                return;
            }
            map.flyTo({ center: [lng, lat], zoom, pitch, padding, bearing: map.getBearing() - 30, duration: 4500, essential: true });
            map.once('moveend', () => startOrbit());
        },
        [mapRef, addBuildings, removeBuildings, startOrbit, stopOrbit]
    );

    const exit = useCallback(
        (zoomOut = true) => {
            const map = mapRef.current?.getMap();
            stopOrbit();
            removeBuildings();
            setActive(false);
            setHasModel(false);
            if (map && zoomOut) map.flyTo({ zoom: 4, pitch: 20, bearing: 0, padding: NO_PADDING, duration: 2500, essential: true });
            else map?.setPadding(NO_PADDING);
        },
        [mapRef, removeBuildings, stopOrbit]
    );

    // Basemap style changes drop custom layers: re-add buildings while in 3D.
    useEffect(() => {
        const map = mapRef.current?.getMap();
        if (!map || !active) return;
        const onStyle = () => addBuildings();
        map.on('style.load', onStyle);
        return () => {
            map.off('style.load', onStyle);
        };
    }, [mapRef, active, addBuildings]);

    /** `hasModel`: a detailed 3D model is showing (not just coloured buildings). */
    return { active, hasModel: active && hasModel, orbiting, enter, exit, startOrbit, stopOrbit };
}
