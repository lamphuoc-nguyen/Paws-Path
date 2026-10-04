import { useEffect } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';

const BEARING_PER_PX = 0.4;
const PITCH_PER_PX = 0.3;

/**
 * Hold the middle mouse button and drag to rotate (left/right) and tilt (up/down) the camera.
 * Only active while `enabled`; ignored during fly-ins so the drag doesn't fight the animation.
 */
export function useMiddleMouseRotate(mapRef: React.RefObject<MapRef | null>, enabled: boolean) {
    useEffect(() => {
        const map = mapRef.current?.getMap();
        if (!map || !enabled) return;
        const container = map.getCanvasContainer();
        let lastX = 0;
        let lastY = 0;

        const onMove = (e: MouseEvent) => {
            const dx = e.clientX - lastX;
            const dy = e.clientY - lastY;
            lastX = e.clientX;
            lastY = e.clientY;
            map.jumpTo({ bearing: map.getBearing() + dx * BEARING_PER_PX, pitch: map.getPitch() - dy * PITCH_PER_PX });
        };
        const onUp = (e: MouseEvent) => {
            if (e.button !== 1) return;
            container.style.cursor = '';
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
        };
        const onDown = (e: MouseEvent) => {
            if (e.button !== 1) return;
            // Block the browser's middle-click autoscroll.
            e.preventDefault();
            if (map.isEasing()) return;
            lastX = e.clientX;
            lastY = e.clientY;
            container.style.cursor = 'grabbing';
            window.addEventListener('mousemove', onMove);
            window.addEventListener('mouseup', onUp);
        };

        container.addEventListener('mousedown', onDown);
        return () => {
            container.removeEventListener('mousedown', onDown);
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            container.style.cursor = '';
        };
    }, [mapRef, enabled]);
}
