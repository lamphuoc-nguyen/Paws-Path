import React, { useEffect, useId, useRef } from 'react';

import { useGamePrefs } from '../../utils/gamePrefs';
import { getCachedVminPx } from '../../utils/spaceParallax';

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type Props = {
  /** 'back' sits behind the MapLibre globe canvas; 'front' sits above it for true 3D occlusion. */
  layer: 'back' | 'front';
  /** Visible only when zoomed out at globe scale with no country open. */
  visible: boolean;
  /** Ambient animations (off on `low` graphics tier per ui-rules.md 9.5). */
  ambient?: boolean;
};

interface OrbitSpec {
  /** Orbit semi-axes in `vmin` units around viewport center. */
  rxVmin: number;
  ryVmin: number;
  /** Tilt of the orbital ellipse in radians. */
  tiltRad: number;
  /** Seconds per full 360° revolution. */
  periodSec: number;
  /** Starting phase in radians. */
  phase: number;
  /** +1 counter-clockwise / eastward on front, -1 opposite. */
  dir: 1 | -1;
}

const AIRSHIP_ORBIT: OrbitSpec = {
  rxVmin: 27.5,
  ryVmin: 9.8,
  tiltRad: (-15 * Math.PI) / 180,
  periodSec: 30,
  phase: 0.4,
  dir: 1,
};

const SATELLITE_ORBIT: OrbitSpec = {
  rxVmin: 25.5,
  ryVmin: 10.6,
  tiltRad: (48 * Math.PI) / 180,
  periodSec: 23,
  phase: 2.8,
  dir: -1,
};

function computeOrbitPose(spec: OrbitSpec, tSec: number, vminPx: number) {
  const theta = spec.phase + spec.dir * ((tSec * 2 * Math.PI) / spec.periodSec);
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);

  // Local ellipse position before tilt
  const lx = cosT * spec.rxVmin * vminPx;
  const ly = sinT * spec.ryVmin * vminPx;
  // Rotate by orbital tilt
  const cosA = Math.cos(spec.tiltRad);
  const sinA = Math.sin(spec.tiltRad);
  const x = lx * cosA - ly * sinA;
  const y = lx * sinA + ly * cosA;

  // Depth z in [-1, 1]: >= 0 passes in front of Earth, < 0 passes behind Earth
  const z = sinT;
  const scale = 0.8 + ((z + 1) / 2) * 0.34;
  // Velocity vector on screen to orient craft naturally along its flight path
  const vx = -spec.dir * sinT * spec.rxVmin * cosA - spec.dir * cosT * spec.ryVmin * sinA;
  const facingLeft = vx < 0;

  return { x, y, z, scale, facingLeft };
}

/**
 * True 3D orbiting Explorer Airship & Brass Satellite gliding around Earth.
 * Mount once with `layer="back"` behind `<GlobeMap />` and once with `layer="front"` above it:
 * both share `performance.now()` so each craft seamlessly passes in front of Earth and slips behind it.
 */
