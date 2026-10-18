import { useEffect } from 'react';
import type { RefObject } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';

/** Turns the globe slowly (2° a second) while `spinning`, e.g. behind the lobby. */
export function useGlobeAutoRotate(mapRef: RefObject<MapRef | null>, spinning: boolean) {
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const rotateGlobe = (time: number) => {
      const map = mapRef.current;
      // Wait while the camera is already moving: jumpTo would cancel the fly back to the lobby
      // view (leaving the globe stuck where the player zoomed) and fight a drag.
      if (map && spinning && map.getMap().isMoving()) {
        lastTime = time;
      } else if (map && spinning) {
        const dt = time - lastTime;
        lastTime = time;
        const degreesPerSecond = 2;
        const deltaLng = (degreesPerSecond * dt) / 1000;
        const currentCenter = map.getCenter();
        map.jumpTo({ center: [currentCenter.lng + deltaLng, currentCenter.lat] });
      }
      animationFrameId = requestAnimationFrame(rotateGlobe);
    };

    if (spinning) {
      lastTime = performance.now();
      animationFrameId = requestAnimationFrame(rotateGlobe);
    }

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [mapRef, spinning]);
}
