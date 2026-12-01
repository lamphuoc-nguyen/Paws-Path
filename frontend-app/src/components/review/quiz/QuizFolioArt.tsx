import { useId } from 'react';
import { MAX_LEVEL } from '../../../services/quizApi';

/**
 * Beveled mahogany & riveted brass storybook folio backdrop for MemoryQuiz.
 * Uses CSS variables (`--mq-*`) so it transforms seamlessly between Classic Explorer
 * (warm mahogany, parchment & brass) and Winter Aurora (glacial spruce, snow-vellum & frost-silver).
 */
export function QuizFolioFrame() {
  const uid = useId().replace(/:/g, '');
  const woodId = `mq-wood-${uid}`;
  const brassId = `mq-brass-${uid}`;
  const paperId = `mq-paper-${uid}`;
  const grainId = `mq-grain-${uid}`;

  return (
    <svg
      className="mq-frame-bg"
      viewBox="0 0 600 520"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={woodId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--mq-wood-hi)" />
          <stop offset="52%" stopColor="var(--mq-wood-mid)" />
          <stop offset="100%" stopColor="var(--mq-wood-lo)" />
        </linearGradient>
        <linearGradient id={brassId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--mq-brass-hi)" />
          <stop offset="50%" stopColor="var(--mq-brass-mid)" />
          <stop offset="100%" stopColor="var(--mq-brass-lo)" />
        </linearGradient>
        <linearGradient id={paperId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--mq-mat-hi)" />
          <stop offset="100%" stopColor="var(--mq-mat-lo)" />
        </linearGradient>
        <filter id={grainId} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="14" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 0.09" />
          </feComponentTransfer>
        </filter>
      </defs>

      {/* Outer beveled wood/glacial cabinet */}
      <rect x="2" y="2" width="596" height="516" rx="24" fill={`url(#${woodId})`} stroke={`url(#${brassId})`} strokeWidth="3.5" />
      {/* Inner recessed parchment / snow-vellum mat */}
      <rect x="13" y="13" width="574" height="494" rx="16" fill={`url(#${paperId})`} stroke="var(--mq-mat-trim)" strokeWidth="2" />
      <rect x="13" y="13" width="574" height="494" rx="16" filter={`url(#${grainId})`} opacity="0.6" />
      {/* Delicate inner cartographer dashed hairline */}
      <rect
        x="21"
        y="21"
        width="558"
        height="478"
        rx="11"
        fill="none"
        stroke="var(--mq-rule)"
        strokeWidth="1.2"
        strokeDasharray="4 4"
        opacity="0.45"
      />
      {/* Corner brass rivets */}
      {[
        [10, 10],
        [590, 10],
        [10, 510],
        [590, 510],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="4.8" fill={`url(#${brassId})`} stroke="#2b1704" strokeWidth="1" />
          <circle cx={cx - 1.2} cy={cy - 1.2} r="1.4" fill="#ffffff" opacity="0.7" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Custom sculpted Brass & Amber (or Frost-Crystal in Winter) Paw Mastery Medallions (0..5).
 */
export function PawMasteryRow({
  level,
  label,
  size = 20,
}: {
  level: number;
  label: string;
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const fillGrad = `mq-paw-f-${uid}`;
  const rimGrad = `mq-paw-r-${uid}`;

  return (
    <span role="img" aria-label={label} title={label} className="inline-flex shrink-0 flex-nowrap items-center gap-1 whitespace-nowrap">
      {Array.from({ length: MAX_LEVEL }, (_, i) => {
        const filled = i < level;
        return (
          <svg
            key={i}
            width={size}
            height={size}
            viewBox="0 0 28 28"
            fill="none"
            className={`shrink-0 transition-transform duration-200 ${filled ? 'mq-paw-lit' : 'opacity-40'}`}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`${fillGrad}-${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--mq-paw-hi)" />
                <stop offset="55%" stopColor="var(--mq-paw-mid)" />
                <stop offset="100%" stopColor="var(--mq-paw-lo)" />
              </linearGradient>
              <linearGradient id={`${rimGrad}-${i}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="var(--mq-brass-hi)" />
                <stop offset="100%" stopColor="var(--mq-brass-lo)" />
              </linearGradient>
            </defs>
            {/* Medallion coin socket */}
            <circle
              cx="14"
              cy="14"
              r="12.5"
              fill={filled ? `url(#${fillGrad}-${i})` : 'var(--mq-socket-bg)'}
              stroke={filled ? `url(#${rimGrad}-${i})` : 'var(--mq-rule)'}
              strokeWidth="1.8"
            />
            {/* Sculpted paw pad */}
            <g fill={filled ? '#fffdf5' : 'var(--mq-ink-muted)'} opacity={filled ? 0.96 : 0.45}>
              <ellipse cx="14" cy="17.2" rx="4.4" ry="3.5" />
              <circle cx="8.8" cy="12.2" r="2.1" />
              <circle cx="12.3" cy="9.6" r="2.1" />
              <circle cx="15.8" cy="9.6" r="2.1" />
              <circle cx="19.2" cy="12.2" r="2.1" />
            </g>
          </svg>
        );
      })}
    </span>
  );
}

/** Custom SVG emblem icons for the 3 Discovery Stat Tiles (Landmarks, Wonders, Nature). */
export function DiscoveryStatIcon({ kind }: { kind: 'landmarks' | 'wonders' | 'species' }) {
  if (kind === 'landmarks') {
    return (
      <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <circle cx="14" cy="14" r="13" fill="rgba(16, 185, 129, 0.16)" stroke="#10b981" strokeWidth="1.5" />
        <path d="M14 5.5 C10.4 5.5 7.5 8.4 7.5 12 C7.5 16.5 14 22.5 14 22.5 C14 22.5 20.5 16.5 20.5 12 C20.5 8.4 17.6 5.5 14 5.5 Z" fill="#10b981" stroke="#065f46" strokeWidth="1.4" />
        <circle cx="14" cy="11.8" r="2.6" fill="#ecfdf5" />
      </svg>
    );
  }
  if (kind === 'wonders') {
    return (
      <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <circle cx="14" cy="14" r="13" fill="rgba(99, 102, 241, 0.16)" stroke="#6366f1" strokeWidth="1.5" />
        <path d="M14 5.5 L16.5 11.4 L22.5 12.2 L18 16.4 L19.2 22.2 L14 19.2 L8.8 22.2 L10 16.4 L5.5 12.2 L11.5 11.4 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="14" cy="14" r="13" fill="rgba(245, 158, 11, 0.16)" stroke="#d97706" strokeWidth="1.5" />
      <path d="M8 20 C8 12.5 13 7.5 20.5 7.5 C20.5 15 15.5 20 8 20 Z" fill="#22c55e" stroke="#166534" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8.5 19.5 L16.5 11.5" stroke="#dcfce7" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Calibrated brass-rimmed Mastery Gauge replacing the plain flat grey bar. */
export function BrassMasteryGauge({
  value,
  max,
  label,
}: {
  value: number;
  max: number;
  label: string;
}) {
  const safeMax = Math.max(1, max);
  const pct = Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)));

  return (
    <div className="mq-gauge-wrap">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="font-display text-xs font-black uppercase tracking-wider text-[var(--mq-ink)]">
          {label}
        </span>
        <span className="mq-pct-pill">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={value}
        className="mq-gauge-track"
      >
        {/* Calibrated brass tick notches at 25%, 50%, 75% */}
        <span aria-hidden="true" className="mq-gauge-tick left-1/4" />
        <span aria-hidden="true" className="mq-gauge-tick left-1/2" />
        <span aria-hidden="true" className="mq-gauge-tick left-3/4" />

        <div
          aria-hidden="true"
          className="mq-gauge-fill"
          style={{ width: `${pct > 0 ? Math.max(6, pct) : 0}%` }}
        />
      </div>
    </div>
  );
}
