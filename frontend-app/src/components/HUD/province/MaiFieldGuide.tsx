import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { AudioLines, ChevronRight, GitMerge } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { playSfx } from '../../../utils/uiSound';
import { speakAsMai, stopMaiVoice, useMaiSpeaking } from '../../../utils/maiVoice';
import { MAI_CHIBI } from '../skin/uiSkin';
import type { MaiExpression } from '../skin/uiSkin';
import { WaxCheckSeal } from './ProvinceAtlasArt';
import type { BiomeTheme } from './provinceBiome';

interface MaiFieldGuideProps {
  provinceSlug: string;
  provinceName: string;
  description: string | null;
  funFacts: string[];
  formerProvinces: string[];
  theme: BiomeTheme;
}

const FACT_EXPRESSIONS: readonly MaiExpression[] = ['starry', 'amazed', 'cheer', 'smile'];

const GOLD_SPARKS: ReadonlyArray<{ dx: string; dy: string }> = [
  { dx: '-24px', dy: '-18px' },
  { dx: '24px', dy: '-18px' },
  { dx: '-28px', dy: '4px' },
  { dx: '28px', dy: '4px' },
  { dx: '0px', dy: '-28px' },
];

/**
 * Taped ruled-parchment Field Journal Note guided by Mai inside a sculpted brass locket porthole.
 * Clicking Mai bounces her with gold sparkle droplets and cycles her expression across each fact;
 * reading every fact slams a hand-stamped crimson Wax Check Seal onto the journal!
 */
