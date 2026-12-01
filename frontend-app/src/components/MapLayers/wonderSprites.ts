/**
 * Offscreen 2x Retina WebGL sprite renderer for discovered Wonders (WondersLayer).
 *
 * Replaces per-wonder DOM <Marker> elements (and their continuous CSS spin + double
 * drop-shadow filter repaints) with two GPU-composited Star-Crowned Golden Relic Medallion
 * sprites rendered at 60fps with native MapLibre collision detection and 3D globe occlusion.
 */
import type { Map as MaplibreMap } from 'maplibre-gl';
import type { Wonder } from '../../services/wondersApi';

export const WONDER_ICON_NATURAL = 'wonder-relic-natural-v1';
export const WONDER_ICON_ANCIENT = 'wonder-relic-ancient-v1';

export const wonderSpriteId = (kind: Wonder['kind']) =>
  kind === 'ANCIENT' ? WONDER_ICON_ANCIENT : WONDER_ICON_NATURAL;

const W = 112;
const H = 122;
const CX = W / 2;
const CY = 54;

const spriteCache = new Map<Wonder['kind'], ImageData>();

function drawSunburst(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(CX - 54, CY - 54);
  ctx.scale(108 / 56, 108 / 56);

  const poly = (pts: [number, number][], fill: string, stroke?: string, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
    ctx.restore();
  };

  // Cardinal golden rays
  poly([[28, 1], [30.8, 8], [25.2, 8]], '#fde047', '#7c4a03');
  poly([[28, 55], [30.8, 48], [25.2, 48]], '#fde047', '#7c4a03');
  poly([[1, 28], [8, 30.8], [8, 25.2]], '#fde047', '#7c4a03');
  poly([[55, 28], [48, 30.8], [48, 25.2]], '#fde047', '#7c4a03');

  // Diagonal rays
  poly([[9, 9], [15, 12.5], [12.5, 15]], '#fbbf24', undefined, 0.85);
  poly([[47, 9], [43.5, 15], [41, 12.5]], '#fbbf24', undefined, 0.85);
  poly([[9, 47], [12.5, 41], [15, 43.5]], '#fbbf24', undefined, 0.85);
  poly([[47, 47], [41, 43.5], [43.5, 41]], '#fbbf24', undefined, 0.85);

  ctx.restore();
}