const OrbitalExplorer = React.memo(function OrbitalExplorer({ layer, visible, ambient = true }: Props) {
  const uid = 'orb' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const { lessonMotion } = useGamePrefs();
  const allowMotion = lessonMotion || !prefersReduced();
  const airshipRef = useRef<HTMLDivElement>(null);
  const satRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible || !ambient || !allowMotion) return;

    let rafId = 0;
    let lastDraw = 0;
    let airVisible = false;
    let satVisible = false;

    const update = (ts: number) => {
      rafId = window.requestAnimationFrame(update);
      if (document.hidden || ts - lastDraw < 33) return; // ~30fps: silky smooth for 23-30s orbits
      lastDraw = ts;

      const tSec = ts / 1000;
      const vminPx = getCachedVminPx();

      // Update Explorer Airship (skip DOM writes completely while occluded on the opposite layer)
      const airEl = airshipRef.current;
      if (airEl) {
        const p = computeOrbitPose(AIRSHIP_ORBIT, tSec, vminPx);
        const onThisLayer = layer === 'front' ? p.z >= 0 : p.z < 0;
        if (onThisLayer) {
          if (!airVisible) {
            airEl.style.opacity = layer === 'front' ? '1' : '0.82';
            airVisible = true;
          }
          const flipX = p.facingLeft ? -1 : 1;
          airEl.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) scale(${(p.scale * flipX).toFixed(3)}, ${p.scale.toFixed(3)})`;
        } else if (airVisible) {
          airEl.style.opacity = '0';
          airVisible = false;
        }
      }

      // Update Brass Explorer Satellite
      const satEl = satRef.current;
      if (satEl) {
        const p = computeOrbitPose(SATELLITE_ORBIT, tSec, vminPx);
        const onThisLayer = layer === 'front' ? p.z >= 0 : p.z < 0;
        if (onThisLayer) {
          if (!satVisible) {
            satEl.style.opacity = layer === 'front' ? '0.96' : '0.72';
            satVisible = true;
          }
          const rot = ((tSec * 14) % 360).toFixed(1);
          satEl.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) scale(${p.scale.toFixed(3)}) rotate(${rot}deg)`;
        } else if (satVisible) {
          satEl.style.opacity = '0';
          satVisible = false;
        }
      }
    };

    rafId = window.requestAnimationFrame(update);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [layer, visible, ambient, allowMotion]);

  if (!visible || !ambient || !allowMotion) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none transition-opacity duration-500 ${
        lessonMotion ? 'lesson-motion' : ''
      } ${layer === 'front' ? 'z-[2]' : 'z-0'}`}
    >
      {/* Delicate vintage armillary orbit arcs (split cleanly into back half & front half) */}
      <svg
        viewBox="-50 -50 100 100"
        className="absolute left-1/2 top-1/2 h-[100vmin] w-[100vmin] -translate-x-1/2 -translate-y-1/2 overflow-visible"
      >
        <g transform="rotate(-15)">
          <path
            d={layer === 'back' ? 'M -27.5 0 A 27.5 9.8 0 0 1 27.5 0' : 'M 27.5 0 A 27.5 9.8 0 0 1 -27.5 0'}
            fill="none"
            stroke="#fef08a"
            strokeWidth="0.22"
            strokeDasharray="1.1 1.6"
            opacity={layer === 'front' ? 0.24 : 0.14}
          />
        </g>
        <g transform="rotate(48)">
          <path
            d={layer === 'back' ? 'M -25.5 0 A 25.5 10.6 0 0 1 25.5 0' : 'M 25.5 0 A 25.5 10.6 0 0 1 -25.5 0'}
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="0.18"
            strokeDasharray="0.9 1.8"
            opacity={layer === 'front' ? 0.2 : 0.11}
          />
        </g>
      </svg>

      {/* Orbiting Craft #1: Storybook Crimson & Brass Explorer Airship */}
      <div
        ref={airshipRef}
        className="absolute left-1/2 top-1/2 -ml-7 -mt-5 h-10 w-14 will-change-transform"
        style={{ opacity: 0 }}
      >
        <svg viewBox="0 0 72 52" className="h-full w-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]">
          <defs>
            <linearGradient id={`${uid}-hull`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="48%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id={`${uid}-stripe`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="50%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#b91c1c" />
            </linearGradient>
          </defs>
          {/* Tail vapor puff */}
          <circle cx="6" cy="21" r="3" fill="#e0f2fe" opacity="0.5" />
          <circle cx="1.5" cy="22" r="2" fill="#ffffff" opacity="0.35" />
          {/* Rear fins */}
          <path d="M 14 14 L 24 16 L 18 22 Z" fill="#dc2626" stroke="#451a03" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M 14 28 L 24 26 L 18 20 Z" fill="#dc2626" stroke="#451a03" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Dirigible balloon */}
          <ellipse cx="40" cy="21" rx="24" ry="13.5" fill={`url(#${uid}-hull)`} stroke="#451a03" strokeWidth="2" />
          {/* Racing crimson stripe */}
          <path d="M 17 21 Q 40 16, 63 21 Q 40 26, 17 21 Z" fill={`url(#${uid}-stripe)`} />
          {/* Golden compass emblem */}
          <circle cx="42" cy="21" r="4.5" fill="#fef08a" stroke="#78350f" strokeWidth="1.2" />
          <circle cx="42" cy="21" r="1.8" fill="#0284c7" />
          {/* Gloss highlight */}
          <ellipse cx="38" cy="13.5" rx="13" ry="3.2" fill="#ffffff" opacity="0.55" />
          {/* Gondola rigging & brass cabin */}
          <line x1="33" y1="34" x2="35" y2="40" stroke="#78350f" strokeWidth="1.4" />
          <line x1="47" y1="34" x2="45" y2="40" stroke="#78350f" strokeWidth="1.4" />
          <rect x="31" y="39" width="18" height="8" rx="3.5" fill="#b45309" stroke="#451a03" strokeWidth="1.6" />
          {/* Warm glowing portholes */}
          <circle cx="36" cy="43" r="1.8" fill="#fef08a" />
          <circle cx="44" cy="43" r="1.8" fill="#fef08a" />
        </svg>
      </div>

      {/* Orbiting Craft #2: Miniature Brass & Azure Explorer Satellite */}
      <div
        ref={satRef}
        className="absolute left-1/2 top-1/2 -ml-4 -mt-4 h-8 w-8 will-change-transform"
        style={{ opacity: 0 }}
      >
        <svg viewBox="0 0 40 40" className="h-full w-full drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]">
          {/* Solar wings */}
          <rect x="2" y="15" width="12" height="10" rx="1.6" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.5" />
          <line x1="8" y1="15" x2="8" y2="25" stroke="#bae6fd" strokeWidth="1" />
          <rect x="26" y="15" width="12" height="10" rx="1.6" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.5" />
          <line x1="32" y1="15" x2="32" y2="25" stroke="#bae6fd" strokeWidth="1" />
          {/* Golden core body */}
          <rect x="14.5" y="13.5" width="11" height="13" rx="2.5" fill="#fbbf24" stroke="#451a03" strokeWidth="1.6" />
          {/* Antenna & blinking beacon */}
          <line x1="20" y1="13.5" x2="20" y2="7.5" stroke="#fef08a" strokeWidth="1.5" />
          <circle cx="20" cy="6.5" r="2.5" fill="#fef08a" className="space-twinkle-a" />
          <circle cx="20" cy="20" r="2.2" fill="#e0f2fe" stroke="#0c4a6e" strokeWidth="1" />
        </svg>
      </div>
    </div>
  );
});

export default OrbitalExplorer;
