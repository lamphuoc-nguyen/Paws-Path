import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GamePanel, { GameWell } from '../HUD/skin/GamePanel';
import GameButton from '../HUD/skin/GameButton';
import GameIcon from '../HUD/skin/GameIcon';
import GameIconButton from '../HUD/skin/GameIconButton';
import SkinFrame from '../HUD/skin/SkinFrame';
import type { GameColor } from '../HUD/skin/uiSkin';
import { useToast } from '../ui/Toast';
import MemoryMeter from './MemoryMeter';
import { ResultMedal, ResultRibbon } from './ResultRibbons';
import { localized } from '../../services/landmarkApi';
import { MAX_LEVEL, quizApi } from '../../services/quizApi';
import type { QuizAnswer, QuizDeck, QuizFinishResult, QuizOption, QuizQuestion, QuizResult } from '../../services/quizApi';
import type { ProgressResponse } from '../../services/progressApi';
import { playSfx } from '../../utils/uiSound';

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

/** The item's memory level as a row of paws (0-5). */
function MemoryLevel({ level, label, size = 16 }: { level: number; label: string; size?: number }) {
  return (
    <span role="img" aria-label={label} title={label} className="inline-flex items-center gap-0.5">
      {Array.from({ length: MAX_LEVEL }, (_, i) => (
        <GameIcon key={i} name="paw" size={size} className={i < level ? '' : 'opacity-25 grayscale'} />
      ))}
    </span>
  );
}

/**
 * Memory Quiz: multiple-choice questions about what the player has already learned (stamped
 * landmarks, found wonders, species and minerals from their discovery book). Each item has a memory
 * level: right answers raise it and the next question about it gets harder. Answers are checked
 * by the server, which also picks the items that need practice.
 */
