import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AudioLines, BookOpen, Compass, Play, RotateCcw, Sparkles, X } from 'lucide-react';

import GameIcon from '../HUD/skin/GameIcon';
import { MAI_CHIBI } from '../HUD/skin/uiSkin';
import { useToast } from '../ui/Toast';
import { ResultMedal } from './ResultRibbons';
import {
  BrassMasteryGauge,
  DiscoveryStatIcon,
  PawMasteryRow,
  QuizFolioFrame,
} from './quiz/QuizFolioArt';
import './quiz/memoryQuiz.css';
import { localized } from '../../services/landmarkApi';
import { MAX_LEVEL, quizApi } from '../../services/quizApi';
import type {
  QuizAnswer,
  QuizDeck,
  QuizFinishResult,
  QuizOption,
  QuizQuestion,
  QuizResult,
} from '../../services/quizApi';
import type { ProgressResponse } from '../../services/progressApi';
import { playSfx, playUiSound } from '../../utils/uiSound';
import { speakAsMai, stopMaiVoice, useMaiSpeaking } from '../../utils/maiVoice';

type Props = {
  open: boolean;
  onClose: () => void;
  /** Leaves the quiz for the globe (from the "learn more first" screen). */
  onExplore: () => void;
  /** New XP/level after a quiz that paid a reward. */
  onProgress?: (progress: ProgressResponse) => void;
};

type Phase = 'loading' | 'error' | 'locked' | 'intro' | 'question' | 'saving' | 'summary';

const QUESTIONS = 5;
const LETTERS = ['A', 'B', 'C', 'D'] as const;

/** Names that stay capitalised inside a sentence (places and people). */
const PROPER_WORDS = new Set(['Mekong', 'Ban', 'Don', 'Yến', 'Sào', 'Mê', 'Kông', 'Bản', 'Đôn', 'Cát', 'Bà', 'Hatinh']);
const SPECIES_QUESTIONS = new Set(['SPECIES_TYPE', 'SPECIES_REGION', 'SPECIES_PLACE', 'SPECIES_WHY']);

/**
 * A species name as it reads mid-sentence: the API stores them title-cased ("Coffee Plant"), which
 * looks odd in "Why is Coffee Plant such a good fit...?". English lowercases every word but proper
 * nouns ("Mekong duck"); Vietnamese only needs the first letter ("vịt Mê Kông").
 */
function nameInSentence(name: string, lang: string): string {
  if (lang.startsWith('vi')) return name.charAt(0).toLocaleLowerCase('vi') + name.slice(1);
  return name.replace(/[\p{L}]+/gu, (w) => (PROPER_WORDS.has(w) ? w : w.toLocaleLowerCase('en')));
}

/**
 * Memory Quiz — Redesigned Explorer's Brass & Parchment Quiz Folio (auto-themed for Winter Aurora).
 * Multiple-choice questions about what the player has already learned (stamped landmarks, found
 * wonders, species and minerals from their discovery book).
 */