function drawRelicIcon(ctx: CanvasRenderingContext2D, kind: Wonder['kind']) {
  const size = 46;
  const s = size / 28;
  ctx.save();
  ctx.translate(CX - size / 2, CY - size / 2);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 2 / s;
  ctx.shadowOffsetY = 1 / s;

  if (kind === 'ANCIENT') {
    // Classical temple pediment
    ctx.beginPath();
    ctx.moveTo(5, 12);
    ctx.lineTo(14, 4.5);
    ctx.lineTo(23, 12);
    ctx.closePath();
    ctx.fillStyle = '#fef08a';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#5c2d08';
    ctx.stroke();

    // Architrave
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(6.5, 12, 15, 2.4);
    ctx.lineWidth = 1.1;
    ctx.strokeRect(6.5, 12, 15, 2.4);

    // Three ivory columns
    ctx.fillStyle = '#fffbeb';
    for (const x of [8, 12.6, 17.2]) {
      ctx.beginPath();
      ctx.roundRect(x, 14.5, 2.8, 7, 0.6);
      ctx.fill();
      ctx.stroke();
    }

    // Stylobate base
    ctx.beginPath();
    ctx.roundRect(5, 21.5, 18, 3, 1);
    ctx.fillStyle = '#fde047';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else {
    // Sunrise glow behind emerald karst peak
    ctx.beginPath();
    ctx.arc(20, 8.5, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = '#fef08a';
    ctx.fill();

    // Karst mountain silhouette
    ctx.beginPath();
    ctx.moveTo(3, 21.5);
    ctx.lineTo(11.5, 7);
    ctx.lineTo(17.5, 16.5);
    ctx.lineTo(20.5, 12);
    ctx.lineTo(25, 21.5);
    ctx.closePath();
    ctx.fillStyle = '#22c55e';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#14532d';
    ctx.stroke();

    // Snow highlight
    ctx.beginPath();
    ctx.moveTo(11.5, 7);
    ctx.lineTo(14.5, 12.2);
    ctx.lineTo(11.5, 10.8);
    ctx.lineTo(8.6, 12.2);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Azure sea base
    ctx.beginPath();
    ctx.moveTo(4.5, 21.5);
    ctx.quadraticCurveTo(14, 19.5, 23.5, 21.5);
    ctx.lineTo(22, 24);
    ctx.lineTo(6, 24);
    ctx.closePath();
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
  }
  ctx.restore();
}

function renderWonderSprite(kind: Wonder['kind']): ImageData {
  const cached = spriteCache.get(kind);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Soft warm golden halo behind the medallion
  const halo = ctx.createRadialGradient(CX, CY, 26, CX, CY, 54);
  halo.addColorStop(0, 'rgba(251, 191, 36, 0.42)');
  halo.addColorStop(0.68, 'rgba(251, 191, 36, 0.14)');
  halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  // Golden pointer spike anchored at bottom center
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.moveTo(CX - 12, 92);
  ctx.lineTo(CX + 12, 92);
  ctx.lineTo(CX, 116);
  ctx.closePath();
  ctx.fillStyle = '#f5b31a';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#4d2905';
  ctx.stroke();
  ctx.restore();

  // 8-ray golden sunburst halo
  drawSunburst(ctx);

  // Sculpted conic-gold bezel
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 9;
  ctx.shadowOffsetY = 4;
  let bezelFill: string | CanvasGradient = '#f5b31a';
  if (typeof ctx.createConicGradient === 'function') {
    const grad = ctx.createConicGradient((25 * Math.PI) / 180, CX, CY);
    grad.addColorStop(0, '#fff9cf');
    grad.addColorStop(0.25, '#f5b31a');
    grad.addColorStop(0.5, '#ffea8a');
    grad.addColorStop(0.75, '#9a5d0c');
    grad.addColorStop(1, '#fff9cf');
    bezelFill = grad;
  }
  ctx.beginPath();
  ctx.arc(CX, CY, 39, 0, Math.PI * 2);
  ctx.fillStyle = bezelFill;
  ctx.fill();
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = '#4d2905';
  ctx.stroke();
  ctx.restore();

  // Core enamel disc (emerald for NATURAL, crimson for ANCIENT)
  ctx.beginPath();
  ctx.arc(CX, CY, 31.5, 0, Math.PI * 2);
  const core = ctx.createRadialGradient(CX - 8, CY - 12, 4, CX, CY, 33);
  if (kind === 'ANCIENT') {
    core.addColorStop(0, '#9b2c36');
    core.addColorStop(0.75, '#5e141c');
    core.addColorStop(1, '#460c12');
  } else {
    core.addColorStop(0, '#176b56');
    core.addColorStop(0.75, '#0b3d35');
    core.addColorStop(1, '#072b25');
  }
  ctx.fillStyle = core;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#593107';
  ctx.stroke();

  drawRelicIcon(ctx, kind);

  // Glossy curved highlight over top-left dome
  ctx.save();
  ctx.beginPath();
  ctx.arc(CX, CY, 30, 0, Math.PI * 2);
  ctx.clip();
  const glare = ctx.createRadialGradient(CX - 12, CY - 16, 2, CX - 10, CY - 14, 24);
  glare.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
  glare.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glare;
  ctx.fillRect(CX - 32, CY - 32, 64, 64);
  ctx.restore();

  const data = ctx.getImageData(0, 0, W, H);
  spriteCache.set(kind, data);
  return data;
}

/** Registers both Wonder relic sprites on the MapLibre map (and returns a `styleimagemissing` handler). */
export function registerWonderSprites(map: MaplibreMap) {
  const ensure = (kind: Wonder['kind']) => {
    const id = wonderSpriteId(kind);
    if (!map.hasImage(id)) {
      map.addImage(id, renderWonderSprite(kind), { pixelRatio: 2 });
    }
  };
  ensure('NATURAL');
  ensure('ANCIENT');

  return (missingId: string) => {
    if (missingId === WONDER_ICON_NATURAL) ensure('NATURAL');
    else if (missingId === WONDER_ICON_ANCIENT) ensure('ANCIENT');
  };
}
