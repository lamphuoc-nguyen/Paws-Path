import { useId } from 'react';
import type { MasteryTrackCode } from '../../services/masteryApi';

/**
 * Beveled mahogany & riveted brass Trophy Cabinet frame for MasteryPanel.
 * Uses pure CSS geometry so border radii, stitching, and corner rivets stay
 * distortion-free at any modal height and switch seamlessly to Winter Aurora.
 */
export function TrophyCabinetFrame() {
  return (
    <div className="ms-frame-bg" aria-hidden="true">
      <div className="ms-frame-mat" />
      <span className="ms-rivet ms-rivet-tl" />
      <span className="ms-rivet ms-rivet-tr" />
      <span className="ms-rivet ms-rivet-bl" />
      <span className="ms-rivet ms-rivet-br" />
    </div>
  );
}

/** Custom circular sculpted SVG crest for each of the 4 Mastery disciplines. */
export function TrackDisciplineCrest({ code }: { code: MasteryTrackCode }) {
  const uid = useId().replace(/:/g, '');
  const bgId = `ms-cr-${code}-${uid}`;

  const palette: Record<MasteryTrackCode, { hi: string; lo: string; rim: string }> = {
    EXPLORER: { hi: '#14b8a6', lo: '#0f766e', rim: '#5eead4' },
    PROVINCES: { hi: '#f43f5e', lo: '#be123c', rim: '#fda4af' },
    RESEARCHER: { hi: '#3b82f6', lo: '#1d4ed8', rim: '#93c5fd' },
    DEDICATED: { hi: '#f59e0b', lo: '#b45309', rim: '#fde68a' },
  };
  const p = palette[code];

  return (
    <svg width="44" height="44" viewBox="0 0 46 46" fill="none" className="shrink-0 drop-shadow-sm" aria-hidden="true">
      <defs>
        <radialGradient id={bgId} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={p.hi} />
          <stop offset="100%" stopColor={p.lo} />
        </radialGradient>
      </defs>
      <circle cx="23" cy="23" r="21" fill={`url(#${bgId})`} stroke="var(--ms-brass-mid)" strokeWidth="2.4" />
      <circle cx="23" cy="23" r="17.5" fill="none" stroke={p.rim} strokeWidth="1" opacity="0.65" />

      {code === 'EXPLORER' && (
        <g>
          <circle cx="23" cy="23" r="10.5" fill="#ccfbf1" fillOpacity="0.22" stroke="#ffffff" strokeWidth="1.8" />
          <ellipse cx="23" cy="23" rx="5.2" ry="10.5" stroke="#ffffff" strokeWidth="1.5" />
          <line x1="12.5" y1="23" x2="33.5" y2="23" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M15 17.5 Q23 19.5 31 17.5 M15 28.5 Q23 26.5 31 28.5" stroke="#ffffff" strokeWidth="1.3" opacity="0.85" />
        </g>
      )}
      {code === 'PROVINCES' && (
        <g>
          <path
            d="M23 11.5 C17.8 11.5 13.8 15.5 13.8 20.6 C13.8 26.8 23 35.5 23 35.5 C23 35.5 32.2 26.8 32.2 20.6 C32.2 15.5 28.2 11.5 23 11.5 Z"
            fill="#fff1f2"
            stroke="#881337"
            strokeWidth="1.4"
          />
          <circle cx="23" cy="20.4" r="4.1" fill="#e11d48" />
        </g>
      )}
      {code === 'RESEARCHER' && (
        <g>
          <circle cx="20.5" cy="20.5" r="7.5" fill="#e0f2fe" fillOpacity="0.32" stroke="#ffffff" strokeWidth="2.4" />
          <line x1="26" y1="26" x2="33" y2="33" stroke="#fef08a" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M17.5 17.5 A4.5 4.5 0 0 1 22 16" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
      {code === 'DEDICATED' && (
        <g>
          <path
            d="M23.5 11 C25.5 15.5 31 18.2 31 24.5 C31 29.8 27.4 33.8 23 33.8 C18.6 33.8 15 29.8 15 24.8 C15 20.8 17.4 17.8 19.2 15.6 C19.2 18.2 20.4 19.6 21.2 19.6 C21.2 16 22.2 13.2 23.5 11 Z"
            fill="#fef08a"
            stroke="#78350f"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M23 21.5 C25 23.8 26.5 25.8 26.5 28 C26.5 30.2 24.9 31.8 23 31.8 C21.1 31.8 19.5 30.2 19.5 28 C19.5 25.8 21 23.8 23 21.5 Z"
            fill="#f97316"
          />
        </g>
      )}
    </svg>
  );
}

/**
 * Handcrafted SVG Bronze, Silver, and Gold Ribbon Medallions with embossed stars & laurels.
 * Locked medals render as clean engraved trophy sockets waiting to be filled.
 */
export function TrophyMedalArt({
  tier,
  earned,
  claimable = false,
  size = 54,
}: {
  tier: number;
  earned: boolean;
  claimable?: boolean;
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const coinId = `ms-coin-${tier}-${uid}`;
  const rimId = `ms-rim-${tier}-${uid}`;

  const tierStyle =
    tier === 1
      ? { hi: '#fed7aa', mid: '#d97706', lo: '#7c2d12', rimHi: '#ffedd5', rimLo: '#7c2d12', ribA: '#dc2626', ribB: '#991b1b', star: '#fff7ed' }
      : tier === 2
        ? { hi: '#ffffff', mid: '#cbd5e1', lo: '#475569', rimHi: '#f8fafc', rimLo: '#334155', ribA: '#2563eb', ribB: '#1e3a8a', star: '#ffffff' }
        : { hi: '#fef9c3', mid: '#facc15', lo: '#a16207', rimHi: '#fffbeb', rimLo: '#78350f', ribA: '#7c3aed', ribB: '#4c1d95', star: '#fffbeb' };

  if (!earned) {
    return (
      <svg width={size} height={size} viewBox="0 0 60 64" fill="none" className="shrink-0 opacity-60" aria-hidden="true">
        {/* Engraved recessed ribbon & medallion outline */}
        <path d="M20 40 L15 60 L26 54 L30 61 L30 42 Z" fill="var(--ms-socket-bg)" stroke="var(--ms-rule)" strokeWidth="1.2" strokeDasharray="2.5 2.5" />
        <path d="M40 40 L45 60 L34 54 L30 61 L30 42 Z" fill="var(--ms-socket-bg)" stroke="var(--ms-rule)" strokeWidth="1.2" strokeDasharray="2.5 2.5" />
        <circle cx="30" cy="26" r="20" fill="var(--ms-socket-bg)" stroke="var(--ms-rule)" strokeWidth="1.8" strokeDasharray="4 3" />
        <circle cx="30" cy="26" r="14.5" fill="none" stroke="var(--ms-rule)" strokeWidth="1" opacity="0.5" />
        <path
          d="M30 15.5 L32.9 22 L39.8 22.8 L34.6 27.4 L36 34.2 L30 30.8 L24 34.2 L25.4 27.4 L20.2 22.8 L27.1 22 Z"
          fill="var(--ms-rule)"
          opacity="0.28"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 64"
      fill="none"
      className={`shrink-0 ${claimable ? 'ms-medal-ready' : 'ms-medal-earned'}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={coinId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor={tierStyle.hi} />
          <stop offset="56%" stopColor={tierStyle.mid} />
          <stop offset="100%" stopColor={tierStyle.lo} />
        </radialGradient>
        <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={tierStyle.rimHi} />
          <stop offset="100%" stopColor={tierStyle.rimLo} />
        </linearGradient>
      </defs>

      {/* Twin silk award ribbons */}
      <path d="M19 39 L13 61 L24.5 54.5 L29.5 61.5 L30 41 Z" fill={tierStyle.ribA} stroke={tierStyle.ribB} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M41 39 L47 61 L35.5 54.5 L30.5 61.5 L30 41 Z" fill={tierStyle.ribB} stroke={tierStyle.ribB} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M21 42 L17.5 56" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />

      {/* Outer beveled coin & inner engraved laurel ring */}
      <circle cx="30" cy="26" r="20.5" fill={`url(#${rimId})`} stroke="#2b1704" strokeWidth="1.4" />
      <circle cx="30" cy="26" r="16.5" fill={`url(#${coinId})`} stroke={tierStyle.rimHi} strokeWidth="1.2" />
      <circle cx="30" cy="26" r="13.8" fill="none" stroke={tierStyle.rimHi} strokeWidth="0.9" strokeDasharray="2.5 2.5" opacity="0.7" />

      {/* Embossed 5-point star centerpiece */}
      <path
        d="M30 14.8 L33.1 21.8 L40.6 22.6 L35 27.6 L36.5 35 L30 31.3 L23.5 35 L25 27.6 L19.4 22.6 L26.9 21.8 Z"
        fill={tierStyle.star}
        stroke={tierStyle.lo}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Specular shine crescent */}
      <path d="M18 17 A15 15 0 0 1 32 11.5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />

      {/* Gold tier extra crown glint */}
      {tier === 3 && (
        <path d="M48 8 L49.5 12 L53.5 13.5 L49.5 15 L48 19 L46.5 15 L42.5 13.5 L46.5 12 Z" fill="#fef08a" />
      )}
    </svg>
  );
}