export default function MemoryQuiz({ open, onClose, onExplore, onProgress }: Props) {
  const { t, i18n } = useTranslation('quiz');
  const { t: tNpc } = useTranslation('npc');
  const lang = i18n.language;
  const toast = useToast();
  const speaking = useMaiSpeaking();
  const isReadingFact = speaking.speaking && speaking.sourceId === 'memory-quiz';

  const [phase, setPhase] = useState<Phase>('loading');
  const [deck, setDeck] = useState<QuizDeck | null>(null);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [summary, setSummary] = useState<QuizFinishResult | null>(null);

  const question: QuizQuestion | undefined = deck?.questions[index];
  const total = deck?.questions.length ?? 0;

  const loadDeck = useCallback(async () => {
    stopMaiVoice();
    setPhase('loading');
    setIndex(0);
    setChosen(null);
    setResult(null);
    setAnswers([]);
    setSummary(null);
    try {
      const d = await quizApi.deck(QUESTIONS);
      setDeck(d);
      setPhase(d.questions.length === 0 ? 'locked' : 'intro');
    } catch {
      setPhase('error');
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) void loadDeck();
    return () => stopMaiVoice();
  }, [open, loadDeck]);

  // Esc closes the quiz.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const pick = async (option: QuizOption) => {
    if (!question || result || busy) return;
    const answer: QuizAnswer = { type: question.type, ref: question.ref, answer: option.value };
    setChosen(option.value);
    setBusy(true);
    try {
      const r = await quizApi.answer(answer);
      setResult(r);
      setAnswers((a) => [...a, answer]);
      playSfx(r.correct ? 'correct' : 'wrong', r.correct ? 0.5 : 0.3);
    } catch {
      setChosen(null);
      playSfx('error', 0.4);
      toast.error(t('errors.answer'));
    } finally {
      setBusy(false);
    }
  };

  const next = async () => {
    stopMaiVoice();
    if (index + 1 < total) {
      playSfx('swipe', 0.35);
      setIndex(index + 1);
      setChosen(null);
      setResult(null);
      return;
    }
    setPhase('saving');
    try {
      const res = await quizApi.finish(answers);
      setSummary(res);
      setPhase('summary');
      playSfx(res.newStickers?.length ? 'medal' : res.xpAwarded > 0 ? 'reward' : 'pop', 0.5);
      if (res.xpAwarded > 0) onProgress?.(res.progress);
    } catch {
      playSfx('error', 0.4);
      toast.error(t('errors.finish'));
      setPhase('question');
    }
  };

  if (!open) return null;

  const pickLang = (en: string | null, vi: string | null) => (en ? localized(lang, vi, en) : null);
  const optionLabel = (o: QuizOption) => pickLang(o.labelEn, o.labelVi) ?? t(`speciesType.${o.value}`);
  /** The question line; species names are written as they read in a sentence, unless they start it. */
  const askText = (q: QuizQuestion) => {
    const name = pickLang(q.subjectEn, q.subjectVi) ?? '';
    const key = `ask.${q.type}`;
    const startsWithName = t(key, { name: '\u0001', place: q.place ?? '' }).startsWith('\u0001');
    const shown = SPECIES_QUESTIONS.has(q.type) && !startsWithName ? nameInSentence(name, lang) : name;
    return t(key, { name: shown, place: q.place ?? '' });
  };
  const answerLabel = (r: QuizResult) => pickLang(r.answerLabelEn, r.answerLabelVi) ?? t(`speciesType.${r.answer}`);
  const fact = result ? (lang.startsWith('vi') ? result.factVi : result.factEn) : null;

  const optionState = (o: QuizOption): 'idle' | 'correct' | 'wrong' | 'dim' => {
    if (!result) return 'idle';
    if (o.value === result.answer) return 'correct';
    return o.value === chosen ? 'wrong' : 'dim';
  };

  const handleClose = () => {
    stopMaiVoice();
    playUiSound('click', 0.3);
    onClose();
  };

  const renderHeader = (titleText: string, extra?: React.ReactNode) => (
    <div className="mq-header">
      <div className="mq-nameplate min-w-0">
        <BookOpen className="h-4 w-4 shrink-0" strokeWidth={2.6} aria-hidden="true" />
        <h2 className="truncate font-display text-sm font-black uppercase tracking-wider leading-normal sm:text-base">
          {titleText}
        </h2>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {extra}
        <button
          type="button"
          onClick={handleClose}
          aria-label={t('close')}
          title={t('close')}
          className="mq-close-btn focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
        >
          <X className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('title')}
      className="mq-root pft-essential fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#071530]/78 font-sans backdrop-blur-sm"
    >
      <div className="m-auto w-full max-w-2xl px-3 py-8 sm:px-5 sm:py-10">
        {(phase === 'loading' || phase === 'error') && (
          <div className="mq-folio mx-auto max-w-md">
            <QuizFolioFrame />
            {renderHeader(t('title'))}
            <div className="relative z-[2] mq-well flex flex-col items-center gap-3 py-6 text-center">
              {phase === 'error' ? (
                <>
                  <p className="text-sm font-bold">{t('loadError')}</p>
                  <button
                    type="button"
                    onClick={() => void loadDeck()}
                    className="mq-cta-btn max-w-[200px]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>{t('retry')}</span>
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-2.5" role="status">
                  <Sparkles className="h-7 w-7 animate-pulse text-amber-500" aria-hidden="true" />
                  <p className="font-display text-base font-extrabold">{t('loading')}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {phase === 'locked' && deck && (
          <div className="mq-folio">
            <QuizFolioFrame />
            {renderHeader(t('locked.title'))}
            <div className="relative z-[2] flex flex-col gap-3.5">
              <div className="mq-hero-lead">
                <span className="mq-mai-locket" aria-hidden="true">
                  <img src={MAI_CHIBI.smile} alt="" className="h-14 w-14 scale-110 object-contain" />
                </span>
                <p className="text-sm font-semibold leading-relaxed">
                  {t('locked.body', { min: deck.overview.minItems, count: deck.overview.learned })}
                </p>
              </div>
              <BrassMasteryGauge
                value={deck.overview.learned}
                max={deck.overview.minItems}
                label={t('locked.progress', { count: deck.overview.learned, min: deck.overview.minItems })}
              />
              <button
                type="button"
                onClick={() => {
                  playSfx('whoosh', 0.4);
                  onExplore();
                }}
                className="mq-cta-btn"
              >
                <Compass className="h-5 w-5" aria-hidden="true" />
                <span>{t('locked.explore')}</span>
              </button>
            </div>
          </div>
        )}

        {phase === 'intro' && deck && (
          <div className="mq-folio">
            <QuizFolioFrame />
            {renderHeader(t('title'))}

            <div className="relative z-[2] flex flex-col gap-3.5">
              {/* 1. Expressive Mai Locket & Storybook Welcome Lead */}
              <div className="mq-hero-lead">
                <span className="mq-mai-locket" aria-hidden="true">
                  <img src={MAI_CHIBI.starry} alt="" className="h-14 w-14 scale-110 object-contain" />
                </span>
                <p className="min-w-0 flex-1 text-sm font-bold leading-relaxed sm:text-[15px]">
                  {t('intro.lead')}
                </p>
              </div>

              {/* 2. Discovery Breakdown: Learned Header + 3 Visual Stat Tiles */}
              <div className="mq-well space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-base font-black text-[var(--mq-ink)]">
                    {t('intro.learned', { count: deck.overview.learned })}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-extrabold text-[var(--mq-ink-muted)]">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                    <span>{t('progress', { n: total, total })}</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <div className="mq-stat-tile">
                    <DiscoveryStatIcon kind="landmarks" />
                    <span className="min-w-0 text-xs font-extrabold leading-snug text-[var(--mq-ink)]">
                      {t('intro.landmarks', { count: deck.overview.landmarks })}
                    </span>
                  </div>
                  <div className="mq-stat-tile">
                    <DiscoveryStatIcon kind="wonders" />
                    <span className="min-w-0 text-xs font-extrabold leading-snug text-[var(--mq-ink)]">
                      {t('intro.wonders', { count: deck.overview.wonders })}
                    </span>
                  </div>
                  <div className="mq-stat-tile">
                    <DiscoveryStatIcon kind="species" />
                    <span className="min-w-0 text-xs font-extrabold leading-snug text-[var(--mq-ink)]">
                      {t('intro.species', { count: deck.overview.species })}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Sculpted 5-Paw Mastery Rule Card */}
              <div className="mq-well flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <div className="shrink-0">
                  <PawMasteryRow
                    level={3}
                    label={t('levelLabel', { level: 3, max: MAX_LEVEL })}
                    size={22}
                  />
                </div>
                <p className="text-xs font-bold leading-relaxed text-[var(--mq-ink-muted)] sm:text-sm">
                  {t('intro.levels')}
                </p>
              </div>

              {/* 4. Calibrated Brass Mastery Progress Gauge */}
              <BrassMasteryGauge
                value={deck.overview.mastered}
                max={deck.overview.learned}
                label={t('mastered', { mastered: deck.overview.mastered, learned: deck.overview.learned })}
              />

              {/* 5. Visual Daily Reward Quota Strip */}
              <div className="mq-reward-strip">
                <p className="min-w-0 flex-1 text-xs font-extrabold leading-snug text-[var(--mq-ink)] sm:text-sm">
                  {deck.overview.rewardedQuizzesLeft > 0
                    ? t('intro.rewardsLeft', { count: deck.overview.rewardedQuizzesLeft })
                    : t('intro.practice')}
                </p>
                {deck.overview.rewardedQuizzesLeft > 0 && (
                  <span className="flex shrink-0 items-center gap-1" aria-hidden="true">
                    {Array.from({ length: Math.min(5, deck.overview.rewardedQuizzesLeft) }, (_, i) => (
                      <GameIcon key={i} name="pawCoin" size={20} />
                    ))}
                  </span>
                )}
              </div>

              {/* 6. Hero Expedition Start CTA */}
              <button
                type="button"
                onClick={() => {
                  playSfx('bookOpen', 0.45);
                  setPhase('question');
                }}
                className="mq-cta-btn focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
              >
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                <span>{t('intro.start', { count: total })}</span>
              </button>
            </div>
          </div>
        )}

        {(phase === 'question' || phase === 'saving') && question && (
          <div key={index} className="mq-folio">
            <QuizFolioFrame />
            {renderHeader(
              t('progress', { n: index + 1, total }),
              <PawMasteryRow
                level={question.level}
                label={t('levelLabel', { level: question.level, max: MAX_LEVEL })}
                size={19}
              />,
            )}

            <div className="relative z-[2] flex flex-col gap-3">
              {/* Segmented Question Step Trail */}
              <div aria-hidden="true" className="flex items-center gap-1.5 px-0.5">
                {Array.from({ length: total }, (_, i) => (
                  <span
                    key={i}
                    className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                      i < index
                        ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.55)]'
                        : i === index
                          ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.65)]'
                          : 'bg-[var(--mq-socket-bg)]'
                    }`}
                  />
                ))}
              </div>

              {question.imageUrl && (
                <figure>
                  {question.kind === 'SPECIES' ? (
                    <div className="mq-photo-frame mx-auto flex h-36 w-36 items-center justify-center bg-white/95 p-2.5">
                      <img src={question.imageUrl} alt="" className="max-h-full max-w-full object-contain" />
                    </div>
                  ) : (
                    <div className="mq-photo-frame h-44 w-full sm:h-52">
                      <img src={question.imageUrl} alt="" className="h-full w-full object-cover" />
                    </div>
                  )}
                  {question.imageLicense && (
                    <figcaption className="mt-1 px-1 text-xs leading-snug text-[var(--mq-ink-muted)]">
                      <a
                        href={question.imagePageUrl ?? undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-2 hover:underline"
                      >
                        {question.imageArtist
                          ? t('photoCredit', { artist: question.imageArtist, license: question.imageLicense })
                          : t('photoCreditNoArtist', { license: question.imageLicense })}
                      </a>
                    </figcaption>
                  )}
                </figure>
              )}

              <h3 className="px-1 font-display text-lg font-extrabold leading-snug text-[var(--mq-ink)] sm:text-xl">
                {askText(question)}
              </h3>

              {question.promptEn && (
                <div className="mq-well text-sm font-semibold italic leading-relaxed text-[var(--mq-ink-muted)]">
                  “{pickLang(question.promptEn, question.promptVi)}”
                </div>
              )}

              {/* Tactile A / B / C / D Answer Plaques */}
              <div className="grid gap-2.5 sm:grid-cols-2" role="group" aria-label={t('optionsLabel')}>
                {question.options.map((o, optIdx) => {
                  const state = optionState(o);
                  return (
                    <button
                      key={o.value}
                      type="button"
                      data-state={state}
                      disabled={!!result || busy}
                      aria-pressed={chosen === o.value}
                      onClick={() => {
                        if (!result) playUiSound('click', 0.35);
                        void pick(o);
                      }}
                      className="mq-option-btn focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                    >
                      <span className="mq-option-letter" aria-hidden="true">
                        {LETTERS[optIdx] ?? optIdx + 1}
                      </span>
                      <span className="min-w-0 flex-1">{optionLabel(o)}</span>
                      {result && o.value === result.answer && <GameIcon name="checked" size={20} />}
                      {result && o.value === chosen && o.value !== result.answer && <GameIcon name="crossed" size={20} />}
                    </button>
                  );
                })}
              </div>

              {result && (
                <div className="flex flex-col gap-3 pt-1">
                  <div
                    role="status"
                    className={`flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-2 text-center font-display text-base font-extrabold ${
                      result.correct
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-900'
                        : 'border-rose-400 bg-rose-500/12 text-rose-900'
                    }`}
                  >
                    <GameIcon name={result.correct ? 'checked' : 'crossed'} size={22} />
                    <span>
                      {result.correct ? t('feedback.right') : t('feedback.wrong', { answer: answerLabel(result) })}
                    </span>
                  </div>

                  {fact && (
                    <div className="mq-well flex items-start gap-2.5 text-sm leading-relaxed">
                      <img
                        src={result.correct ? MAI_CHIBI.cheer : MAI_CHIBI.cozy}
                        alt=""
                        aria-hidden="true"
                        className="h-10 w-10 shrink-0 object-contain"
                      />
                      <p className="min-w-0 flex-1 font-semibold">
                        <span className="font-black">{t('feedback.remember')} </span>
                        {fact}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          if (isReadingFact) {
                            stopMaiVoice();
                            return;
                          }
                          speakAsMai(fact, {
                            emotion: result.correct ? 'cheer' : 'cozy',
                            langHint: lang,
                            sourceId: 'memory-quiz',
                            force: true,
                          });
                        }}
                        aria-pressed={isReadingFact}
                        aria-label={isReadingFact ? tNpc('stopVoice') : tNpc('listenFact')}
                        title={isReadingFact ? tNpc('stopVoice') : tNpc('listenFact')}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--mq-card-border)] bg-white/75 text-[var(--mq-ink)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                      >
                        <AudioLines className={`h-4 w-4 ${isReadingFact ? 'animate-pulse text-amber-600' : ''}`} aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={phase === 'saving'}
                    onClick={() => void next()}
                    className="mq-cta-btn focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                  >
                    <span>{index + 1 < total ? t('next') : t('results')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {phase === 'summary' && summary && (
          <div className="mq-folio">
            <QuizFolioFrame />
            {renderHeader(t('summary.title'))}

            <div className="relative z-[2] flex flex-col gap-3.5">
              <div className="mq-well flex flex-col items-center py-3">
                <ResultMedal
                  score={summary.correct}
                  max={summary.total}
                  label={t('summary.score', { correct: summary.correct, total: summary.total })}
                />
              </div>

              <ul className="flex flex-col gap-1.5">
                {summary.rounds.map((r) => {
                  const up = r.levelAfter > r.levelBefore;
                  return (
                    <li
                      key={`${r.result.kind}:${r.result.ref}`}
                      className="mq-well flex items-center justify-between gap-2 py-2 text-sm"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <GameIcon name={r.result.correct ? 'checked' : 'crossed'} size={20} />
                        <span className="truncate font-extrabold">{localized(lang, r.nameVi, r.nameEn)}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5">
                        <PawMasteryRow
                          level={r.levelAfter}
                          label={t('levelLabel', { level: r.levelAfter, max: MAX_LEVEL })}
                          size={16}
                        />
                        {up && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-black text-emerald-700">
                            {t('summary.levelUp')}
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {summary.xpAwarded > 0 ? (
                <p
                  role="status"
                  className="flex items-center justify-center gap-4 rounded-xl border-2 border-amber-500 bg-gradient-to-r from-[#fef08a] via-[#facc15] to-[#f59e0b] px-4 py-2.5 font-display text-base font-black text-[#451a03] shadow-md"
                >
                  <span>+{summary.xpAwarded} XP</span>
                  {summary.coinsAwarded > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <GameIcon name="pawCoin" size={22} />+{summary.coinsAwarded}
                    </span>
                  )}
                </p>
              ) : (
                <p className="text-center text-xs font-bold text-[var(--mq-ink-muted)]">
                  {summary.rewardCapped ? t('summary.capped') : t('summary.noneRight')}
                </p>
              )}

              {summary.newStickers?.length > 0 && (
                <div role="status" className="mq-well text-center">
                  <p className="font-display text-sm font-black text-[var(--mq-ink)]">
                    {t('summary.newStickers', { count: summary.newStickers.length })}
                  </p>
                  <ul className="mt-2 flex flex-wrap justify-center gap-2.5">
                    {summary.newStickers.map((s) => (
                      <li key={`${s.kind}:${s.ref}`} className="flex w-16 flex-col items-center gap-1">
                        <span className="block h-14 w-14 overflow-hidden rounded-full border-2 border-[var(--mq-brass-mid)] bg-white p-0.5 shadow-md">
                          {s.imageUrl ? (
                            <img src={s.imageUrl} alt="" className="h-full w-full rounded-full object-cover" />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center rounded-full bg-amber-200 text-2xl">
                              ★
                            </span>
                          )}
                        </span>
                        <span className="line-clamp-2 text-xs font-bold leading-tight">
                          {localized(lang, s.nameVi, s.nameEn)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <BrassMasteryGauge
                value={summary.overview.mastered}
                max={summary.overview.learned}
                label={t('mastered', { mastered: summary.overview.mastered, learned: summary.overview.learned })}
              />

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleClose}
                  className="mq-secondary-btn focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                >
                  {t('summary.back')}
                </button>
                <button
                  type="button"
                  onClick={() => void loadDeck()}
                  className="mq-cta-btn focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{t('summary.again')}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
