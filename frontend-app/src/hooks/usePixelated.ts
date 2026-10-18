import { useEffect, useState } from 'react';

/** Finished pixelations by "src@size", shared by every component (each image is processed once). */
const cache = new Map<string, Promise<string>>();

/** Colours kept per sprite: few enough to read as pixel art, enough for light and shade. */
const PALETTE = 12;

/**
 * In place on RGBA `d` (size x size): solid-or-clear edges, a saturation lift, a k-means palette,
 * then a selective outline (each edge pixel's outside neighbour gets a dark shade of its colour).
 */
function toPixelArt(d: Uint8ClampedArray, size: number) {
  const solid: number[] = [];
  for (let i = 0; i < d.length; i += 4) {
    d[i + 3] = d[i + 3] >= 110 ? 255 : 0;
    if (!d[i + 3]) continue;
    const grey = (d[i] + d[i + 1] + d[i + 2]) / 3;
    for (let c = 0; c < 3; c++) d[i + c] = grey + (d[i + c] - grey) * 1.2;
    solid.push(i);
  }
  if (solid.length > PALETTE) {
    // Start from colours spread over the brightness range, then a few k-means rounds.
    const byLight = [...solid].sort((a, b) => d[a] + d[a + 1] + d[a + 2] - (d[b] + d[b + 1] + d[b + 2]));
    const centres = Array.from({ length: PALETTE }, (_, k) => {
      const i = byLight[Math.floor(((k + 0.5) * byLight.length) / PALETTE)];
      return [d[i], d[i + 1], d[i + 2]];
    });
    const owner = new Array<number>(solid.length).fill(0);
    for (let round = 0; round < 6; round++) {
      const sums = centres.map(() => [0, 0, 0, 0]);
      solid.forEach((i, n) => {
        let best = 0;
        let bestDist = Infinity;
        centres.forEach((c, k) => {
          const dist = (d[i] - c[0]) ** 2 + (d[i + 1] - c[1]) ** 2 + (d[i + 2] - c[2]) ** 2;
          if (dist < bestDist) {
            bestDist = dist;
            best = k;
          }
        });
        owner[n] = best;
        const sum = sums[best];
        sum[0] += d[i];
        sum[1] += d[i + 1];
        sum[2] += d[i + 2];
        sum[3]++;
      });
      sums.forEach((sum, k) => {
        if (sum[3]) centres[k] = [sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3]];
      });
    }
    solid.forEach((i, n) => {
      const c = centres[owner[n]];
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
    });
  }
  const at = (x: number, y: number) => (x >= 0 && y >= 0 && x < size && y < size ? (y * size + x) * 4 : -1);
  const edge: [number, number][] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (d[at(x, y) + 3]) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = at(x + dx, y + dy);
        if (n >= 0 && d[n + 3]) {
          edge.push([at(x, y), n]);
          break;
        }
      }
    }
  }
  for (const [i, n] of edge) {
    d[i] = d[n] * 0.3 + 12;
    d[i + 1] = d[n + 1] * 0.3 + 10;
    d[i + 2] = d[n + 2] * 0.3 + 18;
    d[i + 3] = 255;
  }
}

/**
 * Redraws a picture as pixel art on a size x size grid: shrunk with averaging (so detail turns into
 * clean blocks of colour), its edges made fully solid or fully clear, its colours a little brighter and
 * cut down to a small palette, and a dark outline traced around it, centred like object-contain.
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
        // 1 px is left free on every side for the outline.
        const scale = (size - 2) / Math.max(img.naturalWidth, img.naturalHeight);
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        // Bottom-aligned, like the art's own padding expects (plants stand on the ground).
        ctx.drawImage(img, Math.floor((size - w) / 2), size - 1 - h, w, h);
        const pixels = ctx.getImageData(0, 0, size, size);
        toPixelArt(pixels.data, size);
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
 * made (no canvas) or for animated GIFs and WebPs, which would lose their animation (the cross-section plays
 * those from ready-made pixel sprite sheets instead).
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
