/**
 * Handcrafted SVG hardware & paper-grain artwork for MapOverlays (Navigator's Parchment
 * & Brass Compass Tag). Matches PlayerHud's Boarding Pass, StyleSwitcher's Mahogany Case,
 * and NPCDialogueBox's Cultural Postcard.
 */
import { useId } from 'react';

/**
 * Vintage notched destination boarding tag backdrop with aged parchment grain,
 * inner brass rule, and corner brass rivets. Switches cleanly to midnight-velvet in night mode.
 */
export function ParchmentTagBackdrop() {
  const uid = useId().replace(/:/g, '');
  const paperId = `nav-paper-${uid}`;
  const ageId = `nav-age-${uid}`;
  const brassId = `nav-brass-${uid}`;
  const clipId = `nav-clip-${uid}`;

  // Notched ticket silhouette in a responsive 340×54 viewBox (preserveAspectRatio="none")
  const ticketPath =
    'M 12 2 H 328 Q 338 2 338 12 V 19 A 7 7 0 0 0 338 35 V 42 Q 338 52 328 52 H 12 Q 2 52 2 42 V 35 A 7 7 0 0 0 2 19 V 12 Q 2 2 12 2 Z';

  return (
    <svg
      className="nav-tag-bg"
      viewBox="0 0 340 54"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <filter id={paperId} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="7" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 0.12" />
          </feComponentTransfer>
        </filter>
        <radialGradient id={ageId} cx="50%" cy="40%" r="65%">
          <stop offset="45%" stopColor="#a06c28" stopOpacity="0" />
          <stop offset="100%" stopColor="#5e3a10" stopOpacity="var(--nav-age)" />
        </radialGradient>
        <linearGradient id={brassId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8e094" />
          <stop offset="48%" stopColor="#c99335" />
          <stop offset="100%" stopColor="#7a4e13" />
        </linearGradient>
        <clipPath id={clipId}>
          <path d={ticketPath} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect width="340" height="54" fill="var(--nav-paper)" />
        <rect width="340" height="54" fill={`url(#${ageId})`} />
        <rect width="340" height="54" filter={`url(#${paperId})`} opacity="var(--nav-grain)" />
        {/* Warm top specular highlight */}
        <rect x="0" y="0" width="340" height="8" fill="#ffffff" opacity="var(--nav-sheen)" />
        {/* Animated paper gleam sweep */}
        <rect className="nav-tag-shine" x="-70" y="0" width="46" height="54" fill="#ffffff" opacity="0.16" />
      </g>

      {/* Outer beveled brass frame */}
      <path d={ticketPath} fill="none" stroke={`url(#${brassId})`} strokeWidth="2.4" />
      {/* Delicate inner ledger hairline */}
      <rect
        x="8"
        y="6.5"
        width="324"
        height="41"
        rx="7"
        fill="none"
        stroke="var(--nav-rule)"
        strokeWidth="1"
        strokeDasharray="3 3"
        opacity="0.65"
      />
    </svg>
  );
}

/**
 * Miniature engraved brass compass rose with oscillating crimson-and-gold needle
 * for the bottom mahogany idle navigator bar.
 */
export function CompassRoseIcon({ size = 24 }: { size?: number }) {
  const uid = useId().replace(/:/g, '');
  const rimId = `nav-comp-rim-${uid}`;
  const dialId = `nav-comp-dial-${uid}`;

  return (
    <svg width={size} height={size} viewBox="0 0 28 28" className="shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#d99a2b" />
          <stop offset="100%" stopColor="#78460e" />
        </linearGradient>
        <radialGradient id={dialId} cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fffdf2" />
          <stop offset="100%" stopColor="#e5cf9c" />
        </radialGradient>
      </defs>

      {/* Beveled brass bezel */}
      <circle cx="14" cy="14" r="12.5" fill={`url(#${rimId})`} stroke="#452205" strokeWidth="1" />
      {/* Ivory compass dial */}
      <circle cx="14" cy="14" r="9.6" fill={`url(#${dialId})`} stroke="#8a5a18" strokeWidth="0.8" />
      {/* Cardinal tick marks */}
      <g stroke="#784915" strokeWidth="1.2" strokeLinecap="round">
        <line x1="14" y1="5.4" x2="14" y2="7.4" />
        <line x1="14" y1="20.6" x2="14" y2="22.6" />
        <line x1="5.4" y1="14" x2="7.4" y2="14" />
        <line x1="20.6" y1="14" x2="22.6" y2="14" />
      </g>
      {/* Gently seeking compass needle */}
      <g className="nav-compass-needle">
        <polygon points="14,6.4 16.4,14 14,13 11.6,14" fill="#dc2626" stroke="#7f1d1d" strokeWidth="0.6" />
        <polygon points="14,21.6 16.4,14 14,15 11.6,14" fill="#1e3a5f" stroke="#0f172a" strokeWidth="0.6" />
        <circle cx="14" cy="14" r="1.9" fill="#fde047" stroke="#78350f" strokeWidth="0.7" />
      </g>
    </svg>
  );
}

/**
 * Faceted emerald-enamel (interactive) or sapphire-spyglass (preview-only) brass beacon
 * for the country hover destination tag.
 */
export function BeaconMedallion({ interactive }: { interactive: boolean }) {
  const uid = useId().replace(/:/g, '');
  const gemId = `nav-gem-${interactive ? 'em' : 'sp'}-${uid}`;

  return (
    <span className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
      {interactive && <span className="nav-beacon-ring" />}
      <svg width="20" height="20" viewBox="0 0 22 22">
        <defs>
          <radialGradient id={gemId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={interactive ? '#6ee7b7' : '#7dd3fc'} />
            <stop offset="55%" stopColor={interactive ? '#10b981' : '#0284c7'} />
            <stop offset="100%" stopColor={interactive ? '#065f46' : '#0c4a6e'} />
          </radialGradient>
        </defs>
        <circle cx="11" cy="11" r="9.5" fill="#d49b35" stroke="#5c3409" strokeWidth="1" />
        <circle cx="11" cy="11" r="7.2" fill={`url(#${gemId})`} stroke="#fef08a" strokeWidth="0.9" />
        {/* Specular jewel glint */}
        <ellipse cx="8.6" cy="8.4" rx="2.4" ry="1.5" fill="#ffffff" opacity="0.78" transform="rotate(-32 8.6 8.4)" />
      </svg>
    </span>
  );
}

/** Miniature brass dive-arrow icon inside the emerald "Click to zoom" stamp badge. */
export function DiveChevronIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 16 16"
      className="nav-dive-icon shrink-0"
      aria-hidden="true"
    >
      <path
        d="M8 2.5 V11.5 M4.2 8.2 L8 12.2 L11.8 8.2"
        fill="none"
        stroke="#fef3c7"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Animated brass explorer plane gliding along a dotted golden route for "Flying to…". */
export function AirshipFlightBadge() {
  return (
    <svg width="42" height="22" viewBox="0 0 46 24" className="shrink-0 overflow-visible" aria-hidden="true">
      {/* Curved dotted route trail */}
      <path
        d="M 2 18 Q 20 5 40 12"
        fill="none"
        stroke="#78350f"
        strokeWidth="1.8"
        strokeDasharray="3 3"
        strokeLinecap="round"
        opacity="0.65"
      />
      {/* Destination golden compass star */}
      <polygon
        points="41,7 42.3,10.2 45.5,11.5 42.3,12.8 41,16 39.7,12.8 36.5,11.5 39.7,10.2"
        fill="#fffbeb"
        stroke="#92400e"
        strokeWidth="0.9"
      />
      {/* Gliding miniature explorer plane */}
      <g className="nav-flight-plane">
        <path
          d="M 10 13 L 24 8.5 L 18 14.2 L 22 18 L 15.8 15.6 L 13 17.5 L 13.4 14.3 Z"
          fill="#fffdf5"
          stroke="#78350f"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
