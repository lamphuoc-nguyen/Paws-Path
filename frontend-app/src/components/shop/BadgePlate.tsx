import { useTranslation } from 'react-i18next';

import type { BadgeCode } from '../../services/shopApi';
import { useGamePrefs } from '../../utils/gamePrefs';
import './bazaar/badgePlate.css';

type CrestTheme = {
  /** Gradient fill of the enamel ribbon body. */
  bg: string;
  /** Outer brass/jewel border colour. */
  border: string;
  /** Subtle lower bevel shadow. */
  shadow: string;
  /** Medallion background circle. */
  medallionBg: string;
  /** High-contrast text colour (WCAG AA >= 4.5:1). */
  text: string;
  /** Accent sparkle colour. */
  spark: string;
  /** Emblem key rendered inside the left sculpted SVG medallion. */
  emblem:
    | 'airship'
    | 'compass'
    | 'jungle'
    | 'paw'
    | 'aurora'
    | 'rainbow'
    | 'thunder'
    | 'wings'
    | 'magnifier'
    | 'earth'
    | 'volcano'
    | 'mineral'
    | 'strata'
    | 'sediment'
    | 'erosion'
    | 'map'
    | 'collector'
    | 'tectonics'
    | 'mountains'
    | 'coast'
    | 'crystal'
    | 'terrain'
    | 'fossil'
    | 'planet';
};

const DEFAULT_THEME: CrestTheme = {
  bg: 'linear-gradient(135deg, #1d4ed8 0%, #0284c7 55%, #0f766e 100%)',
  border: '#f59e0b',
  shadow: '0 2.5px 0 #0c2c52, 0 4px 10px rgba(0,0,0,0.22)',
  medallionBg: '#fffbeb',
  text: '#ffffff',
  spark: '#fde047',
  emblem: 'compass',
};

