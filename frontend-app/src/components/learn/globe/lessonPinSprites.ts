/**
 * Offscreen 2x Retina sprite renderer for LessonPinsLayer's WebGL symbol layers.
 *
 * Replaces dozens of heavy DOM <Marker> elements with crisp GPU-composited sprites matching
 * the Explorer's Brass Compass Medallion design (LessonPinArt.tsx / lessonPins.css):
 *   - 10 module medallions (`lp-pin-<module>`) with sculpted conic-brass bezels, optional
 *     geological tile textures, glossy domes, custom vector emblems, and brass pointer spikes
 *   - On-demand cluster compass medallions (`lp-cluster-<count>`) stamped from a cached base
 *     template with a crimson wax counter seal (<0.2ms per unique count)
 */
import type { Map as MaplibreMap } from 'maplibre-gl';
import { LESSON_MODULES } from '../../../config/lessons';
import { textureUrl, type TextureId } from '../visuals/textures';

export const PIN_SPRITE_PREFIX = 'lp-pin-';
export const CLUSTER_SPRITE_PREFIX = 'lp-cluster-';

export const pinSpriteId = (module: string) => `${PIN_SPRITE_PREFIX}${module}`;
export const clusterSpriteId = (count: number | string) => `${CLUSTER_SPRITE_PREFIX}${count}`;

const MODULE_TEXTURE: Record<string, TextureId> = {
  'earth-basics': 'rock',
  'restless-earth': 'lava',
  'rocks-minerals': 'crust',
  'weather-climate': 'sea',
  'world-nature': 'tundra',
  'vietnam-nature': 'grass',
  'deltas-sea': 'sand',
  'map-earth': 'ice',
  'shaping-land': 'sandstone',
  'water-life': 'soil',
};

const MODULE_BASE_COLOR: Record<string, [string, string]> = {
  'earth-basics': ['#4b392c', '#231914'],
  'restless-earth': ['#7c2d12', '#3b0a0a'],
  'rocks-minerals': ['#1e3a5f', '#0c1f38'],
  'weather-climate': ['#0e4a6b', '#09263c'],
  'world-nature': ['#134e4a', '#0a2b29'],
  'vietnam-nature': ['#14532d', '#0a2d18'],
  'deltas-sea': ['#785a28', '#3c2c12'],
  'map-earth': ['#1e3a8a', '#101d47'],
  'shaping-land': ['#78350f', '#3b1a07'],
  'water-life': ['#115e59', '#082f2d'],
};

const PIN_W = 84;
const PIN_H = 100;
const CLUSTER_W = 108;
const CLUSTER_H = 104;

const textureCache = new Map<TextureId, HTMLImageElement>();
const textureLoading = new Map<TextureId, Promise<HTMLImageElement | null>>();
let clusterBaseCanvas: HTMLCanvasElement | null = null;

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function loadTexture(id: TextureId): Promise<HTMLImageElement | null> {
  const cached = textureCache.get(id);
  if (cached) return Promise.resolve(cached);
  const pending = textureLoading.get(id);
  if (pending) return pending;

  const p = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      textureCache.set(id, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = textureUrl(id);
  });
  textureLoading.set(id, p);
  return p;
}

function fillBrassBezel(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  let fill: CanvasGradient;
  if (typeof ctx.createConicGradient === 'function') {
    const grad = ctx.createConicGradient(Math.PI / 6, cx, cy);
    grad.addColorStop(0, '#fff5bf');
    grad.addColorStop(0.25, '#d99926');
    grad.addColorStop(0.5, '#fae296');
    grad.addColorStop(0.75, '#7a4a0b');
    grad.addColorStop(1, '#fff5bf');
    fill = grad;
  } else {
    const grad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    grad.addColorStop(0, '#fff5bf');
    grad.addColorStop(0.5, '#d99926');
    grad.addColorStop(1, '#7a4a0b');
    fill = grad;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#442205';
  ctx.stroke();

  // Crisp top specular highlight along the brass rim
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1.5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.stroke();
}

function drawPointerSpike(ctx: CanvasRenderingContext2D, cx: number, topY: number, tipY: number) {
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 11, topY);
  ctx.lineTo(cx + 11, topY);
  ctx.lineTo(cx, tipY);
  ctx.closePath();
  const grad = ctx.createLinearGradient(cx - 10, topY, cx + 10, tipY);
  grad.addColorStop(0, '#fae296');
  grad.addColorStop(0.55, '#d99926');
  grad.addColorStop(1, '#7a4a0b');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#442205';
  ctx.stroke();
  ctx.restore();
}

