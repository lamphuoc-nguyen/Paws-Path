import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';

type Offset = { x: number; y: number };

const ORIGIN: Offset = { x: 0, y: 0 };
/** Gap kept between the panel and the window edge. */
const EDGE = 8;
const KEY_STEP = 16;
const KEY_STEP_BIG = 64;

function readOffset(key: string): Offset {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? 'null') as Partial<Offset> | null;
    return typeof raw?.x === 'number' && typeof raw?.y === 'number' ? { x: raw.x, y: raw.y } : ORIGIN;
  } catch {
    return ORIGIN;
  }
}

function writeOffset(key: string, offset: Offset) {
  try {
    localStorage.setItem(key, JSON.stringify(offset));
  } catch {
    // Storage blocked (private mode): the panel just won't remember where it was
  }
}

/**
 * Lets a HUD panel be dragged away from its default spot (it moves by a CSS translate, so its
 * own positioning classes stay the default). The panel never leaves the window, and the spot is
 * remembered per device under `storageKey`.
 *
 * Put `ref` and `style` on the panel and spread `handleProps` on its drag handle(s). The handle
 * also moves with the arrow keys (Shift: bigger steps); Home or a double-click puts it back.
 */
export function useDraggablePanel<T extends HTMLElement>(storageKey: string) {
  const [offset, setOffset] = useState<Offset>(() => readOffset(storageKey));
  const ref = useRef<T | null>(null);
  const offsetRef = useRef(offset);
  const dragRef = useRef<{ pointerX: number; pointerY: number; from: Offset } | null>(null);

  useEffect(() => {
    offsetRef.current = offset;
  }, [offset]);

  /** The nearest offset that keeps the whole panel inside the window. */
  const clamp = useCallback((wanted: Offset): Offset => {
    const el = ref.current;
    if (!el) return wanted;
    const rect = el.getBoundingClientRect();
    // Where the panel sits with no offset
    const left = rect.left - offsetRef.current.x;
    const top = rect.top - offsetRef.current.y;
    const fit = (value: number, start: number, size: number, room: number) =>
      Math.max(EDGE - start, Math.min(value, room - EDGE - start - size));
    return {
      x: fit(wanted.x, left, rect.width, window.innerWidth),
      y: fit(wanted.y, top, rect.height, window.innerHeight),
    };
  }, []);

  const moveTo = useCallback(
    (wanted: Offset, save: boolean) => {
      const next = clamp(wanted);
      offsetRef.current = next;
      setOffset(next);
      if (save) writeOffset(storageKey, next);
    },
    [clamp, storageKey],
  );

  // Pulled back on screen when it could have left it: a spot saved on a bigger window, a window
  // resize, or the panel itself growing (a feed filling up) near an edge
  useEffect(() => {
    const refit = () => moveTo(offsetRef.current, false);
    const frame = requestAnimationFrame(refit);
    window.addEventListener('resize', refit);
    const grows = typeof ResizeObserver === 'undefined' || !ref.current ? null : new ResizeObserver(refit);
    if (grows && ref.current) grows.observe(ref.current);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', refit);
      grows?.disconnect();
    };
  }, [moveTo]);

  const onPointerDown = useCallback((e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { pointerX: e.clientX, pointerY: e.clientY, from: offsetRef.current };
  }, []);

  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      moveTo({ x: drag.from.x + e.clientX - drag.pointerX, y: drag.from.y + e.clientY - drag.pointerY }, false);
    },
    [moveTo],
  );

  const endDrag = useCallback(() => {
    if (!dragRef.current) return;
    dragRef.current = null;
    writeOffset(storageKey, offsetRef.current);
  }, [storageKey]);

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      const step = e.shiftKey ? KEY_STEP_BIG : KEY_STEP;
      const { x, y } = offsetRef.current;
      const next =
        e.key === 'ArrowLeft' ? { x: x - step, y }
          : e.key === 'ArrowRight' ? { x: x + step, y }
            : e.key === 'ArrowUp' ? { x, y: y - step }
              : e.key === 'ArrowDown' ? { x, y: y + step }
                : e.key === 'Home' ? ORIGIN
                  : null;
      if (!next) return;
      e.preventDefault();
      moveTo(next, true);
    },
    [moveTo],
  );

  const reset = useCallback(() => moveTo(ORIGIN, true), [moveTo]);

  return {
    ref,
    style: { transform: `translate(${offset.x}px, ${offset.y}px)` },
    moved: offset.x !== 0 || offset.y !== 0,
    handleProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onKeyDown,
      onDoubleClick: reset,
    },
  };
}
