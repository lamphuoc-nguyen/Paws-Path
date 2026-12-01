import { useCallback, useEffect, useRef, useState } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';

import { getGamePrefs } from '../utils/gamePrefs';

/**
 * Slow camera orbit (~6°/s) around the current map centre. Stops as soon as the user drags,
 * zooms or touches the map; respects prefers-reduced-motion unless overridden in Settings.
 */
export function useMapOrbit(mapRef: React.RefObject<MapRef | null>) {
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

    const startOrbit = useCallback(() => {
        const map = mapRef.current?.getMap();
        if (!map) return;
        stopOrbit();
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches && !getGamePrefs().lessonMotion) return;
        setOrbiting(true);
        let last = performance.now();
        const tick = (now: number) => {
            const dt = now - last;
            last = now;
            map.setBearing(map.getBearing() + dt * 0.006);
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

    useEffect(() => () => stopOrbit(), [stopOrbit]);

    return { orbiting, startOrbit, stopOrbit };
}