function drawDiscInterior(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  module: string,
  tex: HTMLImageElement | null,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const [c0, c1] = MODULE_BASE_COLOR[module] ?? ['#2b2a29', '#131926'];
  const bg = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.3, r * 0.1, cx, cy, r);
  bg.addColorStop(0, c0);
  bg.addColorStop(1, c1);
  ctx.fillStyle = bg;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  if (tex) {
    // Tile the geological texture cleanly at ~96px (matching 48px CSS @ 2x)
    const tileSize = 96;
    ctx.drawImage(tex, cx - tileSize / 2, cy - tileSize / 2, tileSize, tileSize);
  }

  // Soft dark scrim + glossy dome highlight so vector emblems pop over any texture
  const dome = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.42, r * 0.08, cx, cy, r);
  dome.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
  dome.addColorStop(0.58, 'rgba(12, 20, 42, 0.28)');
  dome.addColorStop(1, 'rgba(8, 14, 30, 0.54)');
  ctx.fillStyle = dome;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = 'rgba(54, 28, 6, 0.78)';
  ctx.stroke();
}

/** Draws the module's custom 28x28 vector emblem scaled & centered at (cx, cy). */
function drawModuleEmblem(ctx: CanvasRenderingContext2D, module: string, cx: number, cy: number, size: number) {
  const s = size / 28;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 3 / s;
  ctx.shadowOffsetY = 1.5 / s;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const poly = (pts: [number, number][], fill: string, stroke?: string, lw = 1.4, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
    ctx.restore();
  };

  switch (module) {
    case 'rocks-minerals':
      poly([[8, 5], [20, 5], [25, 11], [14, 24], [3, 11]], '#38bdf8', '#0c4a6e', 1.6);
      poly([[8, 5], [14, 11], [3, 11]], '#bae6fd');
      poly([[20, 5], [25, 11], [14, 11]], '#7dd3fc');
      poly([[8, 5], [20, 5], [14, 11]], '#e0f2fe');
      poly([[14, 11], [25, 11], [14, 24]], '#0284c7', undefined, 1, 0.75);
      break;

    case 'restless-earth':
      poly([[4, 23], [10.5, 10], [17.5, 10], [24, 23]], '#573222', '#2c140a', 1.5);
      ctx.beginPath();
      ctx.moveTo(10.5, 10);
      ctx.quadraticCurveTo(14, 14, 17.5, 10);
      ctx.lineTo(19.5, 15);
      ctx.quadraticCurveTo(16, 14, 14, 18);
      ctx.quadraticCurveTo(12, 14, 9, 15);
      ctx.closePath();
      ctx.fillStyle = '#f97316';
      ctx.fill();
      poly([[12, 10], [14, 15], [16, 10]], '#fde047');
      for (const [x, y, r, fill] of [
        [14, 5.5, 2.2, '#fef08a'],
        [9.5, 7, 1.4, '#fb923c'],
        [18.5, 6.8, 1.5, '#fb923c'],
      ] as const) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
      }
      break;

    case 'weather-climate':
      ctx.beginPath();
      ctx.arc(18.5, 10, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#b45309';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(7.5, 19.5);
      ctx.bezierCurveTo(4.8, 19.5, 3.5, 17, 4.8, 14.8);
      ctx.bezierCurveTo(5.5, 13.5, 6.8, 13, 8, 13.2);
      ctx.bezierCurveTo(8.8, 10.2, 13.5, 9.5, 15.5, 12);
      ctx.bezierCurveTo(18.2, 11.8, 20.5, 13.8, 20, 16.5);
      ctx.bezierCurveTo(19.6, 18.4, 18, 19.5, 16, 19.5);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#0369a1';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, 22);
      ctx.lineTo(9, 25);
      ctx.moveTo(14.5, 22);
      ctx.lineTo(13.5, 25);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#7dd3fc';
      ctx.stroke();
      break;

    case 'vietnam-nature':
      poly([[3, 22], [10.5, 9], [16, 18], [19.5, 12.5], [25, 22]], '#22c55e', '#14532d', 1.5);
      poly([[10.5, 9], [13.5, 14], [10.5, 12.6], [7.8, 14]], '#dcfce7');
      ctx.beginPath();
      ctx.moveTo(4, 22);
      ctx.lineTo(24, 22);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#86efac';
      ctx.stroke();
      break;

    case 'deltas-sea':
      ctx.beginPath();
      ctx.arc(14, 14, 10.5, 0, Math.PI * 2);
      ctx.fillStyle = '#0ea5e9';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#0c4a6e';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, 15);
      ctx.quadraticCurveTo(10, 11, 14, 15);
      ctx.quadraticCurveTo(18, 19, 22, 15);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#e0f2fe';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(7, 19.5);
      ctx.quadraticCurveTo(11, 16.5, 15, 19.5);
      ctx.quadraticCurveTo(18, 21.5, 21, 19);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#bae6fd';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(19, 8.5, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      break;

    case 'map-earth':
      ctx.beginPath();
      ctx.arc(14, 14, 10.5, 0, Math.PI * 2);
      ctx.fillStyle = '#1d4ed8';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#fef08a';
      ctx.stroke();
      poly([[14, 5], [16.8, 14], [14, 16], [11.2, 14]], '#ef4444');
      poly([[14, 23], [16.8, 14], [14, 12], [11.2, 14]], '#ffffff');
      ctx.beginPath();
      ctx.arc(14, 14, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      break;

    case 'shaping-land':
      ctx.beginPath();
      ctx.roundRect(4, 6, 20, 16, 3);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.beginPath();
      ctx.moveTo(4, 11.5);
      ctx.quadraticCurveTo(11, 9.5, 16, 12);
      ctx.quadraticCurveTo(20, 13.5, 24, 11);
      ctx.lineTo(24, 16.5);
      ctx.quadraticCurveTo(17, 18.5, 11, 16);
      ctx.quadraticCurveTo(7, 15, 4, 17);
      ctx.closePath();
      ctx.fillStyle = '#d97706';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4, 17);
      ctx.quadraticCurveTo(12, 15, 18, 17.5);
      ctx.lineTo(24, 17);
      ctx.lineTo(24, 22);
      ctx.lineTo(4, 22);
      ctx.closePath();
      ctx.fillStyle = '#92400e';
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.roundRect(4, 6, 20, 16, 3);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#78350f';
      ctx.stroke();
      break;

    case 'water-life':
      ctx.beginPath();
      ctx.moveTo(14, 4);
      ctx.bezierCurveTo(14, 4, 7, 12.5, 7, 17);
      ctx.bezierCurveTo(7, 21, 10.1, 24, 14, 24);
      ctx.bezierCurveTo(17.9, 24, 21, 21, 21, 17);
      ctx.bezierCurveTo(21, 12.5, 14, 4, 14, 4);
      ctx.closePath();
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#0c4a6e';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(11, 16.5);
      ctx.bezierCurveTo(11, 14, 12.5, 11.5, 14, 9.5);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e0f2fe';
      ctx.stroke();
      break;

    case 'world-nature':
      ctx.beginPath();
      ctx.arc(14, 14, 10.5, 0, Math.PI * 2);
      ctx.fillStyle = '#0f766e';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#064e3b';
      ctx.stroke();
      poly([[6, 19], [14, 8], [22, 19]], '#4ade80', '#064e3b', 1.2);
      poly([[14, 8], [17.5, 13], [14, 11.8], [10.5, 13]], '#ffffff');
      break;

    default: // earth-basics
      ctx.beginPath();
      ctx.arc(14, 14, 10.5, 0, Math.PI * 2);
      ctx.fillStyle = '#2563eb';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#1e3a8a';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(7.5, 11);
      ctx.bezierCurveTo(10, 8.5, 13.5, 9.5, 14.5, 12);
      ctx.bezierCurveTo(15.5, 14.5, 12.5, 16.5, 13.5, 19);
      ctx.bezierCurveTo(11, 20, 8, 18, 7.5, 11);
      ctx.closePath();
      ctx.fillStyle = '#4ade80';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(16.5, 8.5);
      ctx.bezierCurveTo(19.5, 9.5, 21.5, 12, 21, 15.5);
      ctx.bezierCurveTo(19, 15, 17.5, 13.5, 16.5, 14);
      ctx.bezierCurveTo(16, 12, 15.5, 10, 16.5, 8.5);
      ctx.closePath();
      ctx.fillStyle = '#4ade80';
      ctx.fill();
      break;
  }
  ctx.restore();
}

