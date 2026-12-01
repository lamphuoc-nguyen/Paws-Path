/**
 * Headlamp-Revealed Secret Fossils & Subterranean Relics (HiddenRelicsOverlay).
 *
 * Strictly obeys the "Đèn soi" (Headlamp) discovery mechanic:
 *   - Undiscovered fossils & artifacts stay 100% hidden until the player turns on "Đèn soi"
 *     and sweeps the glowing headlamp cone directly over their buried coordinates.
 *   - Entering the outer cone reveals a faint mysterious shimmer; centering the beam brings
 *     the fossil into crisp glowing focus with a brass magnifying reticle ("Khai quật!").
 *   - Clicking excavates the relic with a radial dirt-crumb & gold-sparkle burst, saves it
 *     permanently for this province, and opens a Brass Paleontology Specimen Card.
 */
import { memo, useMemo, useState } from 'react';
import type { CSSProperties, MouseEvent as ReactMouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import GameIcon from '../../HUD/skin/GameIcon';
import { DRILL_POD_ASSETS } from './drillPodAssets';

export type RelicId =
  | 'ammonite'
  | 'trilobite'
  | 'fern'
  | 'dinotrack'
  | 'amber'
  | 'geode'
  | 'bronze'
  | 'petrified';

export interface PlacedRelic {
  id: RelicId;
  /** Percentage across soilStackRef width (32..82, clear of left pills & right shaft). */
  leftPct: number;
  /** Percentage down soilStackRef height (10..92, one per stratum band). */
  topPct: number;
  rotate: number;
  stratum: 'topsoil' | 'subsoil' | 'parent' | 'bedrock';
}

const RELIC_POOLS: Record<PlacedRelic['stratum'], readonly RelicId[]> = {
  topsoil: ['bronze', 'amber', 'fern'],
  subsoil: ['fern', 'petrified', 'ammonite'],
  parent: ['ammonite', 'dinotrack', 'trilobite'],
  bedrock: ['geode', 'trilobite', 'dinotrack'],
};

const BAND_Y: Record<PlacedRelic['stratum'], [number, number]> = {
  topsoil: [11, 21],
  subsoil: [31, 44],
  parent: [56, 73],
  bedrock: [84, 93],
};

/** Deterministically picks 4 unique subterranean relics (one per stratum) for any province. */
export function pickProvinceRelics(provinceSlug: string): PlacedRelic[] {
  let seed = 0;
  for (let i = 0; i < provinceSlug.length; i++) {
    seed = (seed * 31 + provinceSlug.charCodeAt(i)) % 99991;
  }
  const rand = (n: number) => {
    const x = Math.sin(seed + n * 17.31) * 10000;
    return x - Math.floor(x);
  };

  const used = new Set<RelicId>();
  const strata: PlacedRelic['stratum'][] = ['topsoil', 'subsoil', 'parent', 'bedrock'];
  // Spread horizontally across 4 clean lanes so relics never stack vertically in a column
  const lanes = [36, 54, 70, 44];

  return strata.map((stratum, idx) => {
    const pool = RELIC_POOLS[stratum].filter((id) => !used.has(id));
    const pick = pool[Math.floor(rand(idx + 1) * pool.length)] ?? RELIC_POOLS[stratum][0];
    used.add(pick);
    const [yMin, yMax] = BAND_Y[stratum];
    const topPct = +(yMin + rand(idx + 11) * (yMax - yMin)).toFixed(1);
    const leftPct = +(lanes[idx] + (rand(idx + 23) - 0.5) * 14).toFixed(1);
    const rotate = Math.round(rand(idx + 37) * 28 - 14);
    return { id: pick, leftPct, topPct, rotate, stratum };
  });
}

/** Handcrafted storybook SVG art for each of the 8 hidden fossils & subterranean relics. */
export function RelicArtwork({ id, size = 56 }: { id: RelicId; size?: number }) {
  switch (id) {
    case 'ammonite':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <radialGradient id="rel-amm" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="55%" stopColor="#d99a4a" />
              <stop offset="100%" stopColor="#784212" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="25" fill="url(#rel-amm)" stroke="#451a03" strokeWidth="2.4" />
          <path
            d="M32 32 C32 28 36 27 38 30 C41 34 36 41 30 41 C22 41 18 33 20 25 C23 15 35 11 45 16 C55 21 57 36 49 47 C41 57 24 58 14 48"
            fill="none"
            stroke="#5c2d09"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <g stroke="#fffbeb" strokeWidth="1.6" strokeLinecap="round" opacity="0.65">
            <line x1="32" y1="9" x2="32" y2="17" />
            <line x1="48" y1="16" x2="43" y2="22" />
            <line x1="54" y1="33" x2="46" y2="33" />
            <line x1="46" y1="49" x2="40" y2="43" />
            <line x1="29" y1="54" x2="30" y2="46" />
            <line x1="14" y1="42" x2="21" y2="38" />
            <line x1="13" y1="23" x2="21" y2="26" />
          </g>
        </svg>
      );

    case 'trilobite':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <ellipse cx="32" cy="34" rx="20" ry="24" fill="#c29b6d" stroke="#452710" strokeWidth="2.4" />
          <path d="M14 25 Q32 9 50 25 Q32 21 14 25 Z" fill="#e2c294" stroke="#452710" strokeWidth="2" />
          <ellipse cx="32" cy="36" rx="7" ry="18" fill="#d9b382" stroke="#5c3618" strokeWidth="2" />
          <g stroke="#5c3618" strokeWidth="2" strokeLinecap="round">
            <line x1="15" y1="30" x2="49" y2="30" />
            <line x1="14" y1="36" x2="50" y2="36" />
            <line x1="16" y1="42" x2="48" y2="42" />
            <line x1="19" y1="48" x2="45" y2="48" />
          </g>
          <circle cx="24" cy="20" r="2.6" fill="#452710" />
          <circle cx="40" cy="20" r="2.6" fill="#452710" />
        </svg>
      );

    case 'fern':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M10 46 Q6 24 22 12 Q42 6 54 20 Q60 40 44 54 Q22 60 10 46 Z" fill="#57534e" stroke="#292524" strokeWidth="2.4" />
          <path d="M18 48 Q31 32 46 16" fill="none" stroke="#d6d3d1" strokeWidth="2.8" strokeLinecap="round" />
          <g fill="#e7e5e4" stroke="#44403c" strokeWidth="1.2">
            <ellipse cx="26" cy="35" rx="7" ry="3" transform="rotate(-55 26 35)" />
            <ellipse cx="34" cy="40" rx="7" ry="3" transform="rotate(15 34 40)" />
            <ellipse cx="32" cy="27" rx="6.5" ry="2.8" transform="rotate(-55 32 27)" />
            <ellipse cx="40" cy="32" rx="6.5" ry="2.8" transform="rotate(15 40 32)" />
            <ellipse cx="38" cy="20" rx="5.5" ry="2.4" transform="rotate(-55 38 20)" />
            <ellipse cx="44" cy="25" rx="5.5" ry="2.4" transform="rotate(15 44 25)" />
          </g>
        </svg>
      );

    case 'dinotrack':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M8 38 Q6 14 28 10 Q52 8 56 30 Q58 52 34 56 Q12 58 8 38 Z" fill="#b08968" stroke="#4a2c14" strokeWidth="2.4" />
          <path
            d="M32 49 C24 49 20 42 22 36 L14 22 C13 19 17 17 19 20 L27 30 L29 14 C30 11 34 11 35 14 L37 30 L45 20 C47 17 51 19 50 22 L42 36 C44 42 40 49 32 49 Z"
            fill="#5e3a1f"
            stroke="#3b200c"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="32" cy="40" rx="7" ry="5" fill="#7c4f2b" opacity="0.65" />
        </svg>
      );

    case 'amber':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <radialGradient id="rel-amb" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="48%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </radialGradient>
          </defs>
          <path d="M32 7 C47 7 55 20 53 37 C51 51 40 57 29 56 C16 55 9 43 12 27 C14 14 22 7 32 7 Z" fill="url(#rel-amb)" stroke="#78350f" strokeWidth="2.4" />
          {/* Trapped tiny prehistoric dragonfly silhouette */}
          <g stroke="#451a03" strokeWidth="1.6" strokeLinecap="round" fill="rgba(255,251,235,0.45)">
            <line x1="25" y1="40" x2="39" y2="26" strokeWidth="2.4" />
            <ellipse cx="28" cy="28" rx="8" ry="3" transform="rotate(-25 28 28)" />
            <ellipse cx="37" cy="37" rx="8" ry="3" transform="rotate(65 37 37)" />
          </g>
          <ellipse cx="22" cy="18" rx="6" ry="3.2" fill="#ffffff" opacity="0.55" transform="rotate(-32 22 18)" />
        </svg>
      );

    case 'geode':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <ellipse cx="32" cy="34" rx="25" ry="21" fill="#52525b" stroke="#27272a" strokeWidth="2.6" />
          <ellipse cx="32" cy="34" rx="20" ry="16" fill="#2e1065" stroke="#c4b5fd" strokeWidth="2" />
          {/* Sparkling amethyst & turquoise crystal teeth */}
          <polygon points="18,38 23,22 28,38" fill="#a855f7" stroke="#f3e8ff" strokeWidth="1.2" />
          <polygon points="27,42 33,19 39,42" fill="#c084fc" stroke="#ffffff" strokeWidth="1.3" />
          <polygon points="37,40 43,24 47,40" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.2" />
          <polygon points="23,44 32,33 41,44" fill="#e879f9" opacity="0.85" />
          <circle cx="33" cy="24" r="2.2" fill="#ffffff" />
        </svg>
      );

    case 'bronze':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="rel-brz" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#b47728" />
              <stop offset="100%" stopColor="#4f6d5a" />
            </linearGradient>
          </defs>
          {/* Ancient Đông Sơn bronze drum sun-medallion shard with teal patina */}
          <path d="M12 18 L50 12 L56 44 L22 54 L8 38 Z" fill="url(#rel-brz)" stroke="#3b260b" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="14" fill="none" stroke="#fef3c7" strokeWidth="1.8" strokeDasharray="3 2" />
          <polygon
            points="32,21 34.2,28.2 41.5,27 36,32 41.5,37 34.2,35.8 32,43 29.8,35.8 22.5,37 28,32 22.5,27 29.8,28.2"
            fill="#fef08a"
            stroke="#5c360b"
            strokeWidth="1.1"
          />
        </svg>
      );

    case 'petrified':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <ellipse cx="32" cy="34" rx="24" ry="18" fill="#7c4a21" stroke="#3f210a" strokeWidth="2.6" />
          <ellipse cx="32" cy="34" rx="19" ry="13.5" fill="#d97706" stroke="#fde68a" strokeWidth="1.6" />
          <ellipse cx="32" cy="34" rx="13.5" ry="9" fill="#0ea5e9" opacity="0.82" stroke="#fef08a" strokeWidth="1.4" />
          <ellipse cx="32" cy="34" rx="7.5" ry="4.8" fill="#f43f5e" stroke="#fff1f2" strokeWidth="1.3" />
          <ellipse cx="32" cy="34" rx="2.8" ry="1.8" fill="#fef08a" />
        </svg>
      );
  }
}

