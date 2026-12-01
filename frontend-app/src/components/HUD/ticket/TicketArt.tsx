/**
 * Drawn art for the boarding-pass player HUD (PlayerHud): paper, ink stamp, plane, stickers,
 * postmark and wax seal. All SVG, owned by the project; colours come from the CSS variables in
 * ticket.css so the rank and night themes restyle them.
 */
import { useId } from 'react';

/** The ticket is drawn at this size; PlayerHud lays its content out on the same grid. */
const TICKET_W = 344;
const TICKET_H = 124;
/** x of the tear-off line between the ticket and its stub. */
const STUB_X = 264;

const OUTLINE = `M12 0 H${STUB_X - 10} A10 10 0 0 0 ${STUB_X + 10} 0 H332 Q344 0 344 12 V112 Q344 124 332 124 H${STUB_X + 10} A10 10 0 0 0 ${STUB_X - 10} 124 H12 Q0 124 0 112 V12 Q0 0 12 0 Z`;

/** SVG ids must be unique per instance; React's ids contain characters url(#…) can't take. */
function useSvgId(): string {
  return 'tk' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

/** Paper with grain, fibres and aged edges, faint globe lines, the striped rank band, a drifting cloud and a shine. */
export function TicketPaper() {
  const id = useSvgId();
  return (
    <svg className="tkt-paper" viewBox={`0 0 ${TICKET_W} ${TICKET_H}`} aria-hidden="true">
      <defs>
        <clipPath id={`${id}c`}><path d={OUTLINE} /></clipPath>
        <filter id={`${id}g`}>
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 .42 0 0 0 0 .27 0 0 0 0 .08 0 0 0 1 0" />
        </filter>
        <filter id={`${id}f`}>
          <feTurbulence type="fractalNoise" baseFrequency=".012 .35" numOctaves="2" />
          <feColorMatrix values="0 0 0 0 .55 0 0 0 0 .38 0 0 0 0 .15 0 0 0 .16 0" />
        </filter>
        <radialGradient id={`${id}a`} cx=".5" cy=".5" r=".75">
          <stop offset=".55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#5a3008" stopOpacity="1" />
        </radialGradient>
        <pattern id={`${id}s`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" style={{ fill: 'var(--tkt-band-a)' }} />
          <rect width="3" height="8" style={{ fill: 'var(--tkt-band-b)' }} />
        </pattern>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect width={TICKET_W} height={TICKET_H} style={{ fill: 'var(--tkt-paper)' }} />
        <g style={{ stroke: 'var(--tkt-rule)' }} strokeWidth=".8" fill="none" opacity=".4">
          <ellipse cx="150" cy="140" rx="120" ry="70" />
          <ellipse cx="150" cy="140" rx="80" ry="45" />
          <path d="M60 124 Q150 40 240 124" strokeDasharray="2 3" />
          <path d="M110 124 Q150 60 190 124" strokeDasharray="2 3" />
        </g>
        <rect width={TICKET_W} height={TICKET_H} filter={`url(#${id}f)`} />
        <rect width={TICKET_W} height={TICKET_H} filter={`url(#${id}g)`} style={{ opacity: 'var(--tkt-grain)' }} />
        <rect width={TICKET_W} height={TICKET_H} fill={`url(#${id}a)`} style={{ opacity: 'var(--tkt-age)' }} />
        {/* Rests off the ticket: with motion off it simply isn't there. */}
        <g className="tkt-cloud" opacity=".45" transform="translate(-80 0)">
          <path d="M10 52 c-8 0 -9 -10 -2 -11 c0 -8 10 -10 14 -4 c3 -7 15 -6 15 2 c7 -1 9 9 2 11 Z" fill="#fff" />
        </g>
        <rect width={TICKET_W} height="22" fill={`url(#${id}s)`} />
        <rect y="22" width={TICKET_W} height="2.5" style={{ fill: 'var(--tkt-band-line)' }} />
        <rect className="tkt-shine" x="-70" y="-10" width="26" height="150" fill="#fff" opacity=".2" />
      </g>
      <line x1={STUB_X} y1="14" x2={STUB_X} y2="112" style={{ stroke: 'var(--tkt-rule)' }} strokeWidth="2" strokeDasharray="1 5" strokeLinecap="round" />
      <path d={OUTLINE} fill="none" style={{ stroke: 'var(--tkt-edge)' }} strokeWidth="1.6" />
    </svg>
  );
}

/** Red rubber "explorer" stamp inked over the passport photo. */
export function InkStamp({ word }: { word: string }) {
  return (
    <svg className="tkt-ink" viewBox="0 0 46 46" aria-hidden="true">
      <circle cx="23" cy="23" r="20" fill="none" stroke="#c0392b" strokeWidth="2.5" strokeDasharray="20 2 9 3" />
      <circle cx="23" cy="23" r="15" fill="none" stroke="#c0392b" strokeWidth="1" />
      <text x="23" y="21" textAnchor="middle" fontSize="6" fontWeight="900" fill="#c0392b" letterSpacing=".3">{word}</text>
      <text x="23" y="30" textAnchor="middle" fontSize="7" fontWeight="900" fill="#c0392b">★ VN ★</text>
    </svg>
  );
}

/** Small plane flying the XP route, nose to the right. */
export function Plane({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M23 12c0-.8-.7-1.5-1.5-1.5H15L10 3H8l2.5 7.5H5L3 8H1.5l1.2 4-1.2 4H3l2-2.5h5.5L8 21h2l5-7.5h6.5c.8 0 1.5-.7 1.5-1.5z" fill="#c0392b" stroke="#7d0f18" strokeWidth=".8" />
    </svg>
  );
}

/** Travel stickers, earned one per country discovered (up to five). */
const STICKER_ART = [
  <g key="globe"><circle cx="15" cy="15" r="12" fill="#3f86c9" /><path d="M8 10c3-2 6 0 7 3s-2 5 0 7-1 4-4 3M17 6c3 1 6 4 6 8-2 0-4-2-5-1s1 4-1 5" fill="#5cb85c" /></g>,
  <g key="lotus"><path d="M15 5c3 5 3 10 0 14-3-4-3-9 0-14z" fill="#f48fb1" /><path d="M15 19c-5 0-9-4-10-8 4 0 8 3 10 8zM15 19c5 0 9-4 10-8-4 0-8 3-10 8z" fill="#ec6f9e" /><path d="M7 21h16" stroke="#3f9a6b" strokeWidth="2.5" strokeLinecap="round" /></g>,
  <g key="pagoda"><path d="M6 13h18l-3-4H9z" fill="#c0392b" /><path d="M8 19h14l-2-4H10z" fill="#c0392b" /><rect x="11" y="13" width="8" height="2" fill="#f6d78a" /><rect x="10" y="19" width="10" height="6" fill="#f6d78a" /><path d="M15 3v4" stroke="#c0392b" strokeWidth="2" /></g>,
  <g key="mountain"><path d="M3 24l9-15 5 8 3-4 7 11z" fill="#3f9a6b" /><path d="M12 9l3 5-2-1-2 2-2-1z" fill="#fff" /></g>,
  <g key="sun"><circle cx="15" cy="15" r="6" fill="#ffc83d" /><g stroke="#ffc83d" strokeWidth="2.4" strokeLinecap="round"><path d="M15 3v3M15 24v3M3 15h3M24 15h3M6.5 6.5l2 2M21.5 21.5l2 2M6.5 23.5l2-2M21.5 8.5l2-2" /></g></g>,
];

/** The stickers earned so far (one per country, up to five); those at index >= `fresh` pop in. */
export function Stickers({ count, fresh }: { count: number; fresh: number }) {
  const shown = STICKER_ART.slice(0, Math.max(0, count));
  if (shown.length === 0) return null;
  return (
    <div className="tkt-stickers" aria-hidden="true">
      {shown.map((art, i) => (
        <svg key={i} className={`tkt-sticker${i >= fresh ? ' tkt-sticker-new' : ''}`} viewBox="0 0 30 30">
          <circle cx="15" cy="15" r="14" fill="#fff" />
          <g transform="translate(1.5 1.5) scale(.9)">{art}</g>
        </svg>
      ))}
    </div>
  );
}

/** Black postmark inked across the first stamps. */
export function Postmark({ city }: { city: string }) {
  return (
    <svg className="tkt-postmark" width="80" height="44" viewBox="0 0 80 44" aria-hidden="true">
      <circle cx="20" cy="22" r="16" fill="none" stroke="#1b1b1b" strokeWidth="1.6" />
      <text x="20" y="20" textAnchor="middle" fontSize="6" fontWeight="900" fill="#1b1b1b">{city}</text>
      <text x="20" y="28" textAnchor="middle" fontSize="5.5" fontWeight="900" fill="#1b1b1b">{new Date().getFullYear()}</text>
      <path d="M38 14 q5 -4 10 0 t10 0 t10 0 t10 0 M38 22 q5 -4 10 0 t10 0 t10 0 t10 0 M38 30 q5 -4 10 0 t10 0 t10 0 t10 0" fill="none" stroke="#1b1b1b" strokeWidth="1.4" />
    </svg>
  );
}

/** Wax seal with ribbon tails, pressed with the passport stamp count. */
export function WaxSeal({ count, total }: { count: number; total: number }) {
  const id = useSvgId();
  const blob = 'M35 3 C45 2 50 8 57 9 C66 12 67 20 66 27 C70 35 67 43 62 48 C59 56 50 58 43 60 C36 64 28 62 22 58 C13 56 7 50 6 42 C2 35 3 26 8 20 C10 11 18 7 26 5 C29 3 32 3 35 3 Z';
  return (
    <svg viewBox="0 0 70 74" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}w`} cx=".38" cy=".32" r=".75">
          <stop offset="0" stopColor="#ef6a5d" />
          <stop offset=".55" stopColor="#c0242f" />
          <stop offset="1" stopColor="#7d0f18" />
        </radialGradient>
      </defs>
      <g className="tkt-ribbons">
        <path d="M22 50 L16 72 L26 66 L31 74 L34 52 Z" fill="#1d3a7a" />
        <path d="M44 50 L54 72 L44 67 L38 74 L36 52 Z" fill="#24468f" />
      </g>
      <path d={blob} fill={`url(#${id}w)`} />
      <circle cx="36" cy="32" r="21" fill="none" stroke="#7d0f18" strokeWidth="2.5" />
      <circle cx="36" cy="32" r="21" fill="none" stroke="#f08a80" strokeWidth="1" transform="translate(-.8 -.8)" opacity=".6" />
      <text x="36" y="31" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffe1d6" stroke="#7d0f18" strokeWidth="1.2" style={{ paintOrder: 'stroke' }}>{count}</text>
      <text x="36" y="42" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#ffd0c6">/{total}</text>
      <g fill="#ffd0c6" opacity=".9"><circle cx="31" cy="18" r="1.8" /><circle cx="36" cy="16.5" r="1.8" /><circle cx="41" cy="18" r="1.8" /></g>
      <ellipse className="tkt-gloss" cx="26" cy="18" rx="9" ry="5" fill="#fff" opacity="0" transform="rotate(-30 26 18)" />
    </svg>
  );
}
