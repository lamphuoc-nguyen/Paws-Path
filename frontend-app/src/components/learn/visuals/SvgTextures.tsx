import { useEffect, useState } from 'react';

import { useGamePrefs } from '../../../utils/gamePrefs';
import { TILES, TREE_SHEET, textureUrl } from './textures';
import type { TextureId } from './textures';
import { motionCss } from './motion';

/**
 * Shared look for the lesson drawings. Every Earth Lab visual (old and new) should use these
 * instead of flat colours or emoji:
 *
 * - Put <SvgTextures /> inside the <svg>'s <defs>, then fill shapes with fill="url(#tex-rock)" and
 *   so on. Lay a light gradient over a textured shape (opacity ~0.3) for shading.
 * - Trees and plants: <TreeSprite /> (pixel-art sheet). Pass `grow` to make one sprout in.
 * - Clouds and ash: filter="url(#tx-fluffy)".
 * - Motion goes under @media (prefers-reduced-motion: no-preference), with a sensible still frame.
 *
 * Tiles and the tree sheet are listed in ./textures.ts. Each tile repeats every `size` drawing
 * units, so the drawings keep their own detail on top. Lava, mantle and sea slowly drift.
 */

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .tx-sway { animation: tx-sway 3.4s ease-in-out infinite alternate; }
  .tx-grow { animation: tx-grow 1.3s cubic-bezier(0.2, 1.4, 0.4, 1) both; }
}
@keyframes tx-sway { from { transform: rotate(-2deg); } to { transform: rotate(2deg); } }
@keyframes tx-grow { from { transform: scale(0); } to { transform: scale(1); } }
`;

/**
 * Whether the drawing should hold still: the device asks for less motion and the player has not
 * turned on "Always animate lesson drawings" (SMIL animations ignore the CSS media query, so check here).
 */
function useReducedMotion() {
  const { lessonMotion } = useGamePrefs();
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced && !lessonMotion;
}

/**
 * One tree from the sheet, `size` units tall, standing with the foot of its trunk at (x, y).
 * It sways a little in the wind; with `grow` it sprouts up first (after `delay` seconds).
 */
export function TreeSprite({ cell, x, y, size = 24, grow = false, delay = 0 }: { cell: number; x: number; y: number; size?: number; grow?: boolean; delay?: number }) {
  const col = cell % 8;
  const row = Math.floor(cell / 8);
  // Pivot on the foot of the trunk, in drawing units. (fill-box would measure the whole sheet
  // image inside the cropping <svg>, not the one tree you see.)
  const pivot = { transformBox: 'view-box', transformOrigin: `${x}px ${y}px` } as const;
  return (
    <g className={grow ? 'tx-grow' : undefined} style={grow ? { ...pivot, animationDelay: `${delay}s` } : pivot}>
      {/* a different sway phase per tree, so a row of them doesn't move in step */}
      <g className="tx-sway" style={{ ...pivot, animationDelay: `${-((x * 7) % 34) / 10}s` }}>
        {/* trunks end about 2 px above the bottom of their cell */}
        <svg x={x - size / 2} y={y - size * (30 / 32)} width={size} height={size} viewBox={`${col * 32} ${row * 32} 32 32`} overflow="hidden">
          <image href={TREE_SHEET} width="256" height="288" style={{ imageRendering: 'pixelated' }} />
        </svg>
      </g>
    </g>
  );
}

export default function SvgTextures() {
  const reduced = useReducedMotion();
  return (
    <>
      <style>{motionCss(STYLE)}</style>
      {(Object.keys(TILES) as TextureId[]).map((id) => {
        const { size, drift } = TILES[id];
        return (
          <pattern key={id} id={`tex-${id}`} patternUnits="userSpaceOnUse" width={size} height={size}>
            <image href={textureUrl(id)} width={size} height={size} preserveAspectRatio="none" />
            {/* drifting a whole tile keeps the pattern seamless */}
            {drift && !reduced && (
              <animateTransform attributeName="patternTransform" type="translate" from="0 0" to={`${drift.x} ${drift.y}`} dur={`${drift.seconds}s`} repeatCount="indefinite" />
            )}
          </pattern>
        );
      })}

      <filter id="tx-fluffy" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="3" seed="5" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G" result="lumpy" />
        <feColorMatrix in="noise" type="saturate" values="0" result="grey" />
        <feComponentTransfer in="grey" result="shade">
          <feFuncR type="linear" slope="0.5" intercept="0.68" />
          <feFuncG type="linear" slope="0.5" intercept="0.68" />
          <feFuncB type="linear" slope="0.5" intercept="0.68" />
          <feFuncA type="linear" slope="0" intercept="1" />
        </feComponentTransfer>
        <feBlend in="lumpy" in2="shade" mode="multiply" result="shaded" />
        <feComposite in="shaded" in2="lumpy" operator="in" />
      </filter>
    </>
  );
}
