import { useCallback, useEffect, useRef, useState } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';

import { landmarkApi } from '../services/landmarkApi';
import type { LandmarkDetail, LandmarkSummary } from '../services/landmarkApi';

const BUILDINGS_LAYER = 'landmark-3d-buildings';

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
 * tiles, then a slow orbit that stops as soon as the user drags/zooms/rotates the map.
 */
export function useLandmark3DView(mapRef: React.RefObject<MapRef | null>) {
    const [active, setActive] = useState(false);
    const [orbiting, setOrbiting] = useState(false);
    const frame = useRef<number | null>(null);
    const cleanupInteraction = useRef<(() => void) | null>(null);

    const stopOrbit = useCallback(() => {
        if (frame.current != null) cancelAnimationFrame(frame.current);
        frame.current = null;
        cleanupInteraction.current?.();
        cleanupInteraction.current = null;
        setOrbiting(false);
    }, []);

    const removeBuildings = useCallback(() => {
        const map = mapRef.current?.getMap();
        if (map?.getLayer(BUILDINGS_LAYER)) map.removeLayer(BUILDINGS_LAYER);
    }, [mapRef]);

    const addBuildings = useCallback(() => {
        const map = mapRef.current?.getMap();
        if (!map || map.getLayer(BUILDINGS_LAYER)) return;
        // Use the basemap's own vector tiles (OpenMapTiles schema has a "building" layer).
        const source = Object.entries(map.getStyle().sources).find(([, s]) => s.type === 'vector')?.[0];
        if (!source) return;
        const beforeId = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
        map.addLayer(
            {
                id: BUILDINGS_LAYER,
                type: 'fill-extrusion',
                source,
                'source-layer': 'building',
                minzoom: 13,
                paint: {
                    'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 0], 0, '#e8e1d5', 60, '#f5d78e', 200, '#f5b301'],
                    'fill-extrusion-height': ['coalesce', ['get', 'render_height'], ['get', 'height'], 8],
                    'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], ['get', 'min_height'], 0],
                    'fill-extrusion-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0, 14.5, 0.9],
                },
            },
            beforeId
        );
    }, [mapRef]);

    const startOrbit = useCallback(() => {
        const map = mapRef.current?.getMap();
        if (!map) return;
        stopOrbit();
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion) return;
        setOrbiting(true);
        let last = performance.now();
        const tick = (now: number) => {
            const dt = now - last;
            last = now;
            map.setBearing(map.getBearing() + dt * 0.006); // ~6° per second
            frame.current = requestAnimationFrame(tick);
        };
        frame.current = requestAnimationFrame(tick);
        const onUser = () => stopOrbit();
        const container = map.getCanvasContainer();
        container.addEventListener('pointerdown', onUser, { once: true });
        container.addEventListener('wheel', onUser, { once: true, passive: true });
        container.addEventListener('touchstart', onUser, { once: true, passive: true });
        cleanupInteraction.current = () => {
            container.removeEventListener('pointerdown', onUser);
            container.removeEventListener('wheel', onUser);
            container.removeEventListener('touchstart', onUser);
        };
    }, [mapRef, stopOrbit]);

    const enter = useCallback(
        (lng: number, lat: number) => {
            const map = mapRef.current?.getMap();
            if (!map) return;
            stopOrbit();
            addBuildings();
            setActive(true);
            map.flyTo({ center: [lng, lat], zoom: 16.2, pitch: 62, bearing: map.getBearing() - 30, duration: 4500, essential: true });
            map.once('moveend', () => startOrbit());
        },
        [mapRef, addBuildings, startOrbit, stopOrbit]
    );

    const exit = useCallback(
        (zoomOut = true) => {
            const map = mapRef.current?.getMap();
            stopOrbit();
            removeBuildings();
            setActive(false);
            if (map && zoomOut) map.flyTo({ zoom: 4, pitch: 20, bearing: 0, duration: 2500, essential: true });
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

    useEffect(() => () => stopOrbit(), [stopOrbit]);

    return { active, orbiting, enter, exit, startOrbit, stopOrbit };
}
