import { useContext, useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import GameIcon from '../HUD/skin/GameIcon';
import GameIconButton from '../HUD/skin/GameIconButton';
import { MAI_CHIBI } from '../HUD/skin/uiSkin';
import type { ChoiceQuestion, MapQuestion, MatchQuestion, OrderQuestion, Question } from '../../config/lessons';
import { playSfx, playUiSound } from '../../utils/uiSound';
import {
  BrassGlobeSvg,
  StarGemSvg,
  StarTreasureChestSvg,
  StreakFlameSvg,
} from './lab/LessonQuestArt';
import { LessonGlobeContext } from './LessonGlobeContext';
import { RichText } from './RichText';

type Status = 'open' | 'wrong' | 'right';

/** One question's progress: `misses` counts wrong tries (a first-try answer scores). */
interface Answer {
  status: Status;
  misses: number;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const CHEST_SPARKS: ReadonlyArray<{ dx: string; dy: string }> = [
  { dx: '-28px', dy: '-26px' },
  { dx: '28px', dy: '-24px' },
  { dx: '-34px', dy: '2px' },
  { dx: '34px', dy: '4px' },
  { dx: '-16px', dy: '-34px' },
  { dx: '18px', dy: '-32px' },
];

/** Same shuffle every time for a given id (so the list doesn't jump on re-render), never already solved. */
function stableShuffle<T>(list: readonly T[], seed: string): T[] {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.every((v, i) => v === list[i]) && out.length > 1) out.push(out.shift() as T);
  return out;
}

type QuestionProps<Q extends Question> = {
  q: Q;
  base: string;
  answer: Answer;
  onResult: (right: boolean) => void;
};

/** Live Mai RPG Dialogue Feedback Strip after answering. */
function MaiFeedback({
  base,
  answer,
  hasNext,
  onNext,
}: {
  base: string;
  answer: Answer;
  hasNext: boolean;
  onNext: () => void;
}) {
  const { t } = useTranslation('learn');
  if (answer.status === 'open') return null;
  const right = answer.status === 'right';
  const maiSrc = right
    ? answer.misses === 0
      ? MAI_CHIBI.starry
      : MAI_CHIBI.cheer
    : MAI_CHIBI.cozy;

  return (
    <div
      role="status"
      className={`lq-card-in flex flex-col gap-2 rounded-2xl border-2 p-2.5 sm:flex-row sm:items-center ${
        right
          ? 'border-emerald-700 bg-emerald-50/95 text-emerald-950'
          : 'border-amber-600 bg-amber-50/95 text-amber-950'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 shadow-sm ${
            right ? 'border-emerald-700 bg-emerald-100' : 'border-amber-600 bg-amber-100'
          }`}
        >
          <img
            src={maiSrc}
            alt=""
            aria-hidden="true"
            className={`h-10 w-10 object-contain ${right ? 'lq-mai-hop' : ''}`}
          />
        </div>
        <div className="min-w-0 flex-1 text-sm leading-snug">
          <p className="font-display font-extrabold">
            {right ? t('check.right') : t('check.wrong')}
          </p>
          <p className="mt-0.5 text-sm leading-snug">{t(`${base}.explain`)}</p>
        </div>
      </div>

      {right && hasNext && (
        <button
          type="button"
          onClick={() => {
            playUiSound('click');
            onNext();
          }}
          className="lq-btn lq-btn-emerald shrink-0 sm:ml-auto"
        >
          <span>{t('check.nextQuestion')}</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function Choice({ q, base, answer, onResult }: QuestionProps<ChoiceQuestion>) {
  const { t } = useTranslation('learn');
  const [missed, setMissed] = useState<string[]>([]);
  const [shakeOpt, setShakeOpt] = useState<string | null>(null);
  const isTF = q.options.length === 2 && q.options.includes('true');
  const label = (o: string) => (isTF ? t(`check.${o}`) : t(`${base}.options.${o}`));

  return (
    <div className="grid gap-2.5 sm:grid-cols-2" role="group" aria-label={t(`${base}.prompt`)}>
      {q.options.map((o, idx) => {
        const right = answer.status === 'right' && o === q.answer;
        const wrong = missed.includes(o);
        const state = right ? 'right' : wrong ? 'wrong' : 'open';
        const badgeChar = isTF ? (o === 'true' ? '✓' : '✕') : CHOICE_LETTERS[idx] ?? String(idx + 1);

        return (
          <button
            key={o}
            type="button"
            data-state={state}
            aria-disabled={answer.status === 'right' || wrong}
            aria-pressed={right || wrong}
            onClick={() => {
              if (answer.status === 'right' || wrong) return;
              if (o === q.answer) {
                onResult(true);
              } else {
                setMissed((m) => [...m, o]);
                setShakeOpt(o);
                window.setTimeout(() => setShakeOpt((cur) => (cur === o ? null : cur)), 380);
                onResult(false);
              }
            }}
            className={`lq-choice-btn ${shakeOpt === o ? 'lq-wrong-shake' : ''}`}
          >
            <span
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-black ${
                right
                  ? 'border-emerald-800 bg-emerald-600 text-white'
                  : wrong
                    ? 'border-red-800 bg-red-600 text-white'
                    : 'border-[#8a5c1d] bg-[#fef3c7] text-[#5c3406]'
              }`}
            >
              {right ? '✓' : wrong ? '✕' : badgeChar}
            </span>
            <span className="min-w-0 flex-1">{label(o)}</span>
          </button>
        );
      })}
    </div>
  );
}

function Match({ q, base, answer, onResult }: QuestionProps<MatchQuestion>) {
  const { t } = useTranslation('learn');
  const items = useMemo(() => stableShuffle(q.pairs, q.id), [q]);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const done = answer.status === 'right';
  const allPicked = q.pairs.every((p) => picked[p.item]);

  return (
    <div className="flex flex-col gap-2.5">
      {items.map((p) => {
        const id = `${base}-${p.item}`;
        const mark = checked ? (picked[p.item] === p.answer ? 'right' : 'wrong') : null;
        return (
          <div
            key={p.item}
            className="flex flex-wrap items-center gap-2 rounded-xl border border-[#cfa766] bg-[#fffef9] px-3 py-2 shadow-sm"
          >
            <label htmlFor={id} className="min-w-[7rem] flex-1 text-sm font-extrabold text-[#2c1706]">
              {t(`${base}.items.${p.item}`)}
            </label>
            <select
              id={id}
              value={picked[p.item] ?? ''}
              disabled={done}
              aria-label={t('check.matchLabel', { item: t(`${base}.items.${p.item}`) })}
              onChange={(e) => {
                setPicked((s) => ({ ...s, [p.item]: e.target.value }));
                setChecked(false);
              }}
              className={`min-h-[44px] flex-1 rounded-xl border-2 bg-[#fffdf5] px-2.5 text-sm font-bold text-[#2c1706] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80 ${
                mark === 'right'
                  ? 'border-emerald-600 bg-emerald-50'
                  : mark === 'wrong'
                    ? 'border-red-600 bg-red-50'
                    : 'border-[#b88a44]'
              }`}
            >
              <option value="" disabled>
                {t('check.choose')}
              </option>
              {q.choices.map((c) => (
                <option key={c} value={c}>
                  {t(`${base}.choices.${c}`)}
                </option>
              ))}
            </select>
            {mark && <GameIcon name={mark === 'right' ? 'checked' : 'crossed'} size={20} />}
          </div>
        );
      })}
      {!done && (
        <button
          type="button"
          disabled={!allPicked}
          onClick={() => {
            setChecked(true);
            onResult(q.pairs.every((p) => picked[p.item] === p.answer));
          }}
          className="lq-btn lq-btn-amber self-start"
        >
          {t('check.check')}
        </button>
      )}
    </div>
  );
}

function Order({ q, base, answer, onResult }: QuestionProps<OrderQuestion>) {
  const { t } = useTranslation('learn');
  const [order, setOrder] = useState(() => stableShuffle(q.steps, q.id));
  const done = answer.status === 'right';
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
    playSfx('swipe', 0.25);
  };

  return (
    <div className="flex flex-col gap-2">
      {!done && <p className="text-xs font-bold text-[#653e14]">{t('check.orderHint')}</p>}
      <ol className="flex flex-col gap-2">
        {order.map((s, i) => {
          const text = t(`${base}.steps.${s}`);
          return (
            <li
              key={s}
              className={`flex items-center gap-2.5 rounded-xl border-2 px-2.5 py-1.5 text-sm font-bold transition ${
                done
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                  : 'border-[#c49752] bg-[#fffdf7] text-[#2c1706] shadow-sm'
              }`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#5c3406] bg-gradient-to-b from-[#fce5a2] to-[#d99b2e] text-xs font-black text-[#341b04]">
                {i + 1}
              </span>
              <span className="flex-1 leading-snug">{text}</span>
              {!done && (
                <span className="flex shrink-0 gap-1">
                  <GameIconButton
                    label={t('check.moveUp', { step: text })}
                    sprite="arrowUp"
                    size={36}
                    color="grey"
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  />
                  <GameIconButton
                    label={t('check.moveDown', { step: text })}
                    sprite="arrowDown"
                    size={36}
                    color="grey"
                    disabled={i === order.length - 1}
                    onClick={() => move(i, 1)}
                  />
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {!done && (
        <button
          type="button"
          onClick={() => onResult(order.every((s, i) => s === q.steps[i]))}
          className="lq-btn lq-btn-amber self-start"
        >
          {t('check.check')}
        </button>
      )}
    </div>
  );
}

/** Find it on the globe: the lesson steps aside and the player taps the 3D globe (each tap counts). */
function MapQ({ q, base, answer, onResult, lessonId }: QuestionProps<MapQuestion> & { lessonId: string }) {
  const { t } = useTranslation('learn');
  const { askOnMap } = useContext(LessonGlobeContext);
  const done = answer.status === 'right';
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => askOnMap({ lessonId, question: q, base, onAnswer: onResult })}
        className={`lq-btn self-start ${done ? 'lq-btn-emerald' : 'lq-btn-cobalt'}`}
      >
        <BrassGlobeSvg size={20} />
        <span>{done ? t('globe.answered') : t('globe.answerOnGlobe')}</span>
      </button>
      {!done && <p className="text-xs font-bold text-[#653e14]">{t('globe.answerHint')}</p>}
    </div>
  );
}

type Props = {
  lessonId: string;
  questions: Question[];
  challenge: Question;
  /** Called whenever progress changes: done once every answer is right; score = right on the first try. */
  onProgress: (state: { done: boolean; score: number; total: number }) => void;
};

/**
 * RPG Star Treasure Chest Quick Check:
 *   - 1 question per stage so kids never face a scary exam wall
 *   - Animated Star Treasure Chest collecting golden stars + combo streak flame
 *   - Clickable numbered brass question gems so kids can freely inspect any question
 *   - Live Mai dialogue reaction after every try; retries always allowed
 */
export default function QuickCheck({ lessonId, questions, challenge, onProgress }: Props) {
  const { t } = useTranslation('learn');
  const all = useMemo(
    () => [
      ...questions.map((q) => ({ q, base: `lessons.${lessonId}.questions.${q.id}`, challenge: false })),
      { q: challenge, base: `lessons.${lessonId}.challenge.${challenge.id}`, challenge: true },
    ],
    [lessonId, questions, challenge]
  );

  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [activeIdx, setActiveIdx] = useState(0);
  const [chestPulseKey, setChestPulseKey] = useState(0);
  const [streak, setStreak] = useState(0);

  const answerOf = (base: string): Answer => answers[base] ?? { status: 'open', misses: 0 };

  const rightCount = all.filter((x) => answers[x.base]?.status === 'right').length;
  const score = all.filter((x) => answers[x.base]?.status === 'right' && answers[x.base].misses === 0).length;

  useEffect(() => {
    onProgress({ done: rightCount === all.length, score, total: all.length });
  }, [rightCount, score, all.length, onProgress]);

  const safeIdx = Math.min(activeIdx, all.length - 1);
  const current = all[safeIdx];
  const currentAnswer = answerOf(current.base);

  const nextUnansweredIdx = useMemo(() => {
    for (let offset = 1; offset < all.length; offset++) {
      const idx = (safeIdx + offset) % all.length;
      if (answers[all[idx].base]?.status !== 'right') return idx;
    }
    return -1;
  }, [all, answers, safeIdx]);

  const result = (base: string, right: boolean) => {
    playSfx(right ? 'correct' : 'wrong', right ? 0.5 : 0.3);
    if (right) {
      setChestPulseKey((k) => k + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
    setAnswers((a) => {
      const prev = a[base] ?? { status: 'open', misses: 0 };
      return {
        ...a,
        [base]: { status: right ? 'right' : 'wrong', misses: prev.misses + (right ? 0 : 1) },
      };
    });
  };

  const qProps = {
    base: current.base,
    answer: currentAnswer,
    onResult: (right: boolean) => result(current.base, right),
  };

  return (
    <div className="flex flex-col gap-3">
      {/* ── Star Treasure Chest HUD ── */}
      <div className="lq-chest-hud">
        <div className="relative flex shrink-0 items-center justify-center">
          <StarTreasureChestSvg open={rightCount === all.length} stars={rightCount} size={56} pulseKey={chestPulseKey} />
          {chestPulseKey > 0 && (
            <span key={chestPulseKey} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2">
              {CHEST_SPARKS.map((v, idx) => (
                <span
                  key={idx}
                  className="lq-splash-dot"
                  style={{ '--dx': v.dx, '--dy': v.dy, background: idx % 2 === 0 ? '#fde047' : '#38bdf8' } as CSSProperties}
                />
              ))}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-xs font-extrabold uppercase tracking-wider text-amber-200">
              {rightCount === all.length
                ? t('check.chestReady')
                : t('check.chestStars', { earned: rightCount, total: all.length })}
            </span>
            {streak >= 2 && (
              <span className="lq-star-pop inline-flex items-center gap-1 rounded-full border border-orange-400/70 bg-orange-950/90 px-2.5 py-0.5 text-xs font-black text-amber-200">
                <StreakFlameSvg size={15} />
                {t('check.streak', { count: streak })}
              </span>
            )}
          </div>

          {/* Clickable Brass Question Gems */}
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label={t('check.lead')}>
            {all.map((item, i) => {
              const solved = answers[item.base]?.status === 'right';
              const active = i === safeIdx;
              return (
                <button
                  key={item.base}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    playUiSound('click');
                    setActiveIdx(i);
                  }}
                  className={`flex h-8 min-w-[32px] items-center justify-center gap-1 rounded-full border-2 px-2 text-xs font-black transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                    active
                      ? 'scale-105 border-amber-300 bg-gradient-to-b from-amber-200 to-amber-500 text-[#341b04] shadow'
                      : solved
                        ? 'border-emerald-400 bg-emerald-900/80 text-emerald-100'
                        : 'border-amber-200/35 bg-white/10 text-amber-100 hover:bg-white/20'
                  }`}
                >
                  {solved ? (
                    <StarGemSvg lit size={16} />
                  ) : (
                    <span>{item.challenge ? '★' : i + 1}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Active Single-Question RPG Stage ── */}
      <section
        key={current.base}
        aria-labelledby={`${current.base}-prompt`}
        className={`lq-card-in flex flex-col gap-3 rounded-2xl border-2 p-3.5 shadow-sm ${
          current.challenge
            ? 'border-amber-500 bg-gradient-to-b from-[#fffbeb] to-[#fef3c7]'
            : 'border-[#b98a42] bg-gradient-to-b from-[#fffef9] to-[#f8ecd2]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-display text-xs font-extrabold uppercase tracking-wider ${
              current.challenge
                ? 'border-amber-700 bg-amber-600 text-white'
                : 'border-[#8a5c1d] bg-[#fef3c7] text-[#5c3406]'
            }`}
          >
            {current.challenge
              ? `★ ${t('check.challenge')}`
              : t('check.questionOf', { n: safeIdx + 1, total: all.length })}
          </span>
          {rightCount < all.length && (
            <span className="text-xs font-bold text-[#653e14]">
              {t('check.remaining', { count: all.length - rightCount })}
            </span>
          )}
        </div>

        <h3 id={`${current.base}-prompt`} className="font-display text-base font-extrabold leading-snug text-[#2c1706] sm:text-lg">
          <RichText text={t(`${current.base}.prompt`)} />
        </h3>

        {current.q.kind === 'choice' && <Choice q={current.q} {...qProps} />}
        {current.q.kind === 'match' && <Match q={current.q} {...qProps} />}
        {current.q.kind === 'order' && <Order q={current.q} {...qProps} />}
        {current.q.kind === 'map' && <MapQ q={current.q} lessonId={lessonId} {...qProps} />}

        <MaiFeedback
          base={current.base}
          answer={currentAnswer}
          hasNext={nextUnansweredIdx >= 0}
          onNext={() => setActiveIdx(nextUnansweredIdx)}
        />
      </section>
    </div>
  );
}
