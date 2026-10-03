import { useCallback, useEffect, useState } from "react";
import type { MapRef } from "react-map-gl/maplibre";
import { MAPTILER_KEY } from "../config/maptiler";

import { wondersApi } from "../services/wondersApi";
import type { Wonder, WonderDiscoverResult } from "../services/wondersApi";
import { useMapOrbit } from "./useMapOrbit";

const TRACK_KEY = "pawpaths_wonder_tracked";

function readTracked(): string | null {
    try {
        return localStorage.getItem(TRACK_KEY);
    } catch {
        return null;
    }
}

/** Hidden wonders, the one being tracked with the radar (per device), and discovering. */
export function useWonders(enabled: boolean) {
    const [wonders, setWonders] = useState<Wonder[]>([]);
    const [error, setError] = useState(false);
    const [tracked, setTrackedState] = useState<string | null>(readTracked);

    const refresh = useCallback(
        () =>
            wondersApi
                .list()
                .then((list) => {
                    setWonders(list);
                    setError(false);
                })
                .catch(() => setError(true)),
        []
    );

    useEffect(() => {
        if (enabled) void refresh();
    }, [enabled, refresh]);

    const setTracked = useCallback((code: string | null) => {
        setTrackedState(code);
        try {
            if (code) localStorage.setItem(TRACK_KEY, code);
            else localStorage.removeItem(TRACK_KEY);
        } catch {
            // preference only
        }
    }, []);

    const discover = useCallback(
        async (code: string): Promise<WonderDiscoverResult> => {
            const result = await wondersApi.discover(code);
            setWonders((list) => list.map((w) => (w.code === code ? result.wonder : w)));
            if (tracked === code) setTracked(null);
            return result;
        },
        [tracked, setTracked]
    );

    const trackedWonder = wonders.find((w) => w.code === tracked && !w.foundAt) ?? null;
    return { wonders, error, refresh, discover, tracked: trackedWonder, setTracked };
}

const DEM_SOURCE = "wonder-terrain";

/**
 * 3D terrain reveal: turns on MapTiler terrain (exaggerated so mountains, canyons and cliffs pop),
 * flies in tilted, then orbits. Exiting removes the terrain again.
 */
export function useWonder3D(mapRef: React.RefObject<MapRef | null>) {
    const [active, setActive] = useState(false);
    const { orbiting, startOrbit, stopOrbit } = useMapOrbit(mapRef);

    const addTerrain = useCallback(() => {
        const map = mapRef.current?.getMap();
        if (!map) return;
        if (!map.getSource(DEM_SOURCE)) {
            map.addSource(DEM_SOURCE, {
                type: "raster-dem",
                url: `https://api.maptiler.com/tiles/terrain-rgb-v2/tiles.json?key=${MAPTILER_KEY}`,
                tileSize: 256,
            });
        }
        map.setTerrain({ source: DEM_SOURCE, exaggeration: 1.8 });
    }, [mapRef]);

    const enter = useCallback(
        (w: Wonder) => {
            const map = mapRef.current?.getMap();
            if (!map) return;
            stopOrbit();
            addTerrain();
            setActive(true);
            map.flyTo({ center: [w.longitude, w.latitude], zoom: w.revealZoom, pitch: 70, bearing: map.getBearing() - 40, duration: 5000, essential: true });
            map.once("moveend", () => startOrbit());
        },
        [mapRef, addTerrain, startOrbit, stopOrbit]
    );

    const exit = useCallback(
        (zoomOut = true) => {
            const map = mapRef.current?.getMap();
            stopOrbit();
            setActive(false);
            if (!map) return;
            map.setTerrain(null);
            if (zoomOut) map.flyTo({ zoom: 4, pitch: 20, bearing: 0, duration: 2500, essential: true });
        },
        [mapRef, stopOrbit]
    );

    // Basemap style changes drop the terrain: re-apply while in 3D.
    useEffect(() => {
        const map = mapRef.current?.getMap();
        if (!map || !active) return;
        const onStyle = () => addTerrain();
        map.on("style.load", onStyle);
        return () => {
            map.off("style.load", onStyle);
        };
    }, [mapRef, active, addTerrain]);

    return { active, orbiting, enter, exit, startOrbit };
}