export default function MaiFieldGuide({
  provinceSlug,
  provinceName,
  description,
  funFacts,
  formerProvinces,
  theme,
}: MaiFieldGuideProps) {
  const { t, i18n } = useTranslation('province');
  const { t: tNpc } = useTranslation('npc');
  const speaking = useMaiSpeaking();
  const isReadingHere = speaking.speaking && speaking.sourceId === 'field-guide';

  const cards: Array<{ kind: 'intro' | 'fact'; text: string; factNumber?: number }> = [];
  if (description) cards.push({ kind: 'intro', text: description });
  funFacts.forEach((fact, idx) => cards.push({ kind: 'fact', text: fact, factNumber: idx + 1 }));

  const [index, setIndex] = useState(0);
  const [visited, setVisited] = useState<Set<number>>(() => new Set([0]));
  const [jumpKey, setJumpKey] = useState(0);
  const [sparkKey, setSparkKey] = useState(0);

  useEffect(() => {
    setIndex(0);
    setVisited(new Set([0]));
    setSparkKey(0);
    stopMaiVoice();
    return () => stopMaiVoice();
  }, [provinceSlug]);

  const total = cards.length;
  const safeIndex = total > 0 ? index % total : 0;
  const activeCard = cards[safeIndex] ?? null;
  const allRead = total > 1 && visited.size >= total;

  const expression: MaiExpression = (() => {
    if (allRead && safeIndex === total - 1) return 'cozy';
    if (!activeCard) return 'smile';
    if (activeCard.kind === 'intro') return 'smile';
    return FACT_EXPRESSIONS[(activeCard.factNumber ?? 1) % FACT_EXPRESSIONS.length];
  })();

  const goTo = (nextIdx: number) => {
    stopMaiVoice();
    setJumpKey((k) => k + 1);
    setSparkKey((k) => k + 1);
    if (total <= 1) {
      playSfx('talk', 0.35);
      return;
    }
    const wrapped = (nextIdx + total) % total;
    const nextVisited = new Set(visited);
    nextVisited.add(wrapped);
    const justCompletedAll = nextVisited.size >= total && visited.size < total;
    setIndex(wrapped);
    setVisited(nextVisited);
    if (justCompletedAll) {
      playSfx('stamp', 0.42);
      playSfx('reward', 0.32);
    } else {
      playSfx('pageTurn', 0.36);
    }
  };

  return (
    <section aria-label={t('panel.mai.greeting')} className="pv-journal-card">
      {/* Translucent masking tape holding the field note onto the parchment folio */}
      <span aria-hidden="true" className="pv-tape-strip" />

      <div className="flex items-start gap-2.5 pl-2">
        {/* Brass Locket Porthole housing expressive Mai */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => goTo(safeIndex + 1)}
            aria-label={t('panel.mai.tapHint')}
            title={t('panel.mai.tapHint')}
            className="pv-mai-locket pv-mai-bob"
            style={{ background: theme.maiBackdrop }}
          >
            <img
              key={`${expression}-${jumpKey}`}
              src={MAI_CHIBI[expression]}
              alt=""
              aria-hidden="true"
              className={`h-14 w-14 scale-110 object-contain ${jumpKey > 0 ? 'pv-mai-jump' : ''}`}
            />
            {/* Curved porthole glass glint */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1.5 top-1 h-3 w-6 -rotate-25 rounded-full bg-white/35"
            />
          </button>

          {/* Gold radial sparkles when Mai hops */}
          {sparkKey > 0 && (
            <span
              key={sparkKey}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 z-20"
            >
              {GOLD_SPARKS.map((v, i) => (
                <span
                  key={i}
                  className="pv-splash-dot"
                  style={{ '--dx': v.dx, '--dy': v.dy, background: '#facc15' } as CSSProperties}
                />
              ))}
            </span>
          )}
        </div>

        {/* Ruled Journal Copy & Interactive Page Turner */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span
              className="font-display text-xs font-extrabold uppercase leading-snug tracking-wider"
              style={{ color: 'var(--pv-accent)' }}
            >
              {activeCard?.kind === 'intro' ? t('panel.about') : t('panel.mai.greeting')}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (isReadingHere) {
                    stopMaiVoice();
                    return;
                  }
                  const noteText = activeCard ? activeCard.text : t('panel.mai.emptyNote', { name: provinceName });
                  setJumpKey((k) => k + 1);
                  speakAsMai(noteText, {
                    emotion: expression,
                    langHint: i18n.language,
                    sourceId: 'field-guide',
                    force: true,
                  });
                }}
                aria-pressed={isReadingHere}
                aria-label={isReadingHere ? tNpc('stopVoice') : tNpc('listenFact')}
                title={isReadingHere ? tNpc('stopVoice') : tNpc('listenFact')}
                className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  isReadingHere
                    ? 'border-amber-400 bg-amber-400/25 text-amber-600 shadow-[0_0_8px_rgba(245,158,11,0.45)]'
                    : 'border-amber-800/30 bg-amber-500/10 hover:bg-amber-500/20'
                }`}
                style={isReadingHere ? undefined : { color: 'var(--pv-accent)' }}
              >
                <AudioLines className={`h-3.5 w-3.5 ${isReadingHere ? 'animate-pulse' : ''}`} aria-hidden="true" />
              </button>

              {total > 1 && (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold" style={{ color: 'var(--pv-ink-muted)' }}>
                  {allRead && <WaxCheckSeal />}
                  <span className="tabular-nums">
                    {t('panel.mai.factProgress', { current: safeIndex + 1, total })}
                  </span>
                </span>
              )}
            </div>
          </div>

          <p
            key={`${provinceSlug}-${safeIndex}`}
            className="pv-card-flip text-sm font-semibold leading-relaxed"
            style={{ color: 'var(--pv-ink)' }}
          >
            {activeCard ? activeCard.text : t('panel.mai.emptyNote', { name: provinceName })}
          </p>

          {total > 1 && (
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-1" role="tablist" aria-label={t('panel.funFacts')}>
                {cards.map((card, idx) => {
                  const isActive = idx === safeIndex;
                  const isSeen = visited.has(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={
                        card.kind === 'intro'
                          ? t('panel.mai.aboutTab')
                          : `${t('panel.funFacts')} ${card.factNumber}`
                      }
                      onClick={() => goTo(idx)}
                      className="flex h-6 cursor-pointer items-center justify-center px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      <span
                        className={`block h-2 rounded-full transition-all ${
                          isActive ? 'w-5' : isSeen ? 'w-2 opacity-60' : 'w-2 bg-amber-900/25'
                        }`}
                        style={isActive || isSeen ? { backgroundColor: 'var(--pv-accent)' } : undefined}
                      />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => goTo(safeIndex + 1)}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-0.5 rounded-lg px-2 py-1 text-xs font-extrabold transition hover:bg-amber-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                style={{ color: 'var(--pv-accent)' }}
              >
                <span>{t('panel.mai.nextFact')}</span>
                <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Province merge heritage note */}
      {formerProvinces.length > 0 && (
        <p
          className="mt-2 flex items-start gap-1.5 border-t border-dashed pt-1.5 pl-2 text-xs leading-relaxed"
          style={{ borderColor: 'var(--pv-bay-border)', color: 'var(--pv-ink-muted)' }}
        >
          <GitMerge className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            <span className="font-extrabold" style={{ color: 'var(--pv-ink)' }}>
              {t('panel.formedFrom')}
            </span>{' '}
            {formerProvinces.join(', ')}
          </span>
        </p>
      )}
    </section>
  );
}
