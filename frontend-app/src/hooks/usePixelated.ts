import { useEffect, useState } from 'react';

/** Finished pixelations by "src@size", shared by every component (each image is processed once). */
const cache = new Map<string, Promise<string>>();

/**
 * Redraws a picture as pixel art on a size x size grid: shrunk with averaging (so detail turns into
 * clean blocks of colour), its edges made fully solid or fully clear, and centred like object-contain.
 * Shown with image-rendering: pixelated, it matches the pixel-art sky of the cross-section.
 */
function pixelate(src: string, size: number): Promise<string> {
  const key = `${src}@${size}`;
  let job = cache.get(key);
  if (!job) {
    job = new Promise<string>((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx || !img.naturalWidth) {
          reject(new Error('no canvas'));
          return;
        }
        const scale = size / Math.max(img.naturalWidth, img.naturalHeight);
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        // Bottom-aligned, like the art's own padding expects (plants stand on the ground).
        ctx.drawImage(img, Math.floor((size - w) / 2), size - h, w, h);
        const pixels = ctx.getImageData(0, 0, size, size);
        const d = pixels.data;
        for (let i = 3; i < d.length; i += 4) d[i] = d[i] >= 110 ? 255 : 0;
        ctx.putImageData(pixels, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => reject(new Error(`could not load ${src}`));
      img.src = src;
    });
    job.catch(() => cache.delete(key));
    cache.set(key, job);
  }
  return job;
}

/**
 * The pixel-art version of `src` (see pixelate), or `src` itself until it's ready, when it can't be
 * made (no canvas) or for animated GIFs and WebPs (the farm animals), which would lose their animation.
 */
export function usePixelated(src: string | undefined, size: number): string | undefined {
  const [done, setDone] = useState<{ key: string; url: string } | null>(null);
  const skip = !src || /\.(gif|webp)($|\?)/i.test(src);
  const key = `${src}@${size}`;
  useEffect(() => {
    if (skip || !src) return;
    let cancelled = false;
    pixelate(src, size)
      .then((url) => {
        if (!cancelled) setDone({ key, url });
      })
      .catch(() => undefined); // keep the original picture
    return () => {
      cancelled = true;
    };
  }, [src, size, key, skip]);
  return !skip && done?.key === key ? done.url : src;
}