const CRUMB_VECTORS: ReadonlyArray<{ dx: string; dy: string; color: string }> = [
  { dx: '-34px', dy: '-26px', color: '#fde047' },
  { dx: '34px', dy: '-22px', color: '#d97706' },
  { dx: '-40px', dy: '6px', color: '#a16207' },
  { dx: '40px', dy: '8px', color: '#fef08a' },
  { dx: '-24px', dy: '28px', color: '#78350f' },
  { dx: '26px', dy: '26px', color: '#fbbf24' },
  { dx: '0px', dy: '-38px', color: '#38bdf8' },
  { dx: '4px', dy: '34px', color: '#fde68a' },
];

interface HiddenRelicsOverlayProps {
  relics: readonly PlacedRelic[];
  excavatedIds: Set<RelicId>;
  headlampOn: boolean;
  lampPos: { x: number; y: number; active: boolean };
  containerSize: { w: number; h: number };
  sonarActive: boolean;
  onExcavate: (relic: PlacedRelic, e: ReactMouseEvent<HTMLElement>) => void;
}

/**
 * Renders the 4 hidden fossils/relics buried inside the geological cross-section.
 * Undiscovered relics stay 100% invisible until the "Đèn soi" headlamp cone hovers over them!
 */
export const HiddenRelicsOverlay = memo(function HiddenRelicsOverlay({
  relics,
  excavatedIds,
  headlampOn,
  lampPos,
  containerSize,
  sonarActive,
  onExcavate,
}: HiddenRelicsOverlayProps) {
  const { t } = useTranslation('geology');
  const [burstingId, setBurstingId] = useState<{ id: RelicId; ts: number } | null>(null);

  const revealedMetrics = useMemo(() => {
    return relics.map((relic) => {
      const isExcavated = excavatedIds.has(relic.id);
      if (isExcavated) return { relic, isExcavated, reveal: 1, interactive: true };
      if (!headlampOn || !lampPos.active || containerSize.w <= 0 || containerSize.h <= 0) {
        return { relic, isExcavated, reveal: 0, interactive: false };
      }
      const rx = (relic.leftPct / 100) * containerSize.w;
      const ry = (relic.topPct / 100) * containerSize.h;
      const dist = Math.hypot(lampPos.x - rx, lampPos.y - ry);
      if (dist >= 165) return { relic, isExcavated, reveal: 0, interactive: false };
      const reveal = dist <= 88 ? 1 : Math.max(0, (165 - dist) / (165 - 88));
      return { relic, isExcavated, reveal, interactive: dist <= 135 };
    });
  }, [relics, excavatedIds, headlampOn, lampPos, containerSize]);

  return (
    <div className="pointer-events-none absolute inset-0 z-[21]">
      {revealedMetrics.map(({ relic, isExcavated, reveal, interactive }) => {
        const name = t(`drillPod.relics.${relic.id}.name`);
        const isLitByLamp = !isExcavated && reveal > 0.05;
        const showSonarEcho = !isExcavated && headlampOn && sonarActive && reveal < 0.2;
        const isBursting = burstingId?.id === relic.id;

        return (
          <div
            key={relic.id}
            className="absolute"
            style={{
              left: `${relic.leftPct}%`,
              top: `${relic.topPct}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            {/* Faint mystery `?` sonar echo when Headlamp is ON and Sonar Ping fires — still hidden until hovered! */}
            {showSonarEcho && (
              <span
                aria-hidden="true"
                className="dp-relic-sonar-echo pointer-events-none flex h-8 w-8 items-center justify-center rounded-full border border-amber-300/70 bg-amber-400/15 font-display text-xs font-black text-amber-200"
              >
                ?
              </span>
            )}

            {/* Excavation flying dirt crumbs & golden sparkles */}
            {isBursting &&
              CRUMB_VECTORS.map((vec, i) => (
                <span
                  key={`${burstingId.ts}-${i}`}
                  aria-hidden="true"
                  className="dp-dig-crumb"
                  style={
                    {
                      '--dx': vec.dx,
                      '--dy': vec.dy,
                      background: vec.color,
                    } as CSSProperties
                  }
                />
              ))}

            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              aria-hidden={!interactive ? true : undefined}
              aria-label={
                isExcavated
                  ? `${name} (${t('discovered')})`
                  : `${t('drillPod.excavatePrompt')} — ${name}`
              }
              onClick={(e) => {
                if (!interactive) return;
                e.stopPropagation();
                if (!isExcavated) {
                  setBurstingId({ id: relic.id, ts: Date.now() });
                }
                onExcavate(relic, e);
              }}
              className={`group relative flex min-h-[52px] min-w-[52px] items-center justify-center rounded-full transition-[opacity,transform,filter] duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                interactive ? 'pointer-events-auto cursor-pointer hover:scale-110' : 'pointer-events-none'
              }`}
              style={{
                opacity: reveal,
                transform: `rotate(${relic.rotate}deg) scale(${0.82 + reveal * 0.22})`,
                filter: isLitByLamp
                  ? `drop-shadow(0 0 ${Math.round(reveal * 18)}px rgba(254, 240, 138, 0.95))`
                  : isExcavated
                    ? 'drop-shadow(0 3px 8px rgba(0, 0, 0, 0.65))'
                    : undefined,
              }}
            >
              {/* Brass magnifying reticle when illuminated by Đèn soi headlamp! */}
              {isLitByLamp && reveal > 0.5 && (
                <>
                  <span aria-hidden="true" className="dp-relic-reticle" />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-amber-200 bg-[#1a1106]/92 px-2.5 py-0.5 text-xs font-black text-amber-200 shadow-lg"
                    style={{ transform: `translateX(-50%) rotate(${-relic.rotate}deg)` }}
                  >
                    ✦ {t('drillPod.excavatePrompt')}
                  </span>
                </>
              )}

              {/* Hover name pill once excavated */}
              {isExcavated && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-amber-300/75 bg-[#0b1836]/95 px-2.5 py-0.5 font-display text-xs font-extrabold text-amber-50 opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  style={{ transform: `translateX(-50%) rotate(${-relic.rotate}deg)` }}
                >
                  {name}
                </span>
              )}

              <RelicArtwork id={relic.id} size={52} />

              {isExcavated && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 -right-1 drop-shadow"
                  style={{ transform: `rotate(${-relic.rotate}deg)` }}
                >
                  <GameIcon name="checked" size={18} />
                </span>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
});

/** Brass Paleontology & Relic Scanner Modal shown when clicking an excavated fossil/artifact. */
export function RelicDetailModal({
  relic,
  onClose,
}: {
  relic: PlacedRelic;
  onClose: () => void;
}) {
  const { t } = useTranslation('geology');
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="geo-relic-title"
        className="dp-modal-card w-full max-w-md p-4"
        onClick={(e: ReactMouseEvent) => e.stopPropagation()}
      >
        <span aria-hidden="true" className="dp-rivet left-2.5 top-2.5" />
        <span aria-hidden="true" className="dp-rivet right-2.5 top-2.5" />
        <span aria-hidden="true" className="dp-rivet bottom-2.5 left-2.5" />
        <span aria-hidden="true" className="dp-rivet bottom-2.5 right-2.5" />

        <div className="mb-3 flex items-center justify-between gap-2 pl-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/75 bg-amber-400/20 px-3 py-1 font-display text-xs font-black uppercase tracking-wider leading-normal text-amber-200">
            <img src={DRILL_POD_ASSETS.podSprite} alt="" aria-hidden="true" className="h-4 w-4 object-contain" />
            <span>{t('drillPod.relicBadge')}</span>
          </span>
          <button
            type="button"
            aria-label={t('close')}
            title={t('close')}
            autoFocus
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-200/80 bg-gradient-to-b from-[#e64646] to-[#9b1c1c] text-white shadow-md transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
          >
            <X className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
          </button>
        </div>

        <div className="mb-3 flex items-center gap-3.5 px-1">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-[#f2ca6b] bg-[#081226] p-2 shadow-[inset_0_2px_10px_rgba(0,0,0,0.75),0_4px_14px_rgba(0,0,0,0.5)]">
            <RelicArtwork id={relic.id} size={56} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 id="geo-relic-title" className="font-display text-lg font-extrabold leading-snug text-amber-50">
              {t(`drillPod.relics.${relic.id}.name`)}
            </h3>
            <p className="mt-1 inline-flex items-center gap-2 text-xs font-extrabold text-emerald-200">
              <GameIcon name="checked" size={18} />
              <span>{t(`drillPod.relics.${relic.id}.age`)}</span>
            </p>
          </div>
        </div>

        <div className="dp-parchment-well space-y-2.5 px-3.5 py-3 text-sm leading-relaxed">
          <p className="font-semibold text-[#2f1f0e]">
            {t(`drillPod.relics.${relic.id}.desc`)}
          </p>
          <div className="rounded-xl border border-amber-700/30 bg-amber-200/45 px-3 py-2">
            <p className="text-xs font-black uppercase tracking-wide text-[#6d4518]">
              🔦 {t('drillPod.relicSecretTitle')}
            </p>
            <p className="mt-0.5 text-sm font-bold leading-snug text-[#362009]">
              {t(`drillPod.relics.${relic.id}.funFact`)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