/** Draws the antique brass compass rose (ClusterCompassIcon) inside cluster medallions. */
function drawCompassRose(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  const s = size / 24;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(s, s);

  ctx.beginPath();
  ctx.arc(12, 12, 9.5, 0, Math.PI * 2);
  ctx.fillStyle = '#132145';
  ctx.fill();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = '#fde08d';
  ctx.stroke();

  const poly = (pts: [number, number][], fill: string, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  };

  poly([[3.5, 12], [12, 9.8], [13.5, 12], [12, 14.2]], '#fde08d', 0.75);
  poly([[20.5, 12], [12, 9.8], [10.5, 12], [12, 14.2]], '#fde08d', 0.75);
  poly([[12, 3.5], [14.4, 12], [12, 13.6], [9.6, 12]], '#f87166');
  poly([[12, 20.5], [14.4, 12], [12, 10.4], [9.6, 12]], '#fffbeb');

  ctx.beginPath();
  ctx.arc(12, 12, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = '#fde047';
  ctx.fill();
  ctx.lineWidth = 0.9;
  ctx.strokeStyle = '#5c3606';
  ctx.stroke();

  ctx.restore();
}

function renderPinImageData(module: string, tex: HTMLImageElement | null): ImageData {
  const canvas = createCanvas(PIN_W, PIN_H);
  const ctx = canvas.getContext('2d')!;
  const cx = PIN_W / 2;
  const cy = 42;

  drawPointerSpike(ctx, cx, 75, 96);

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  fillBrassBezel(ctx, cx, cy, 36);
  ctx.restore();

  drawDiscInterior(ctx, cx, cy, 29, module, tex);
  drawModuleEmblem(ctx, module, cx, cy, 39);

  return ctx.getImageData(0, 0, PIN_W, PIN_H);
}

function getClusterBaseCanvas(): HTMLCanvasElement {
  if (clusterBaseCanvas) return clusterBaseCanvas;
  const canvas = createCanvas(CLUSTER_W, CLUSTER_H);
  const ctx = canvas.getContext('2d')!;
  const cx = 48;
  const cy = 50;

  // Compact stacked brass ring peeking slightly to the right to signify a grouped stop
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.arc(cx + 10, cy + 1, 32, 0, Math.PI * 2);
  ctx.fillStyle = '#2d241b';
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#e6b249';
  ctx.stroke();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#442205';
  ctx.stroke();
  ctx.restore();

  drawPointerSpike(ctx, cx, 83, 102);

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  fillBrassBezel(ctx, cx, cy, 36);
  ctx.restore();

  drawDiscInterior(ctx, cx, cy, 29, 'map-earth', null);
  drawCompassRose(ctx, cx, cy, 42);

  clusterBaseCanvas = canvas;
  return canvas;
}

export function renderClusterImageData(countLabel: string): ImageData {
  const canvas = createCanvas(CLUSTER_W, CLUSTER_H);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(getClusterBaseCanvas(), 0, 0);

  // Stamped crimson wax counter seal at top-right of the medallion
  const digits = countLabel.length;
  const rx = digits >= 3 ? 25 : digits === 2 ? 21 : 18;
  const ry = 18;
  const sx = 78;
  const sy = 22;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.roundRect(sx - rx, sy - ry, rx * 2, ry * 2, ry);
  const seal = ctx.createRadialGradient(sx - 6, sy - 6, 3, sx, sy, rx + 4);
  seal.addColorStop(0, '#f87166');
  seal.addColorStop(0.58, '#c82333');
  seal.addColorStop(1, '#7c0e18');
  ctx.fillStyle = seal;
  ctx.fill();
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = '#f7d98c';
  ctx.stroke();
  ctx.restore();

  ctx.font = '900 20px "Nunito", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff8ed';
  ctx.fillText(countLabel, sx, sy + 1);

  return ctx.getImageData(0, 0, CLUSTER_W, CLUSTER_H);
}

/**
 * Registers all module pin sprites on the MapLibre map (immediately with base colours, then
 * seamlessly upgrades each with its geological texture once decoded) and handles on-demand
 * cluster count sprites via `styleimagemissing`.
 */
export function registerLessonPinSprites(map: MaplibreMap, cancelled: () => boolean) {
  const ensureModuleSprite = (module: string) => {
    const id = pinSpriteId(module);
    const texId = MODULE_TEXTURE[module] ?? 'rock';
    const cachedTex = textureCache.get(texId) ?? null;

    if (!map.hasImage(id)) {
      map.addImage(id, renderPinImageData(module, cachedTex), { pixelRatio: 2 });
    }
    if (!cachedTex) {
      void loadTexture(texId).then((img) => {
        if (!img || cancelled()) return;
        const upgraded = renderPinImageData(module, img);
        if (map.hasImage(id)) map.updateImage(id, upgraded);
        else map.addImage(id, upgraded, { pixelRatio: 2 });
      });
    }
  };

  for (const mod of LESSON_MODULES) ensureModuleSprite(mod);

  return (missingId: string) => {
    if (missingId.startsWith(PIN_SPRITE_PREFIX)) {
      ensureModuleSprite(missingId.slice(PIN_SPRITE_PREFIX.length));
    } else if (missingId.startsWith(CLUSTER_SPRITE_PREFIX)) {
      if (!map.hasImage(missingId)) {
        const countLabel = missingId.slice(CLUSTER_SPRITE_PREFIX.length);
        map.addImage(missingId, renderClusterImageData(countLabel), { pixelRatio: 2 });
      }
    }
  };
}
