import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Compass, Lightbulb, MessageCircle, SkipForward, Sparkles, Volume2, X } from 'lucide-react';

import type { MaiFaceEmote, MaiPose } from './MaiPuppet';
import { getCountryGreeting } from './maiCompanionData';

export interface LiveReaction {
  id: number;
  text: string;
  pose: MaiPose;
  emote: MaiFaceEmote;
  /** Optional ISO-2 country code to show the "Say Hi!" and "Quiz me!" chips. */
  countryIso?: string;
  countryName?: string;
  /** Show quick "Quiz me!" chip (e.g. for country or landmark reactions). */
  showQuizChip?: boolean;
  /** Trigger celebratory confetti burst around Mai's avatar. */
  confetti?: boolean;
}

export interface CountryGameState {
  targetIso: string;
  streak: number;
  hintShown: boolean;
  solved: boolean;
  feedbackText: string | null;
  feedbackTone: 'neutral' | 'hot' | 'warm' | 'cold' | 'correct';
}

interface MaiReactionBubbleProps {
  reaction: LiveReaction | null;
  countryGame: CountryGameState | null;
  onDismissReaction: () => void;
  onSpeakText: (text: string) => void;
  onSayHello: (iso: string, countryName: string) => void;
  onQuickQuiz: () => void;
  onOpenChat: () => void;
  onGameHint: () => void;
  onGameSkip: () => void;
  onGameNext: () => void;
  onGameStop: () => void;
}

const CONFETTI_PIECES: ReadonlyArray<{ cx: string; cy: string; cr: string; bg: string }> = [
  { cx: '-44px', cy: '-48px', cr: '-140deg', bg: '#facc15' },
  { cx: '-22px', cy: '-62px', cr: '95deg', bg: '#f472b6' },
  { cx: '4px', cy: '-66px', cr: '-80deg', bg: '#38bdf8' },
  { cx: '26px', cy: '-58px', cr: '130deg', bg: '#4ade80' },
  { cx: '46px', cy: '-42px', cr: '175deg', bg: '#fb923c' },
  { cx: '-36px', cy: '-20px', cr: '-110deg', bg: '#c084fc' },
  { cx: '38px', cy: '-18px', cr: '120deg', bg: '#fde047' },
];

export function MaiConfettiBurst({ burstId }: { burstId: number }) {
  if (burstId <= 0) return null;
  return (
    <span key={burstId} className="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
      {CONFETTI_PIECES.map((p, i) => (
        <span
          key={i}
          className="pc-confetti-dot pft-essential"
          style={
            {
              backgroundColor: p.bg,
              '--cx': p.cx,
              '--cy': p.cy,
              '--cr': p.cr,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}

export default function MaiReactionBubble({
  reaction,
  countryGame,
  onDismissReaction,
  onSpeakText,
  onSayHello,
  onQuickQuiz,
  onOpenChat,
  onGameHint,
  onGameSkip,
  onGameNext,
  onGameStop,
}: MaiReactionBubbleProps) {
  const { t } = useTranslation('npc');

  // Active "Find This Country!" mini-game card takes priority so kids can always read the riddle.
  if (countryGame) {
    const riddleText = t(`findGame.riddles.${countryGame.targetIso}`);
    const hintText = t(`findGame.hints.${countryGame.targetIso}`);
    const feedbackClasses =
      countryGame.feedbackTone === 'correct'
        ? 'bg-emerald-500/20 border-emerald-500/50'
        : countryGame.feedbackTone === 'hot'
          ? 'bg-amber-500/20 border-amber-500/50'
          : countryGame.feedbackTone === 'warm'
            ? 'bg-orange-500/20 border-orange-500/50'
            : 'bg-sky-500/20 border-sky-500/50';

    return (
      <div
        role="status"
        aria-live="polite"
        className="pc-bubble pft-essential font-sans"
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-display text-sm font-extrabold leading-normal" style={{ color: 'var(--pc-accent)' }}>
            <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('findGame.title')}</span>
          </span>
          <div className="flex items-center gap-1.5">
            {countryGame.streak > 0 && (
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-black text-white"
                style={{ background: 'var(--pc-accent)' }}
              >
                {t('findGame.streak', { count: countryGame.streak })}
              </span>
            )}
            <button
              type="button"
              onClick={onGameStop}
              aria-label={t('findGame.stopBtn')}
              title={t('findGame.stopBtn')}
              className="inline-flex h-6 w-6 items-center justify-center rounded-full opacity-75 transition hover:bg-black/10 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <p className="text-sm font-bold leading-snug" style={{ color: 'var(--pc-ink)' }}>
          {riddleText}
        </p>

        {countryGame.hintShown && !countryGame.solved && (
          <p className="mt-1.5 rounded-lg border border-amber-500/35 bg-amber-400/15 px-2 py-1 text-xs font-bold leading-snug" style={{ color: 'var(--pc-ink)' }}>
            💡 {hintText}
          </p>
        )}

        {countryGame.feedbackText ? (
          <p
            className={`mt-1.5 rounded-lg border px-2 py-1 text-xs font-extrabold leading-snug ${feedbackClasses}`}
            style={{ color: 'var(--pc-ink)' }}
          >
            {countryGame.feedbackText}
          </p>
        ) : (
          <p className="mt-1 text-xs font-semibold leading-snug" style={{ color: 'var(--pc-ink2)' }}>
            {t('findGame.prompt')}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {countryGame.solved ? (
            <button type="button" onClick={onGameNext} className="pc-chip pc-chip-accent">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('findGame.nextBtn')}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onGameHint}
                disabled={countryGame.hintShown}
                className="pc-chip disabled:opacity-50"
              >
                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('findGame.hintBtn')}</span>
              </button>
              <button type="button" onClick={onGameSkip} className="pc-chip">
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('findGame.skipBtn')}</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => onSpeakText(riddleText)}
            aria-label={t('actions.listen')}
            title={t('actions.listen')}
            className="pc-chip ml-auto"
          >
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  if (!reaction) return null;

  const greeting = reaction.countryIso ? getCountryGreeting(reaction.countryIso) : null;

  return (
    <div
      key={reaction.id}
      role="status"
      aria-live="polite"
      className="pc-bubble pft-essential font-sans"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-bold leading-snug" style={{ color: 'var(--pc-ink)' }}>
          {reaction.text}
        </p>
        <button
          type="button"
          onClick={onDismissReaction}
          aria-label={t('actions.dismiss')}
          title={t('actions.dismiss')}
          className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full opacity-70 transition hover:bg-black/10 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {reaction.countryIso && reaction.countryName && greeting && (
          <button
            type="button"
            onClick={() => onSayHello(reaction.countryIso!, reaction.countryName!)}
            aria-label={t('helloWorld.aria', { country: reaction.countryName })}
            className="pc-chip pc-chip-accent"
          >
            <span aria-hidden="true">{greeting.flag}</span>
            <span>{t('helloWorld.chip')}</span>
          </button>
        )}
        {reaction.showQuizChip && (
          <button type="button" onClick={onQuickQuiz} className="pc-chip">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('actions.quizMe')}</span>
          </button>
        )}
        <button type="button" onClick={onOpenChat} className="pc-chip">
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('actions.chat')}</span>
        </button>
        <button
          type="button"
          onClick={() => onSpeakText(reaction.text)}
          aria-label={t('actions.listen')}
          title={t('actions.listen')}
          className="pc-chip ml-auto"
        >
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
