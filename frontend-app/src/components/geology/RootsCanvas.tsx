import { useEffect, useRef } from 'react';

/** The soil art's pixel grid: 576 wide, and the soil stack is about 1545/1600 of that tall. */
const GRID_W = 576;
const GRID_H = 556;
/** The plant row's side padding (px-4 / px-12), as a share of the width. */
const PAD = 0.04;
/** Where the topsoil starts, in grid pixels (3.7% of the stack). */
const TOP = 21;

export type RootDepth = 'shallow' | 'medium' | 'deep';
/** How far down each kind of root reaches, in grid pixels. */
const DEPTH: Record<RootDepth, number> = { shallow: 70, medium: 150, deep: 260 };

type Ctx = CanvasRenderingContext2D;

/** Stable pseudo-random 0..1, the same on every render. */
function noise(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** A root from (x, y) heading at `angle` (radians from straight down), thinning and forking as it goes. */
function root(ctx: Ctx, x: number, y: number, angle: number, length: number, width: number, seed: number, light: string, dark: string) {
  let cx = x;
  let cy = y;
  for (let i = 0; i < length; i++) {
    const wobble = (noise(seed + i * 0.37) - 0.5) * 0.5;
    cx += Math.sin(angle + wobble);
    cy += Math.cos(angle + wobble) * 0.9 + 0.1;
    const w = Math.max(1, Math.round(width * (1 - i / length)));
    const px = Math.round(cx);
    const py = Math.round(cy);
    ctx.fillStyle = dark;
    ctx.fillRect(px - 1, py, w + 2, 1);
    ctx.fillStyle = light;
    ctx.fillRect(px, py, w, 1);
    // Side roots split off now and then, pointing outward and down.
    if (width > 1 && i > 8 && i % 14 === 0 && noise(seed * 3 + i) > 0.45) {
      const side = noise(seed + i) > 0.5 ? 1 : -1;
      root(ctx, px, py, angle + side * (0.7 + noise(seed + i * 2) * 0.5), length * 0.35 * (1 - i / length) + 4, width - 1, seed + i * 7, light, dark);
    }
  }
}

/**
 * Roots reaching down from each plant into the soil, drawn on the soil art's pixel grid so they share
 * its pixel size: crops and herbs keep a fan of short roots in the topsoil, bushes reach the subsoil,
 * trees send a thick taproot deep down. Columns line up with the plant row above.
 */
export default function RootsCanvas({ plants, className = '' }: { plants: Array<{ depth: RootDepth; lit: boolean }>; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = plants.map((p) => `${p.depth}${p.lit ? 1 : 0}`).join(',');
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, GRID_W, GRID_H);
    const n = plants.length;
    plants.forEach((p, i) => {
      const x = Math.round(GRID_W * (PAD + ((1 - 2 * PAD) * (i + 0.5)) / n));
      // Faint until the plant is found, then they light up with it.
      ctx.globalAlpha = p.lit ? 0.9 : 0.5;
      const light = p.lit ? '#fff1c4' : '#e3cfa2';
      const dark = 'rgba(80,48,20,0.5)';
      const len = DEPTH[p.depth];
      if (p.depth === 'shallow') {
        // A fan of fine roots, like rice or onions.
        for (let k = -2; k <= 2; k++) root(ctx, x + k, TOP, k * 0.22, len * (0.7 + noise(i * 10 + k) * 0.3), 1, i * 31 + k, light, dark);
      } else {
        root(ctx, x, TOP, 0, len, p.depth === 'deep' ? 3 : 2, i * 53 + 1, light, dark);
        root(ctx, x - 1, TOP + 2, -0.9, len * 0.35, 2, i * 53 + 2, light, dark);
        root(ctx, x + 1, TOP + 3, 0.9, len * 0.35, 2, i * 53 + 3, light, dark);
      }
    });
    ctx.globalAlpha = 1;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (
    <canvas
      ref={ref}
      width={GRID_W}
      height={GRID_H}
      aria-hidden="true"
      className={className}
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
