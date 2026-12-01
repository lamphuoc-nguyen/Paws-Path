/**
 * Handcrafted SVG craftsmanship for the Explorer's Illuminated Chronicle (`AdvancementBook.tsx`):
 *   - Mahogany & Riveted Brass Open-Folio Storybook Frame (`ChronicleFolioFrame`)
 *   - Spinning Golden Chronicle Star Trophy (`ChronicleTrophySvg`) & Crimson Brass Close Stud (`ChronicleCloseStud`)
 *   - 4 Bespoke Brass Category Tab Emblems (`ChronicleTabSvg`: Explorer, Naturalist, Geologist, Dedication)
 *   - Custom Engraved Mystery Keyhole Seal (`MysteryLockSvg`) for hidden advancements
 *   - Slamming Emerald & Gold Wax Completion Seal (`ClaimedWaxSealSvg`) & Mini Check Seal (`MiniWaxCheckSvg`)
 */
import { useId } from 'react';
import type { AdvancementTab } from '../../../services/booksApi';

function useSvgId(): string {
  return 'ac' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

/** Bevelled mahogany & riveted brass open-book folio backdrop. */
export function ChronicleFolioFrame() {
  const id = useSvgId();
  return (
    <svg
      className="ac-frame-bg"
      viewBox="0 0 920 620"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`${id}inner`}>
          <rect x="10" y="10" width="900" height="600" rx="16" />
        </clipPath>
        <filter id={`${id}wood`}>
          <feTurbulence type="fractalNoise" baseFrequency=".012 .28" numOctaves="3" seed="67" />
          <feColorMatrix values="0 0 0 0 .22 0 0 0 0 .09 0 0 0 0 .02 0 0 0 1.2 -.35" />
        </filter>
        <filter id={`${id}grain`}>
          <feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 .44 0 0 0 0 .28 0 0 0 0 .09 0 0 0 1 0" />
        </filter>
        <linearGradient id={`${id}woodGrad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--ac-wood-hi)' }} />
          <stop offset="52%" style={{ stopColor: 'var(--ac-wood-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--ac-wood-lo)' }} />
        </linearGradient>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff7c2" />
          <stop offset="50%" stopColor="#e2a838" />
          <stop offset="100%" stopColor="#834e0f" />
        </linearGradient>
        <radialGradient id={`${id}vig`} cx=".5" cy=".5" r=".74">
          <stop offset=".54" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#4c2606" stopOpacity=".24" />
        </radialGradient>
      </defs>

      <rect x="1.5" y="1.5" width="917" height="617" rx="22" fill={`url(#${id}woodGrad)`} stroke="#331404" strokeWidth="2.8" />
      <rect x="2" y="2" width="916" height="616" rx="21" filter={`url(#${id}wood)`} opacity=".55" />

      <g clipPath={`url(#${id}inner)`}>
        <rect x="10" y="10" width="900" height="600" style={{ fill: 'var(--ac-mat)' }} />
        <g style={{ stroke: 'var(--ac-rule)' }} strokeWidth=".85" fill="none" opacity=".24">
          <circle cx="830" cy="545" r="130" strokeDasharray="3 4" />
          <circle cx="830" cy="545" r="78" />
          <circle cx="96" cy="94" r="95" strokeDasharray="4 5" />
        </g>
        <rect x="10" y="10" width="900" height="600" filter={`url(#${id}grain)`} opacity=".15" />
        <rect x="10" y="10" width="900" height="600" fill={`url(#${id}vig)`} />
        <rect className="ac-mat-shine" x="-140" y="0" width="58" height="640" fill="#fff7d6" opacity=".11" />
      </g>

      <rect x="10" y="10" width="900" height="600" rx="16" fill="none" stroke="#4a220b" strokeWidth="2" opacity=".78" />
      <rect x="12" y="12" width="896" height="596" rx="15" fill="none" stroke="#d9a036" strokeWidth="1" opacity=".46" />

      {/* 4 Bolted Brass Corner Clasps */}
      <g fill={`url(#${id}brass)`} stroke="#4e2c06" strokeWidth="1.2">
        <path d="M4 28 Q4 4 28 4 L48 4 L48 12 L28 12 Q12 12 12 28 L12 48 L4 48 Z" />
        <path d="M916 28 Q916 4 892 4 L872 4 L872 12 L892 12 Q908 12 908 28 L908 48 L916 48 Z" />
        <path d="M4 592 Q4 616 28 616 L48 616 L48 608 L28 608 Q12 608 12 592 L12 572 L4 572 Z" />
        <path d="M916 592 Q916 616 892 616 L872 616 L872 608 L892 608 Q908 608 908 592 L908 572 L916 572 Z" />
      </g>
      <g fill="#fff8d6" stroke="#633c09" strokeWidth="1">
        <circle cx="14" cy="14" r="3.2" />
        <circle cx="906" cy="14" r="3.2" />
        <circle cx="14" cy="606" r="3.2" />
        <circle cx="906" cy="606" r="3.2" />
      </g>
    </svg>
  );
}

/** Spinning Golden Chronicle Star Crest for the header nameplate. */
export function ChronicleTrophySvg({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="none" stroke="#92400e" strokeWidth="1.3" strokeDasharray="3 3" className="ac-orbit-cw" />
      <circle cx="16" cy="16" r="11.5" fill="#fffbeb" stroke="#78350f" strokeWidth="1.6" />
      <polygon
        points="16,6 18.9,12.3 25.8,13.1 20.6,17.8 22,24.6 16,21.2 10,24.6 11.4,17.8 6.2,13.1 13.1,12.3"
        fill="#f59e0b"
        stroke="#78350f"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="14.5" cy="13.5" r="1.4" fill="#fffbeb" />
    </svg>
  );
}

/** Crimson enamel & riveted brass close stud. */
export function ChronicleCloseStud({ size = 38 }: { size?: number }) {
  const id = useSvgId();
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="50%" stopColor="#d99b2e" />
          <stop offset="100%" stopColor="#7a480b" />
        </linearGradient>
        <radialGradient id={`${id}ruby`} cx=".35" cy=".3" r=".72">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="55%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="18.5" fill={`url(#${id}rim)`} stroke="#422006" strokeWidth="1.6" />
      <circle cx="20" cy="20" r="14.2" fill={`url(#${id}ruby)`} stroke="#5c1111" strokeWidth="1.2" />
      <path d="M14.5 14.5 L25.5 25.5 M25.5 14.5 L14.5 25.5" stroke="#fff7ed" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

/** 4 Bespoke Handcrafted Category Bookmark Tab Emblems. */
export function ChronicleTabSvg({ tab, size = 20 }: { tab: AdvancementTab; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
      {tab === 'EXPLORER' && (
        <g>
          <circle cx="12" cy="12" r="9.5" fill="#fef3c7" stroke="#92400e" strokeWidth="1.7" />
          <polygon points="12,5 14.5,12 12,19 9.5,12" fill="#dc2626" />
          <polygon points="12,12 14.5,12 12,19 9.5,12" fill="#1e293b" />
          <circle cx="12" cy="12" r="1.8" fill="#fde047" />
        </g>
      )}
      {tab === 'NATURALIST' && (
        <g>
          <path d="M5 19 C5 10 11 5 19 5 C19 13 15 19 5 19 Z" fill="#16a34a" stroke="#064e3b" strokeWidth="1.6" />
          <path d="M5 19 Q11 13 17 7" fill="none" stroke="#bbf7d0" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}
      {tab === 'GEOLOGIST' && (
        <g>
          <polygon points="12,3.5 18.5,10 16,20.5 8,20.5 5.5,10" fill="#a855f7" stroke="#4c1d95" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="12,3.5 18.5,10 12,13.5 5.5,10" fill="#f3e8ff" opacity="0.72" />
        </g>
      )}
      {tab === 'DEDICATION' && (
        <g>
          <path
            d="M12 2.5 C15 7 18.5 9.8 18.5 14.2 C18.5 18 15.6 21 12 21 C8.4 21 5.5 18 5.5 14.2 C5.5 11.4 7.2 8.8 9 7.2 C8.8 9 9.6 10 10.6 10.4 C10 7.6 10.8 4.8 12 2.5 Z"
            fill="#f97316"
            stroke="#7c2d12"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M12 10.5 C13.6 12.4 14.8 13.8 14.8 15.8 C14.8 17.6 13.6 18.8 12 18.8 C10.4 18.8 9.2 17.6 9.2 15.8 C9.2 14.2 10.3 12.8 12 10.5 Z" fill="#fde047" />
        </g>
      )}
    </svg>
  );
}

/** Engraved Brass Mystery Keyhole Seal for locked tree nodes. */
export function MysteryLockSvg({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <path d="M9.5 12.5 V9 A4.5 4.5 0 0 1 18.5 9 V12.5" fill="none" stroke="#8a6536" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="6.5" y="12" width="15" height="12" rx="3.5" fill="#d6bc8b" stroke="#785324" strokeWidth="1.7" />
      <circle cx="14" cy="17" r="2" fill="#5c3914" />
      <path d="M13.2 18.2 L12.7 21.6 H15.3 L14.8 18.2 Z" fill="#5c3914" />
    </svg>
  );
}

/** Mini Emerald Wax Check Seal stamped on claimed tree nodes. */
export function MiniWaxCheckSvg({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" className="drop-shadow-sm" aria-hidden="true">
      <circle cx="11" cy="11" r="9.5" fill="#10b981" stroke="#064e3b" strokeWidth="1.7" />
      <path d="M6.8 11.2 L9.8 14.2 L15.5 8.2" fill="none" stroke="#fffbeb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Slamming Emerald & Gold Wax Achievement Seal for claimed details. */
export function ClaimedWaxSealSvg({ size = 48 }: { size?: number }) {
  const id = useSvgId();
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" className="ac-wax-slam shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}wax`} cx=".35" cy=".3" r=".72">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="55%" stopColor="#059669" />
          <stop offset="100%" stopColor="#064e3b" />
        </radialGradient>
      </defs>
      <polygon points="20,40 14,57 24,52 29,58 30,42" fill="#d97706" stroke="#78350f" strokeWidth="1.2" />
      <polygon points="40,40 46,57 36,52 31,58 30,42" fill="#f59e0b" stroke="#78350f" strokeWidth="1.2" />
      <path
        d="M30 6 L35 9 L41 8 L44 13 L50 15 L50 21 L54 26 L51 31 L54 36 L50 41 L50 47 L44 49 L41 54 L35 53 L30 56 L25 53 L19 54 L16 49 L10 47 L10 41 L6 36 L9 31 L6 26 L10 21 L10 15 L16 13 L19 8 L25 9 Z"
        fill={`url(#${id}wax)`}
        stroke="#022c22"
        strokeWidth="1.6"
      />
      <circle cx="30" cy="31" r="15.5" fill="none" stroke="#a7f3d0" strokeWidth="1.2" strokeDasharray="3 2.5" opacity=".78" />
      <path d="M22 31.5 L27.5 37 L39 25" fill="none" stroke="#fef9c3" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
