import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';

import type { CityKey, SceneKey } from '../../config/crossSectionThemes';
import { motionForcedOn } from '../learn/visuals/motion';
import { city, cityLife } from './scenery/city';
import { COUNTRYSIDE } from './scenery/countryside';
import { SCENE_H, SCENE_W } from './scenery/pixels';

/**
 * The region's landscape between the sky and the field, drawn on the sky art's pixel grid and
 * scaled exactly like it (same object-fit), so the two line up and share one pixel size.
 * A city's moving parts animate only when motion is allowed (or forced on in the settings).
 */
export default function SceneryCanvas({ scene, city: cityKey = null, className = '', style }: { scene: SceneKey; city?: CityKey | null; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, SCENE_W, SCENE_H);
    if (scene !== 'city') {
      COUNTRYSIDE[scene](ctx);
      return;
    }
    const key = cityKey ?? 'saigon';
    city(ctx, key);
    const still = document.createElement('canvas');
    still.width = SCENE_W;
    still.height = SCENE_H;
    still.getContext('2d')?.drawImage(canvas, 0, 0);
    const frame = (t: number) => {
      ctx.clearRect(0, 0, SCENE_W, SCENE_H);
      ctx.drawImage(still, 0, 0);
      cityLife(ctx, key, t);
    };
    frame(0);
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches && !motionForcedOn()) return;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 80) return; // ~12 frames a second suits pixel art
      last = now;
      frame(now / 1000);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [scene, cityKey]);
  return <canvas ref={ref} width={SCENE_W} height={SCENE_H} aria-hidden="true" className={className} style={style} />;
}
