/** Drawing helpers shared by every scene: whole pixels on the sky art's 576x324 grid. */

/** The sky art is 576x324: drawing on the same grid keeps the scenery's pixels the same size. */
export const SCENE_W = 576;
export const SCENE_H = 324;

export type Ctx = CanvasRenderingContext2D;

/** Stable pseudo-random 0..1 per integer (no flicker between renders). */
export function noise(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** One pixel column from y0 (inclusive) to y1 (exclusive). Whole pixels keep edges crisp. */
export function column(ctx: Ctx, color: string, x: number, y0: number, y1: number) {
  const top = Math.round(y0);
  const h = Math.round(y1) - top;
  if (h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(x, top, 1, h);
}

/** A landmass whose top edge is `top(x)`, filled down to `bottom`. */
export function land(ctx: Ctx, color: string, top: (x: number) => number, bottom: number, x0 = 0, x1 = SCENE_W) {
  for (let x = x0; x < x1; x++) column(ctx, color, x, top(x), bottom);
}

/** A round treetop of pixel columns, darker underneath. */
export function crown(ctx: Ctx, cx: number, cy: number, r: number, color: string, shade: string) {
  for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const h = Math.sqrt(Math.max(0, r * r - (x - cx) * (x - cx))) * 0.75;
    column(ctx, color, x, cy - h, cy + h * 0.4);
    column(ctx, shade, x, cy + h * 0.4, cy + h);
  }
}

/** A straight line of pixels. */
export function line(ctx: Ctx, color: string, x0: number, y0: number, x1: number, y1: number) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / n);
    const y = y0 + ((y1 - y0) * i) / n;
    column(ctx, color, x, y, y + 1);
  }
}
