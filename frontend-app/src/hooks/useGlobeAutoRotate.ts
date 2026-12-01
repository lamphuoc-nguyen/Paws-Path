import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';

import { useGamePrefs } from '../utils/gamePrefs';

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Turns the globe gently while `spinning` (e.g., behind the lobby or after the player idles).
 * Honors `prefers-reduced-motion: reduce` unless the player opted in via Settings → Game →
 * "Always animate lessons and scenes" (`lessonMotion`), and pauses while dragging or hidden.
 */
export function useGlobeAutoRotate(
  mapRef: RefObject<MapRef | null>,
  spinning: boolean,
  degreesPerSecond = 2,
) {
  const { lessonMotion } = useGamePrefs();

  useEffect(() => {
    if (!spinning) return;
    if (!lessonMotion && prefersReduced()) return;

    let animationFrameId = 0;
    let lastTime = performance.now();

    const rotateGlobe = (time: number) => {
      animationFrameId = requestAnimationFrame(rotateGlobe);
      if (document.hidden || (!lessonMotion && prefersReduced())) {
        lastTime = time;
        return;
      }
      const map = mapRef.current;
      // Wait while the camera is already moving: jumpTo would cancel a fly-to and fight a drag.
      if (!map || map.getMap().isMoving()) {
        lastTime = time;
        return;
      }
      const dt = Math.min(time - lastTime, 120);
      lastTime = time;
      const deltaLng = (degreesPerSecond * dt) / 1000;
      const currentCenter = map.getCenter();
      map.jumpTo({ center: [currentCenter.lng + deltaLng, currentCenter.lat] });
    };

    animationFrameId = requestAnimationFrame(rotateGlobe);
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [mapRef, spinning, degreesPerSecond, lessonMotion]);
}

/**
 * Returns `true` once the player has been completely idle for `idleDelayMs` while `enabled` is true.
 * Immediately resets to `false` on any pointer movement, click, scroll, touch, or keypress.
 *
 * Uses a timestamp-checked timer instead of clearing/recreating timers on every `pointermove`,
 * avoiding timer churn and React state checks at 60–120Hz mouse polling rates.
 */
export function useGlobeIdle(enabled: boolean, idleDelayMs = 10_000): boolean {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    let isIdle = false;
    let lastActivity = performance.now();
    let timer = 0;

    const scheduleCheck = (delay: number) => {
      timer = window.setTimeout(() => {
        const remaining = idleDelayMs - (performance.now() - lastActivity);
        if (remaining <= 40) {
          isIdle = true;
          setIdle(true);
        } else {
          scheduleCheck(remaining);
        }
      }, delay);
    };

    const onActivity = () => {
      lastActivity = performance.now();
      if (isIdle) {
        isIdle = false;
        setIdle(false);
        window.clearTimeout(timer);
        scheduleCheck(idleDelayMs);
      }
    };

    scheduleCheck(idleDelayMs);

    const opts: AddEventListenerOptions = { passive: true };
    window.addEventListener('pointerdown', onActivity, opts);
    window.addEventListener('pointermove', onActivity, opts);
    window.addEventListener('wheel', onActivity, opts);
    window.addEventListener('keydown', onActivity, opts);
    window.addEventListener('touchstart', onActivity, opts);

    return () => {
      window.clearTimeout(timer);
      setIdle(false);
      window.removeEventListener('pointerdown', onActivity);
      window.removeEventListener('pointermove', onActivity);
      window.removeEventListener('wheel', onActivity);
      window.removeEventListener('keydown', onActivity);
      window.removeEventListener('touchstart', onActivity);
    };
  }, [enabled, idleDelayMs]);

  return enabled && idle;
}