export default function MemoryQuiz({ open, onClose, onExplore, onProgress }: Props) {
  const { t, i18n } = useTranslation('quiz');
  const lang = i18n.language;
  const toast = useToast();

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
  const optionColor = (o: QuizOption): GameColor => {
    if (!result) return chosen === o.value ? 'yellow' : 'blue';
    if (o.value === result.answer) return 'green';
    return o.value === chosen ? 'red' : 'grey';
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={t('title')} className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#0b2545]/75 font-sans text-[#2b2f45] backdrop-blur-sm">
      <GameIconButton label={t('close')} sprite="close" onClick={onClose} className="fixed right-2 top-2 z-10 sm:right-4 sm:top-4" />

      <div className="m-auto w-full max-w-xl px-3 py-14 sm:px-4">
        {(phase === 'loading' || phase === 'error') && (
          <GameWell className="mx-auto w-fit px-4 py-3 text-sm font-bold">
            {phase === 'error' ? (
              <span className="flex flex-col items-center gap-2">
                {t('loadError')}
                <GameButton size="sm" color="blue" onClick={() => void loadDeck()}>{t('retry')}</GameButton>
              </span>
            ) : (
              <span role="status">{t('loading')}</span>
            )}
          </GameWell>
        )}

        {phase === 'locked' && deck && (
          <GamePanel title={t('locked.title')} headerColor="yellow" bodyClassName="flex flex-col gap-3" className="motion-safe:animate-pop-in">
            <p className="text-sm leading-snug">{t('locked.body', { min: deck.overview.minItems, count: deck.overview.learned })}</p>
            <MemoryMeter value={deck.overview.learned} max={deck.overview.minItems} label={t('locked.progress', { count: deck.overview.learned, min: deck.overview.minItems })} />
            <GameButton color="green" size="lg" className="w-full" onClick={onExplore}>{t('locked.explore')}</GameButton>
          </GamePanel>
        )}

        {phase === 'intro' && deck && (
          <GamePanel title={t('title')} headerColor="yellow" bodyClassName="flex flex-col gap-3" className="motion-safe:animate-pop-in">
            <div className="flex items-center gap-3">
              <GameIcon name="book" size={48} />
              <p className="text-sm leading-snug">{t('intro.lead')}</p>
            </div>
            <GameWell className="flex flex-col gap-1 px-3 py-2 text-sm">
              <span className="font-black">{t('intro.learned', { count: deck.overview.learned })}</span>
              <span className="text-xs text-[#4a4f68]">
                {[
                  t('intro.landmarks', { count: deck.overview.landmarks }),
                  t('intro.wonders', { count: deck.overview.wonders }),
                  t('intro.species', { count: deck.overview.species }),
                ].join(' · ')}
              </span>
            </GameWell>
            <GameWell className="flex items-start gap-2 px-3 py-2 text-xs leading-snug">
              <MemoryLevel level={3} label={t('levelLabel', { level: 3, max: MAX_LEVEL })} size={14} />
              <span>{t('intro.levels')}</span>
            </GameWell>
            <MemoryMeter
              value={deck.overview.mastered}
              max={deck.overview.learned}
              label={t('mastered', { mastered: deck.overview.mastered, learned: deck.overview.learned })}
            />
            <p className="text-xs font-semibold text-[#4a4f68]">
              {deck.overview.rewardedQuizzesLeft > 0
                ? t('intro.rewardsLeft', { count: deck.overview.rewardedQuizzesLeft })
                : t('intro.practice')}
            </p>
            <GameButton color="green" size="lg" className="w-full" onClick={() => { playSfx('bookOpen', 0.4); setPhase('question'); }}>
              {t('intro.start', { count: total })}
            </GameButton>
          </GamePanel>
        )}

        {(phase === 'question' || phase === 'saving') && question && (
          <GamePanel
            key={index /* each question starts fresh */}
            title={t('progress', { n: index + 1, total })}
            headerColor={!result ? 'blue' : result.correct ? 'green' : 'yellow'}
            headerExtra={<MemoryLevel level={question.level} label={t('levelLabel', { level: question.level, max: MAX_LEVEL })} />}
            bodyClassName="flex flex-col gap-3"
            className="motion-safe:animate-pop-in"
          >
            {question.imageUrl && (
              <figure>
                {question.kind === 'SPECIES' ? (
                  <SkinFrame skin="field" className="mx-auto flex h-32 w-32 items-center justify-center p-2">
                    <img src={question.imageUrl} alt="" className="max-h-full max-w-full object-contain" />
                  </SkinFrame>
                ) : (
                  <SkinFrame skin="portrait" className="h-40 w-full overflow-hidden bg-[#2b2f45] sm:h-52">
                    <img src={question.imageUrl} alt="" className="h-full w-full object-cover" />
                  </SkinFrame>
                )}
                {question.imageLicense && (
                  <figcaption className="mt-0.5 px-1 text-[11px] leading-snug text-[#4a4f68]">
                    <a href={question.imagePageUrl ?? undefined} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                      {question.imageArtist
                        ? t('photoCredit', { artist: question.imageArtist, license: question.imageLicense })
                        : t('photoCreditNoArtist', { license: question.imageLicense })}
                    </a>
                  </figcaption>
                )}
              </figure>
            )}

            <h2 className="px-1 text-lg font-black leading-snug sm:text-xl">
              {askText(question)}
            </h2>
            {question.promptEn && (
              <GameWell className="px-3 py-2 text-sm italic leading-snug">
                {pickLang(question.promptEn, question.promptVi)}
              </GameWell>
            )}

            <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label={t('optionsLabel')}>
              {question.options.map((o) => (
                <GameButton
                  key={o.value}
                  color={optionColor(o)}
                  loading={busy && chosen === o.value}
                  aria-disabled={!!result || busy}
                  aria-pressed={chosen === o.value}
                  sound={!result}
                  onClick={() => void pick(o)}
                  className="min-h-[52px] !normal-case !tracking-normal"
                  icon={result && o.value === result.answer ? <GameIcon name="checked" size={20} /> : result && o.value === chosen ? <GameIcon name="crossed" size={20} /> : undefined}
                >
                  {optionLabel(o)}
                </GameButton>
              ))}
            </div>

            {result && (
              <>
                <p role="status" className="text-center text-lg font-black motion-safe:animate-pop-in">
                  {result.correct ? t('feedback.right') : t('feedback.wrong', { answer: answerLabel(result) })}
                </p>
                {fact && (
                  <GameWell className="px-3 py-2 text-sm leading-snug">
                    <span className="font-black">{t('feedback.remember')} </span>
                    {fact}
                  </GameWell>
                )}
                <GameButton color="green" size="lg" className="w-full" loading={phase === 'saving'} onClick={() => void next()}>
                  {index + 1 < total ? t('next') : t('results')}
                </GameButton>
              </>
            )}
          </GamePanel>
        )}

        {phase === 'summary' && summary && (
          <>
          <ResultRibbon title={t('summary.title')} color="green" />
          <GamePanel bodyClassName="flex flex-col gap-3 pt-6" className="motion-safe:animate-pop-in">
            <ResultMedal
              score={summary.correct}
              max={summary.total}
              label={t('summary.score', { correct: summary.correct, total: summary.total })}
            />
            <ul className="flex flex-col gap-1">
              {summary.rounds.map((r) => {
                const up = r.levelAfter > r.levelBefore;
                return (
                  <GameWell as="li" key={`${r.result.kind}:${r.result.ref}`} className="flex items-center justify-between gap-2 px-3 py-1.5 text-sm">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <GameIcon name={r.result.correct ? 'checked' : 'crossed'} size={20} />
                      <span className="truncate font-bold">{localized(lang, r.nameVi, r.nameEn)}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1">
                      <MemoryLevel level={r.levelAfter} label={t('levelLabel', { level: r.levelAfter, max: MAX_LEVEL })} size={14} />
                      {up && <span className="text-[11px] font-black text-[#047857]">{t('summary.levelUp')}</span>}
                    </span>
                  </GameWell>
                );
              })}
            </ul>
            {summary.xpAwarded > 0 ? (
              <p role="status" className="flex items-center justify-center gap-3 rounded-lg bg-gradient-to-r from-[#fde047] to-[#f59e0b] px-3 py-2 text-sm font-black text-[#4a2c00]">
                <span>+{summary.xpAwarded} XP</span>
                {summary.coinsAwarded > 0 && (
                  <span className="inline-flex items-center gap-1"><GameIcon name="pawCoin" size={20} />+{summary.coinsAwarded}</span>
                )}
              </p>
            ) : (
              <p className="text-center text-xs font-semibold text-[#4a4f68]">
                {summary.rewardCapped ? t('summary.capped') : t('summary.noneRight')}
              </p>
            )}
            {summary.newStickers?.length > 0 && (
              <div role="status" className="rounded-xl bg-[#fdf6e3] px-3 py-2 text-center ring-1 ring-[#e7d8b1] motion-safe:animate-pop-in">
                <p className="text-sm font-black text-[#7c4a03]">{t('summary.newStickers', { count: summary.newStickers.length })}</p>
                <ul className="mt-1.5 flex flex-wrap justify-center gap-2">
                  {summary.newStickers.map((s) => (
                    <li key={`${s.kind}:${s.ref}`} className="flex w-16 flex-col items-center gap-0.5">
                      <span className="block h-14 w-14 overflow-hidden rounded-full bg-white p-0.5 shadow-[0_2px_4px_rgba(0,0,0,0.3)] motion-safe:animate-stamp-slam">
                        {s.imageUrl ? (
                          <img src={s.imageUrl} alt="" className="h-full w-full rounded-full object-cover" />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center rounded-full bg-[#fde68a] text-2xl">★</span>
                        )}
                      </span>
                      <span className="line-clamp-2 text-[10px] font-bold leading-tight">{localized(lang, s.nameVi, s.nameEn)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <MemoryMeter
              value={summary.overview.mastered}
              max={summary.overview.learned}
              label={t('mastered', { mastered: summary.overview.mastered, learned: summary.overview.learned })}
            />
            <div className="grid grid-cols-2 gap-2">
              <GameButton color="grey" onClick={onClose}>{t('summary.back')}</GameButton>
              <GameButton color="green" onClick={() => void loadDeck()}>{t('summary.again')}</GameButton>
            </div>
          </GamePanel>
          </>
        )}
      </div>
    </div>
  );
}
