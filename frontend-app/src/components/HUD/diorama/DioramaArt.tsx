/**
 * Handcrafted SVG craftsmanship for the 3D Isometric Diorama StyleSwitcher,
 * matching the storybook cartography aesthetic of PlayerHud's TicketArt.tsx:
 *   - Mahogany & brass specimen case with SVG wood/paper grain & faint compass arcs
 *   - Spinning brass compass rose jewel
 *   - Red/gold wax check seal that slams onto the active diorama tile
 *   - Live atmospheric overlay effects layered over custom illustrated map-style art
 *   - 2.5D pop-out explorer charms peeking above hovered/active tiles
 */
import { useId } from 'react';
import type { MapVariant } from '../StyleSwitcher';

type SelectableVariant = Exclude<MapVariant, 'dark'>;

function useSvgId(): string {
  return 'dm' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

/**
 * Mahogany & brass specimen tray backdrop with SVG wood grain, aged parchment mat,
 * faint latitude/longitude compass lines, and riveted brass corner brackets.
 * Restyles automatically via CSS custom properties in dioramaSwitcher.css (day vs night).
 */
export function CaseBackdrop() {
  const id = useSvgId();
  return (
    <svg
      className="dm-case-bg"
      viewBox="0 0 420 210"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`${id}inner`}>
          <rect x="9" y="9" width="402" height="192" rx="10" />
        </clipPath>
        <filter id={`${id}wood`}>
          <feTurbulence type="fractalNoise" baseFrequency=".015 .32" numOctaves="3" seed="11" />
          <feColorMatrix values="0 0 0 0 .25 0 0 0 0 .11 0 0 0 0 .03 0 0 0 1.25 -.35" />
        </filter>
        <filter id={`${id}grain`}>
          <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 .42 0 0 0 0 .27 0 0 0 0 .08 0 0 0 1 0" />
        </filter>
        <radialGradient id={`${id}vignette`} cx=".5" cy=".5" r=".72">
          <stop offset=".5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#4c2606" stopOpacity="1" />
        </radialGradient>
        <linearGradient id={`${id}frame`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--dm-wood-hi)' }} />
          <stop offset="55%" style={{ stopColor: 'var(--dm-wood-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--dm-wood-lo)' }} />
        </linearGradient>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3b8" />
          <stop offset="48%" stopColor="#e3ab3c" />
          <stop offset="100%" stopColor="#8a5612" />
        </linearGradient>
      </defs>

      {/* Bevelled mahogany outer frame */}
      <rect x="1" y="1" width="418" height="208" rx="15" fill={`url(#${id}frame)`} stroke="#3c1b09" strokeWidth="2" />
      <rect x="2" y="2" width="416" height="206" rx="14" filter={`url(#${id}wood)`} opacity=".55" />
      <rect x="3" y="3" width="414" height="204" rx="13" fill="none" stroke="rgba(255,228,176,.42)" strokeWidth="1.2" />

      {/* Recessed parchment / midnight-atlas mat */}
      <g clipPath={`url(#${id}inner)`}>
        <rect x="9" y="9" width="402" height="192" style={{ fill: 'var(--dm-mat)' }} />
        {/* Faint cartographic latitude/longitude arcs & compass rings */}
        <g style={{ stroke: 'var(--dm-rule)' }} strokeWidth=".85" fill="none" opacity=".36">
          <circle cx="355" cy="175" r="76" strokeDasharray="3 4" />
          <circle cx="355" cy="175" r="46" />
          <ellipse cx="140" cy="210" rx="165" ry="96" />
          <ellipse cx="140" cy="210" rx="105" ry="60" strokeDasharray="2 4" />
          <path d="M9 44 H411" strokeDasharray="2 5" opacity=".6" />
        </g>
        <rect x="9" y="9" width="402" height="192" filter={`url(#${id}grain)`} style={{ opacity: 'var(--dm-grain)' }} />
        <rect x="9" y="9" width="402" height="192" fill={`url(#${id}vignette)`} style={{ opacity: 'var(--dm-age)' }} />
        {/* Gentle periodic foil glint sweeping across the mat */}
        <rect className="dm-mat-shine" x="-70" y="0" width="38" height="220" fill="#fff" opacity=".14" />
      </g>

      {/* Carved inner lip border */}
      <rect x="9" y="9" width="402" height="192" rx="10" fill="none" stroke="#4a220b" strokeWidth="2" opacity=".75" />
      <rect x="11" y="11" width="398" height="188" rx="9" fill="none" style={{ stroke: 'var(--dm-mat-trim)' }} strokeWidth="1" opacity=".55" />

      {/* 4 ornate brass corner brackets with rivets */}
      <g fill={`url(#${id}brass)`} stroke="#523007" strokeWidth="1">
        <path d="M3 20 Q3 3 20 3 L32 3 L32 10 L20 10 Q10 10 10 20 L10 32 L3 32 Z" />
        <path d="M417 20 Q417 3 400 3 L388 3 L388 10 L400 10 Q410 10 410 20 L410 32 L417 32 Z" />
        <path d="M3 190 Q3 207 20 207 L32 207 L32 200 L20 200 Q10 200 10 190 L10 178 L3 178 Z" />
        <path d="M417 190 Q417 207 400 207 L388 207 L388 200 L400 200 Q410 200 410 190 L410 178 L417 178 Z" />
      </g>
      <g fill="#fff8d6" stroke="#633c09" strokeWidth=".9">
        <circle cx="11" cy="11" r="2.6" />
        <circle cx="409" cy="11" r="2.6" />
        <circle cx="11" cy="199" r="2.6" />
        <circle cx="409" cy="199" r="2.6" />
      </g>
    </svg>
  );
}