/** 24 Bespoke Storybook Explorer & Earth-Science Crest Palettes (8 Shop + 16 Geology). */
const CREST_THEMES: Record<string, CrestTheme> = {
  // ── 8 Shop Explorer Titles ─────────────────────────────────────────────────
  BADGE_FUN_CANDY: {
    bg: 'linear-gradient(135deg, #9d174d 0%, #db2777 52%, #f43f5e 100%)',
    border: '#fde047',
    shadow: '0 2.5px 0 #500724, 0 4px 10px rgba(157,23,77,0.28)',
    medallionBg: '#fff1f2',
    text: '#ffffff',
    spark: '#fef08a',
    emblem: 'airship',
  },
  BADGE_FUN_CHEF: {
    bg: 'linear-gradient(135deg, #78350f 0%, #b45309 50%, #d97706 100%)',
    border: '#fef08a',
    shadow: '0 2.5px 0 #451a03, 0 4px 10px rgba(120,53,15,0.32)',
    medallionBg: '#fffbeb',
    text: '#fffbeb',
    spark: '#fef9c3',
    emblem: 'compass',
  },
  BADGE_FUN_BAKER: {
    bg: 'linear-gradient(135deg, #065f46 0%, #059669 52%, #10b981 100%)',
    border: '#fcd34d',
    shadow: '0 2.5px 0 #022c22, 0 4px 10px rgba(6,95,70,0.28)',
    medallionBg: '#ecfdf5',
    text: '#ffffff',
    spark: '#fef08a',
    emblem: 'jungle',
  },
  BADGE_FUN_SWEET_CAT: {
    bg: 'linear-gradient(135deg, #9a3412 0%, #ea580c 52%, #f59e0b 100%)',
    border: '#fef3c7',
    shadow: '0 2.5px 0 #431407, 0 4px 10px rgba(154,52,18,0.28)',
    medallionBg: '#fff7ed',
    text: '#ffffff',
    spark: '#fef08a',
    emblem: 'paw',
  },
  BADGE_FUN_PRIDE_STAR: {
    bg: 'linear-gradient(135deg, #312e81 0%, #6d28d9 52%, #0d9488 100%)',
    border: '#67e8f9',
    shadow: '0 2.5px 0 #1e1b4b, 0 4px 12px rgba(49,46,129,0.32)',
    medallionBg: '#f5f3ff',
    text: '#ffffff',
    spark: '#67e8f9',
    emblem: 'aurora',
  },
  BADGE_FUN_PRIDE_MONTH: {
    bg: 'linear-gradient(135deg, #0f766e 0%, #2563eb 48%, #7c3aed 100%)',
    border: '#fde047',
    shadow: '0 2.5px 0 #1e1b4b, 0 4px 12px rgba(37,99,235,0.28)',
    medallionBg: '#fffbeb',
    text: '#ffffff',
    spark: '#fde047',
    emblem: 'rainbow',
  },
  BADGE_FUN_THUNDER: {
    bg: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 54%, #0284c7 100%)',
    border: '#facc15',
    shadow: '0 2.5px 0 #020617, 0 4px 12px rgba(29,78,216,0.34)',
    medallionBg: '#eff6ff',
    text: '#ffffff',
    spark: '#fde047',
    emblem: 'thunder',
  },
  BADGE_FUN_RACER: {
    bg: 'linear-gradient(135deg, #7f1d1d 0%, #dc2626 52%, #ea580c 100%)',
    border: '#fde047',
    shadow: '0 2.5px 0 #450a0a, 0 4px 12px rgba(185,28,28,0.32)',
    medallionBg: '#fef2f2',
    text: '#ffffff',
    spark: '#fef08a',
    emblem: 'wings',
  },

  // ── 16 Earned Geology & Earth-Science Titles ───────────────────────────────
  BADGE_GEO_EXPLORER: {
    bg: 'linear-gradient(135deg, #065f46 0%, #0d9488 100%)',
    border: '#fcd34d',
    shadow: '0 2.5px 0 #042f2e',
    medallionBg: '#f0fdfa',
    text: '#ffffff',
    spark: '#fde047',
    emblem: 'magnifier',
  },
  BADGE_GEO_EARTH: {
    bg: 'linear-gradient(135deg, #0c4a6e 0%, #0284c7 55%, #059669 100%)',
    border: '#fde68a',
    shadow: '0 2.5px 0 #082f49',
    medallionBg: '#e0f2fe',
    text: '#ffffff',
    spark: '#fef08a',
    emblem: 'earth',
  },
  BADGE_GEO_VOLCANO: {
    bg: 'linear-gradient(135deg, #7f1d1d 0%, #dc2626 58%, #f97316 100%)',
    border: '#fde047',
    shadow: '0 2.5px 0 #450a0a',
    medallionBg: '#fff7ed',
    text: '#ffffff',
    spark: '#fde047',
    emblem: 'volcano',
  },
  BADGE_GEO_MINERAL_TREASURE: {
    bg: 'linear-gradient(135deg, #581c87 0%, #7c3aed 58%, #a855f7 100%)',
    border: '#fde047',
    shadow: '0 2.5px 0 #3b0764',
    medallionBg: '#faf5ff',
    text: '#ffffff',
    spark: '#f5d0fe',
    emblem: 'mineral',
  },
  BADGE_GEO_TIME: {
    bg: 'linear-gradient(135deg, #7c2d12 0%, #b45309 55%, #d97706 100%)',
    border: '#fef08a',
    shadow: '0 2.5px 0 #431407',
    medallionBg: '#fffbeb',
    text: '#ffffff',
    spark: '#fef08a',
    emblem: 'strata',
  },
  BADGE_GEO_SEDIMENT: {
    bg: 'linear-gradient(135deg, #713f12 0%, #a16207 55%, #ca8a04 100%)',
    border: '#fef3c7',
    shadow: '0 2.5px 0 #422006',
    medallionBg: '#fefce8',
    text: '#ffffff',
    spark: '#fef08a',
    emblem: 'sediment',
  },
  BADGE_GEO_EROSION: {
    bg: 'linear-gradient(135deg, #155e75 0%, #0891b2 55%, #0284c7 100%)',
    border: '#bae6fd',
    shadow: '0 2.5px 0 #083344',
    medallionBg: '#ecfeff',
    text: '#ffffff',
    spark: '#bae6fd',
    emblem: 'erosion',
  },
  BADGE_GEO_MAPS: {
    bg: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 55%, #0284c7 100%)',
    border: '#fcd34d',
    shadow: '0 2.5px 0 #172554',
    medallionBg: '#eff6ff',
    text: '#ffffff',
    spark: '#fde047',
    emblem: 'map',
  },
  BADGE_GEO_MINERAL_COLLECTOR: {
    bg: 'linear-gradient(135deg, #4c1d95 0%, #6d28d9 52%, #0284c7 100%)',
    border: '#facc15',
    shadow: '0 2.5px 0 #2e1065',
    medallionBg: '#f5f3ff',
    text: '#ffffff',
    spark: '#fde047',
    emblem: 'collector',
  },
  BADGE_GEO_TECTONICS: {
    bg: 'linear-gradient(135deg, #9a3412 0%, #c2410c 55%, #b91c1c 100%)',
    border: '#fdba74',
    shadow: '0 2.5px 0 #431407',
    medallionBg: '#fff7ed',
    text: '#ffffff',
    spark: '#fed7aa',
    emblem: 'tectonics',
  },
  BADGE_GEO_MOUNTAINS: {
    bg: 'linear-gradient(135deg, #1e293b 0%, #334155 55%, #0f766e 100%)',
    border: '#e2e8f0',
    shadow: '0 2.5px 0 #0f172a',
    medallionBg: '#f8fafc',
    text: '#ffffff',
    spark: '#e0f2fe',
    emblem: 'mountains',
  },
  BADGE_GEO_COAST: {
    bg: 'linear-gradient(135deg, #075985 0%, #0284c7 52%, #0d9488 100%)',
    border: '#7dd3fc',
    shadow: '0 2.5px 0 #082f49',
    medallionBg: '#f0f9ff',
    text: '#ffffff',
    spark: '#bae6fd',
    emblem: 'coast',
  },
  BADGE_GEO_CRYSTAL: {
    bg: 'linear-gradient(135deg, #701a75 0%, #a21caf 55%, #6366f1 100%)',
    border: '#f0abfc',
    shadow: '0 2.5px 0 #4a044e',
    medallionBg: '#fdf4ff',
    text: '#ffffff',
    spark: '#f5d0fe',
    emblem: 'crystal',
  },
  BADGE_GEO_TERRAIN: {
    bg: 'linear-gradient(135deg, #365314 0%, #4d7c0f 55%, #15803d 100%)',
    border: '#d9f99d',
    shadow: '0 2.5px 0 #1a2e05',
    medallionBg: '#f7fee7',
    text: '#ffffff',
    spark: '#ecfccb',
    emblem: 'terrain',
  },
  BADGE_GEO_FOSSIL: {
    bg: 'linear-gradient(135deg, #57534e 0%, #78350f 58%, #92400e 100%)',
    border: '#fde68a',
    shadow: '0 2.5px 0 #292524',
    medallionBg: '#fefce8',
    text: '#ffffff',
    spark: '#fde68a',
    emblem: 'fossil',
  },
  BADGE_GEO_PLANET: {
    bg: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 48%, #0f766e 100%)',
    border: '#fde047',
    shadow: '0 2.5px 0 #020617',
    medallionBg: '#eff6ff',
    text: '#fef9c3',
    spark: '#fde047',
    emblem: 'planet',
  },
};

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Sculpted miniature SVG emblem inside each Title Crest medallion. */
function CrestEmblemSvg({ emblem, size }: { emblem: CrestTheme['emblem']; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" className="shrink-0" aria-hidden="true">
      {emblem === 'airship' && (
        <g className="bp-float">
          <ellipse cx="14" cy="11" rx="7.5" ry="8.5" fill="#e11d48" stroke="#881337" strokeWidth="1.2" />
          <path d="M11 3.5 Q14 11 12 19 M17 3.5 Q14 11 16 19" fill="none" stroke="#fef08a" strokeWidth="1.5" />
          <rect x="11" y="21" width="6" height="4" rx="1" fill="#b45309" stroke="#451a03" strokeWidth="1" />
          <line x1="12" y1="19" x2="12" y2="21" stroke="#78350f" strokeWidth="1" />
          <line x1="16" y1="19" x2="16" y2="21" stroke="#78350f" strokeWidth="1" />
        </g>
      )}
      {emblem === 'compass' && (
        <g>
          <circle cx="14" cy="14" r="10.5" fill="#fef3c7" stroke="#92400e" strokeWidth="1.6" />
          <g className="bp-orbit">
            <polygon points="14,5 16.5,14 14,23 11.5,14" fill="#dc2626" />
            <polygon points="14,14 16.5,14 14,23 11.5,14" fill="#1e293b" />
          </g>
          <circle cx="14" cy="14" r="2" fill="#facc15" stroke="#78350f" strokeWidth="0.9" />
        </g>
      )}
      {emblem === 'jungle' && (
        <g>
          <path d="M6 21 C6 11 13 6 22 6 C22 15 17 22 6 21 Z" fill="#16a34a" stroke="#064e3b" strokeWidth="1.3" />
          <path d="M6 21 Q13 14 20 8" fill="none" stroke="#bbf7d0" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="9" cy="9" r="1.8" fill="#fde047" className="bp-spark" />
        </g>
      )}
      {emblem === 'paw' && (
        <g fill="#ea580c" stroke="#7c2d12" strokeWidth="1">
          <ellipse cx="14" cy="17.5" rx="5.5" ry="4.5" />
          <circle cx="8" cy="11.5" r="2.3" />
          <circle cx="12" cy="8.5" r="2.3" />
          <circle cx="16.2" cy="8.5" r="2.3" />
          <circle cx="20" cy="11.5" r="2.3" />
        </g>
      )}
      {emblem === 'aurora' && (
        <g>
          <path d="M4 18 Q10 8 15 14 T24 8" fill="none" stroke="#14b8a6" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M4 21 Q11 12 16 17 T24 12" fill="none" stroke="#8b5cf6" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="14,4 15.4,8 19.5,8.5 16.4,11 17.2,15 14,13 10.8,15 11.6,11 8.5,8.5 12.6,8" fill="#fde047" className="bp-spark" />
        </g>
      )}
      {emblem === 'rainbow' && (
        <g fill="none" strokeWidth="2.4" strokeLinecap="round">
          <path d="M5 19 A9 9 0 0 1 23 19" stroke="#ef4444" />
          <path d="M7.5 19 A6.5 6.5 0 0 1 20.5 19" stroke="#f59e0b" />
          <path d="M10 19 A4 4 0 0 1 18 19" stroke="#10b981" />
          <circle cx="14" cy="19" r="2.2" fill="#38bdf8" stroke="none" />
        </g>
      )}
      {emblem === 'thunder' && (
        <polygon
          points="16,3.5 7.5,15.5 13.5,15.5 11.5,24.5 21,12 15,12"
          fill="#facc15"
          stroke="#92400e"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      )}
      {emblem === 'wings' && (
        <g>
          <path d="M14 15 L4 8 Q6 16 11 18 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.1" />
          <path d="M14 15 L24 8 Q22 16 17 18 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.1" />
          <polygon points="14,7 17,15 14,22 11,15" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.1" />
          <circle cx="14" cy="14" r="2" fill="#fef08a" />
        </g>
      )}
      {emblem === 'magnifier' && (
        <g>
          <circle cx="12.5" cy="12.5" r="6.5" fill="#38bdf8" stroke="#0f766e" strokeWidth="2" />
          <path d="M9 12 Q12 9 15 12" fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" />
          <line x1="17.5" y1="17.5" x2="23" y2="23" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {emblem === 'earth' && (
        <g>
          <circle cx="14" cy="14" r="9.5" fill="#0284c7" stroke="#082f49" strokeWidth="1.4" />
          <path d="M14 14 L14 4.5 A9.5 9.5 0 0 1 23.5 14 Z" fill="#ea580c" />
          <circle cx="14" cy="14" r="3.5" fill="#fde047" />
        </g>
      )}
      {emblem === 'volcano' && (
        <g>
          <polygon points="4,23 11,11 17,11 24,23" fill="#7c2d12" stroke="#431407" strokeWidth="1.2" />
          <path d="M11 11 Q14 14 17 11 L15.5 16 L14 14 L12.5 16 Z" fill="#f97316" />
          <circle cx="14" cy="6.5" r="2.6" fill="#fde047" className="bp-spark" />
        </g>
      )}
      {emblem === 'mineral' && (
        <g>
          <polygon points="14,4 21,11 18.5,23 9.5,23 7,11" fill="#a855f7" stroke="#581c87" strokeWidth="1.3" />
          <polygon points="14,4 21,11 14,15 7,11" fill="#f3e8ff" opacity="0.7" />
        </g>
      )}
      {emblem === 'strata' && (
        <g>
          <rect x="5" y="6" width="18" height="16" rx="3" fill="#b45309" stroke="#451a03" strokeWidth="1.3" />
          <path d="M5 11 Q14 9 23 11" fill="none" stroke="#fde68a" strokeWidth="2.4" />
          <path d="M5 16 Q14 18 23 16" fill="none" stroke="#7c2d12" strokeWidth="2.4" />
        </g>
      )}
      {emblem === 'sediment' && (
        <g>
          <rect x="5" y="7" width="18" height="4.5" rx="1.5" fill="#fde047" stroke="#78350f" strokeWidth="1" />
          <rect x="5" y="12" width="18" height="4.5" rx="1.5" fill="#d97706" stroke="#78350f" strokeWidth="1" />
          <rect x="5" y="17" width="18" height="4.5" rx="1.5" fill="#78350f" stroke="#451a03" strokeWidth="1" />
        </g>
      )}
      {emblem === 'erosion' && (
        <g fill="none" strokeWidth="2" strokeLinecap="round">
          <path d="M5 10 Q11 6 17 10 T23 10" stroke="#0284c7" />
          <path d="M5 16 Q11 12 17 16 T23 16" stroke="#0891b2" />
          <path d="M5 21 Q11 18 17 21 T23 21" stroke="#06b6d4" />
        </g>
      )}
      {emblem === 'map' && (
        <g fill="#bae6fd" stroke="#1e3a8a" strokeWidth="1.4" strokeLinejoin="round">
          <polygon points="5,8 11,6 17,8 23,6 23,20 17,22 11,20 5,22" />
          <line x1="11" y1="6" x2="11" y2="20" />
          <line x1="17" y1="8" x2="17" y2="22" />
        </g>
      )}
      {emblem === 'collector' && (
        <g>
          <polygon points="10,7 15,12 13,22 7,22 5,12" fill="#8b5cf6" stroke="#4c1d95" strokeWidth="1.1" />
          <polygon points="18,6 23,11 21,22 15,22 13,11" fill="#38bdf8" stroke="#075985" strokeWidth="1.1" />
        </g>
      )}
      {emblem === 'tectonics' && (
        <g>
          <polygon points="4,13 13,13 13,21 4,21" fill="#9a3412" stroke="#431407" strokeWidth="1.2" />
          <polygon points="15,11 24,11 24,19 15,19" fill="#ea580c" stroke="#431407" strokeWidth="1.2" />
          <path d="M7 8 L12 8 M21 8 L16 8" stroke="#facc15" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {emblem === 'mountains' && (
        <g>
          <polygon points="4,22 12,8 20,22" fill="#475569" stroke="#1e293b" strokeWidth="1.2" />
          <polygon points="12,22 18,11 24,22" fill="#334155" stroke="#0f172a" strokeWidth="1.2" />
          <polygon points="12,8 14.5,13 12,12 9.5,13" fill="#ffffff" />
        </g>
      )}
      {emblem === 'coast' && (
        <g>
          <path d="M4 17 Q9 12 14 16 T24 15 L24 23 L4 23 Z" fill="#0284c7" />
          <path d="M4 17 Q9 13 14 17 T24 16" fill="none" stroke="#e0f2fe" strokeWidth="1.6" />
          <circle cx="19" cy="8.5" r="3" fill="#facc15" />
        </g>
      )}
      {emblem === 'crystal' && (
        <g>
          <polygon points="14,3.5 22,14 14,24.5 6,14" fill="#d946ef" stroke="#701a75" strokeWidth="1.3" />
          <polygon points="14,3.5 22,14 14,14" fill="#f5d0fe" opacity="0.65" />
        </g>
      )}
      {emblem === 'terrain' && (
        <g>
          <path d="M4 22 Q10 11 16 17 T24 14 L24 22 Z" fill="#16a34a" stroke="#14532d" strokeWidth="1.2" />
          <circle cx="9" cy="9" r="2.5" fill="#facc15" />
        </g>
      )}
      {emblem === 'fossil' && (
        <g fill="none" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="14" cy="14" r="9" fill="#fde68a" />
          <path d="M14 14 m-1 0 a1.5 1.5 0 1 1 3 0 a3.5 3.5 0 1 1 -7 0 a5.8 5.8 0 1 1 11.2 1.8" />
        </g>
      )}
      {emblem === 'planet' && (
        <g>
          <circle cx="14" cy="14" r="7" fill="#0284c7" stroke="#082f49" strokeWidth="1.3" />
          <ellipse cx="14" cy="14" rx="11.5" ry="3.8" transform="rotate(-22 14 14)" fill="none" stroke="#facc15" strokeWidth="1.8" />
          <path d="M10 12 Q14 9 17 13" fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

/**
 * Bespoke Handcrafted SVG Explorer Title Crest (`BadgePlate`).
 *
 * Replaces off-theme raster title PNGs with crisp, bilingual (EN/VI), animated
 * Storybook Cartographer enamel & brass ribbon crests that scale gracefully across:
 *   - Compact HUD ticket (`height <= 28`)
 *   - Medium lobby banner (`29 <= height <= 44`)
 *   - Shop showcase (`height > 44`)
 */
export default function BadgePlate({
  code,
  height = 36,
  alt = '',
  locked = false,
  className = '',
}: {
  code: BadgeCode;
  height?: number;
  /** Accessible name when the plate stands alone; leave empty when text sits next to it. */
  alt?: string;
  locked?: boolean;
  className?: string;
}) {
  const { t } = useTranslation('shop');
  const { lessonMotion } = useGamePrefs();
  const motion = lessonMotion || !reducedMotion();

  const theme = CREST_THEMES[code] ?? DEFAULT_THEME;
  const label = alt || t(`items.${code}.name`, { defaultValue: code });

  // Adapt typography & medallion proportions cleanly to the requested height slot
  const compact = height <= 28;
  const medium = height > 28 && height <= 44;
  const targetH = compact ? Math.max(height, 24) : medium ? 36 : 44;
  const medallionSize = compact ? 18 : medium ? 26 : 32;
  const emblemSize = compact ? 14 : medium ? 20 : 24;
  const fontSize = compact ? 11 : medium ? 12.5 : 13.5;

  return (
    <span
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={`bp-crest ${motion && !locked ? 'bp-motion' : ''} ${locked ? 'bp-crest-locked' : ''} ${className}`}
      style={{
        height: targetH,
        background: theme.bg,
        borderColor: theme.border,
        borderWidth: compact ? 1.5 : 2,
        boxShadow: theme.shadow,
        paddingLeft: compact ? 3 : 5,
        paddingRight: compact ? 8 : 12,
        gap: compact ? 5 : 8,
      }}
    >
      {/* Metallic Glint Sweep */}
      {!locked && <span aria-hidden="true" className="bp-sheen" />}

      {/* Left Sculpted Emblem Medallion */}
      <span
        aria-hidden="true"
        className="relative z-[1] flex shrink-0 items-center justify-center rounded-full shadow-inner"
        style={{
          width: medallionSize,
          height: medallionSize,
          background: theme.medallionBg,
          border: `1.5px solid ${theme.border}`,
        }}
      >
        <CrestEmblemSvg emblem={theme.emblem} size={emblemSize} />
      </span>

      {/* Bilingual Enamel Display Title Text */}
      <span
        className="relative z-[1] truncate font-display font-extrabold leading-none tracking-wide"
        style={{
          fontSize,
          color: theme.text,
          textShadow: '0 1px 2px rgba(0, 0, 0, 0.45)',
        }}
      >
        {label}
      </span>

      {/* Right Ornamental Star Finial */}
      {!compact && (
        <svg
          width={medium ? 11 : 13}
          height={medium ? 11 : 13}
          viewBox="0 0 14 14"
          className="bp-spark relative z-[1] shrink-0"
          aria-hidden="true"
        >
          <polygon points="7,0.5 8.8,5.2 13.5,7 8.8,8.8 7,13.5 5.2,8.8 0.5,7 5.2,5.2" fill={theme.spark} />
        </svg>
      )}
    </span>
  );
}
