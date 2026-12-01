/**
 * Shared singleton mouse-parallax & cached viewport-dimension bus for the space backdrop,
 * interactive celestial friends, and 3D orbiting explorer.
 *
 * Uses ONE `pointermove` listener, ONE `resize` listener, and ONE on-demand `requestAnimationFrame`
 * lerp loop (which sleeps completely whenever the pointer settles) — avoiding duplicate listeners
 * and per-frame `window.innerWidth` / `window.innerHeight` reads across components.
 */

type ParallaxListener = (nx: number, ny: number) => void;

const listeners = new Set<ParallaxListener>();
let vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
let vh = typeof window !== 'undefined' ? window.innerHeight : 720;
let targetX = 0;
let targetY = 0;
let curX = 0;
let curY = 0;
let rafId = 0;
let attached = false;

function onResize() {
  vw = window.innerWidth || 1;
  vh = window.innerHeight || 1;
}

function tick() {
  rafId = 0;
  if (typeof document !== 'undefined' && document.hidden) return;
  curX += (targetX - curX) * 0.08;
  curY += (targetY - curY) * 0.08;

  for (const fn of listeners) fn(curX, curY);

  if (Math.abs(targetX - curX) > 0.004 || Math.abs(targetY - curY) > 0.004) {
    rafId = window.requestAnimationFrame(tick);
  }
}

function onPointerMove(e: PointerEvent) {
  if (e.pointerType === 'touch') return;
  targetX = (e.clientX / vw - 0.5) * 2;
  targetY = (e.clientY / vh - 0.5) * 2;
  if (!rafId) rafId = window.requestAnimationFrame(tick);
}

function syncAttachment() {
  if (typeof window === 'undefined') return;
  if (listeners.size > 0 && !attached) {
    attached = true;
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
  } else if (listeners.size === 0 && attached) {
    attached = false;
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointerMove);
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }
}

/** Subscribes to normalized smoothed mouse parallax coordinates `nx, ny ∈ [-1, 1]`. */
export function subscribeSpaceParallax(fn: ParallaxListener): () => void {
  listeners.add(fn);
  syncAttachment();
  return () => {
    listeners.delete(fn);
    syncAttachment();
  };
}

/** Returns cached `Math.min(innerWidth, innerHeight) / 100` without triggering layout reads. */
export function getCachedVminPx(): number {
  if (typeof window === 'undefined') return 7.2;
  if (!attached) {
    vw = window.innerWidth || 1280;
    vh = window.innerHeight || 720;
  }
  return Math.min(vw, vh) / 100;
}