/** Miniature brass compass jewel mounted beside the case nameplate. */
export function CompassJewel({ className = '' }: { className?: string }) {
  const id = useSvgId();
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 28 28" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}rim`} cx=".35" cy=".3" r=".7">
          <stop offset="0%" stopColor="#fff6c4" />
          <stop offset="55%" stopColor="#e1a934" />
          <stop offset="100%" stopColor="#7a4c0c" />
        </radialGradient>
      </defs>
      <circle cx="14" cy="14" r="13" fill={`url(#${id}rim)`} stroke="#4b2a06" strokeWidth="1.2" />
      <circle cx="14" cy="14" r="9.5" fill="#172546" stroke="#8a5a14" strokeWidth="1" />
      <g className="dm-compass-needle">
        <polygon points="14,5.5 16.5,14 14,15.5 11.5,14" fill="#ef4444" />
        <polygon points="14,22.5 16.5,14 14,12.5 11.5,14" fill="#f8fafc" />
      </g>
      <circle cx="14" cy="14" r="2.2" fill="#fde047" stroke="#5c3606" strokeWidth=".8" />
    </svg>
  );
}

/** Hand-stamped crimson wax check seal matching PlayerHud's WaxSeal aesthetic. */
export function WaxCheckSeal({ fresh }: { fresh?: boolean }) {
  const id = useSvgId();
  const blob = 'M16 2 C21 1 24 4 27 6 C31 9 31 14 29 18 C31 23 27 28 22 29 C17 31 11 30 7 27 C3 24 1 19 3 14 C2 9 6 4 11 3 C13 2 14.5 2 16 2 Z';
  return (
    <svg
      className={`dm-wax-seal ${fresh ? 'dm-wax-slam' : ''}`}
      width="26"
      height="26"
      viewBox="0 0 32 32"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${id}wax`} cx=".35" cy=".3" r=".75">
          <stop offset="0%" stopColor="#f87166" />
          <stop offset="55%" stopColor="#c82333" />
          <stop offset="100%" stopColor="#7c0e18" />
        </radialGradient>
      </defs>
      <path d={blob} fill={`url(#${id}wax)`} stroke="#5d0a12" strokeWidth="1.1" />
      <circle cx="16" cy="16" r="10" fill="none" stroke="#ffd8cf" strokeWidth="1" opacity=".6" />
      <path
        d="M11 16.5 L14.5 20 L21.5 12.5"
        fill="none"
        stroke="#fff3eb"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Live ambient SVG atmosphere layered gently over each custom diorama illustration
 * (pauses automatically on `low` graphics tier or reduced motion).
 */
export function TileAtmosphereOverlay({ variant }: { variant: MapVariant }) {
  if (variant === 'satellite') {
    return (
      <svg viewBox="0 0 100 66" className="dm-atmo-svg" aria-hidden="true">
        <g className="dm-anim-cloud">
          <ellipse cx="18" cy="16" rx="14" ry="4.5" fill="#fff" opacity=".32" />
          <ellipse cx="28" cy="14" rx="9" ry="3.2" fill="#fff" opacity=".28" />
        </g>
        <g className="dm-anim-sat">
          <circle cx="10" cy="24" r="2.2" fill="#fef08a" opacity=".95" />
          <circle cx="10" cy="24" r="5" fill="#fef08a" opacity=".28" />
        </g>
      </svg>
    );
  }
  if (variant === 'streets') {
    return (
      <svg viewBox="0 0 100 66" className="dm-atmo-svg" aria-hidden="true">
        <path
          d="M14 54 Q40 40 54 28 T80 18"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2.2"
          strokeDasharray="4 4"
          strokeLinecap="round"
          opacity=".85"
          className="dm-anim-dash"
        />
        <circle cx="80" cy="18" r="6" fill="none" stroke="#ef4444" strokeWidth="1.6" className="dm-anim-ring" />
      </svg>
    );
  }
  if (variant === 'cartoon') {
    return (
      <svg viewBox="0 0 100 66" className="dm-atmo-svg" aria-hidden="true">
        <g className="dm-anim-sun">
          <circle cx="80" cy="14" r="11" fill="#fef08a" opacity=".26" />
        </g>
        <g className="dm-anim-cloud-slow">
          <ellipse cx="14" cy="15" rx="11" ry="4" fill="#fff" opacity=".35" />
        </g>
        <path d="M52 50 L56 50 M68 54 L73 54" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity=".6" className="dm-anim-glint" />
      </svg>
    );
  }
  if (variant === 'pixel') {
    return (
      <svg viewBox="0 0 100 66" shapeRendering="crispEdges" className="dm-atmo-svg" aria-hidden="true">
        <rect x="12" y="48" width="5" height="3" fill="#e0f2fe" className="dm-anim-px-a" />
        <rect x="78" y="46" width="5" height="3" fill="#e0f2fe" className="dm-anim-px-b" />
        <rect x="64" y="14" width="3" height="3" fill="#fef08a" className="dm-anim-px-a" />
        <rect x="26" y="18" width="3" height="3" fill="#ffffff" className="dm-anim-px-b" />
      </svg>
    );
  }
  return null;
}

/** 2.5D illustrated explorer charm peeking above the top border on hover/active. */
export function TilePopCharm({ variant }: { variant: SelectableVariant }) {
  if (variant === 'satellite') {
    return (
      <svg width="24" height="20" viewBox="0 0 24 20" aria-hidden="true" className="dm-pop-charm">
        <g transform="rotate(-16 12 10)">
          <rect x="8.5" y="6" width="7" height="7" rx="1.4" fill="#fbbf24" stroke="#422006" strokeWidth="1.2" />
          <rect x="1.5" y="7" width="6.5" height="5" rx="0.8" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.1" />
          <rect x="16" y="7" width="6.5" height="5" rx="0.8" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.1" />
          <circle cx="12" cy="9.5" r="1.4" fill="#fffbeb" />
        </g>
      </svg>
    );
  }
  if (variant === 'streets') {
    return (
      <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true" className="dm-pop-charm">
        <path d="M9 1.5 C4.8 1.5 2 4.5 2 8.2 C2 13.2 9 20.5 9 20.5 C9 20.5 16 13.2 16 8.2 C16 4.5 13.2 1.5 9 1.5 Z" fill="#dc2626" stroke="#fff7ed" strokeWidth="1.8" />
        <circle cx="9" cy="8.2" r="2.7" fill="#fff7ed" />
      </svg>
    );
  }
  if (variant === 'cartoon') {
    return (
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className="dm-pop-charm">
        <circle cx="11" cy="11" r="6" fill="#fde047" stroke="#b45309" strokeWidth="1.3" />
        <path d="M11 1.5v2.2M11 18.3v2.2M1.5 11h2.2M18.3 11h2.2M4.2 4.2l1.6 1.6M16.2 16.2l1.6 1.6M17.8 4.2l-1.6 1.6M5.8 16.2l-1.6 1.6" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" shapeRendering="crispEdges" aria-hidden="true" className="dm-pop-charm">
      <rect x="4" y="2" width="2" height="16" fill="#fef3c7" />
      <rect x="3" y="1" width="4" height="2" fill="#f59e0b" />
      <rect x="6" y="3" width="11" height="7" fill="#ef4444" />
      <rect x="8" y="5" width="4" height="3" fill="#fde047" />
    </svg>
  );
}
