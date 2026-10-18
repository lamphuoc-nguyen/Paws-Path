import { useContext, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../HUD/skin/GameButton';
import GameIcon from '../HUD/skin/GameIcon';
import GameIconButton from '../HUD/skin/GameIconButton';
import { GameWell } from '../HUD/skin/GamePanel';
import type { ChoiceQuestion, MapQuestion, MatchQuestion, OrderQuestion, Question } from '../../config/lessons';
import { playSfx } from '../../utils/uiSound';
import { LessonGlobeContext } from './LessonGlobeContext';
import { RichText } from './RichText';

type Status = 'open' | 'wrong' | 'right';

/** One question's progress: `misses` counts wrong tries (a first-try answer scores). */
interface Answer {
  status: Status;
  misses: number;
}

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

function Feedback({ base, answer }: { base: string; answer: Answer }) {
  const { t } = useTranslation('learn');
  if (answer.status === 'open') return null;
  const right = answer.status === 'right';
  return (
    <GameWell className={`flex items-start gap-2 px-3 py-2 text-sm leading-snug ${right ? '' : 'ring-2 ring-[#f59e0b]'}`}>
      <GameIcon name={right ? 'checked' : 'crossed'} size={20} className="mt-0.5 shrink-0" />
      <p role="status">
        <span className="font-black">{right ? t('check.right') : t('check.wrong')} </span>
        {t(`${base}.explain`)}
      </p>
    </GameWell>
  );
}

function Choice({ q, base, answer, onResult }: QuestionProps<ChoiceQuestion>) {
  const { t } = useTranslation('learn');
  const [missed, setMissed] = useState<string[]>([]);
  const isTF = q.options.length === 2 && q.options.includes('true');
  const label = (o: string) => (isTF ? t(`check.${o}`) : t(`${base}.options.${o}`));
  return (
    <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label={t(`${base}.prompt`)}>
      {q.options.map((o) => {
        const right = answer.status === 'right' && o === q.answer;
        const wrong = missed.includes(o);
        return (
          <GameButton
            key={o}
            color={right ? 'green' : wrong ? 'red' : 'blue'}
            aria-disabled={answer.status === 'right' || wrong}
            aria-pressed={right || wrong}
            sound={false}
            onClick={() => {
              if (answer.status === 'right' || wrong) return;
              if (o === q.answer) onResult(true);
              else {
                setMissed((m) => [...m, o]);
                onResult(false);
              }
            }}
            className="min-h-[48px] !normal-case !tracking-normal"
            icon={right ? <GameIcon name="checked" size={18} /> : wrong ? <GameIcon name="crossed" size={18} /> : undefined}
          >
            {label(o)}
          </GameButton>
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
    <div className="flex flex-col gap-2">
      {items.map((p) => {
        const id = `${base}-${p.item}`;
        const mark = checked ? (picked[p.item] === p.answer ? 'right' : 'wrong') : null;
        return (
          <div key={p.item} className="flex flex-wrap items-center gap-2">
            <label htmlFor={id} className="min-w-[7rem] flex-1 text-sm font-extrabold">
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
              className={`min-h-[44px] flex-1 rounded-lg border-2 bg-white px-2 text-sm font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${
                mark === 'right' ? 'border-[#16a34a]' : mark === 'wrong' ? 'border-[#dc2626]' : 'border-[#c7cbd6]'
              }`}
            >
              <option value="" disabled>{t('check.choose')}</option>
              {q.choices.map((c) => (
                <option key={c} value={c}>{t(`${base}.choices.${c}`)}</option>
              ))}
            </select>
            {mark && <GameIcon name={mark === 'right' ? 'checked' : 'crossed'} size={20} />}
          </div>
        );
      })}
      {!done && (
        <GameButton
          color="yellow"
          size="sm"
          disabled={!allPicked}
          sound={false}
          className="self-start"
          onClick={() => {
            setChecked(true);
            onResult(q.pairs.every((p) => picked[p.item] === p.answer));
          }}
        >
          {t('check.check')}
        </GameButton>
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
      {!done && <p className="text-xs font-semibold text-[#4a4f68]">{t('check.orderHint')}</p>}
      <ol className="flex flex-col gap-1.5">
        {order.map((s, i) => {
          const text = t(`${base}.steps.${s}`);
          return (
            <GameWell as="li" key={s} className={`flex items-center gap-2 px-2 py-1 text-sm font-bold ${done ? 'ring-2 ring-[#16a34a]' : ''}`}>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2b2f45] text-xs font-black text-white">{i + 1}</span>
              <span className="flex-1 leading-snug">{text}</span>
              {!done && (
                <span className="flex shrink-0 gap-1">
                  <GameIconButton label={t('check.moveUp', { step: text })} sprite="arrowUp" size={36} color="grey" disabled={i === 0} onClick={() => move(i, -1)} />
                  <GameIconButton label={t('check.moveDown', { step: text })} sprite="arrowDown" size={36} color="grey" disabled={i === order.length - 1} onClick={() => move(i, 1)} />
                </span>
              )}
            </GameWell>
          );
        })}
      </ol>
      {!done && (
        <GameButton color="yellow" size="sm" sound={false} className="self-start" onClick={() => onResult(order.every((s, i) => s === q.steps[i]))}>
          {t('check.check')}
        </GameButton>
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
    <div className="flex flex-col gap-1.5">
      <GameButton
        color={done ? 'green' : 'blue'}
        sound={false}
        className="self-start !normal-case !tracking-normal"
        icon={<GameIcon name={done ? 'checked' : 'planet'} size={20} />}
        onClick={() => askOnMap({ lessonId, question: q, base, onAnswer: onResult })}
      >
        {done ? t('globe.answered') : t('globe.answerOnGlobe')}
      </GameButton>
      {!done && <p className="text-xs font-semibold text-[#4a4f68]">{t('globe.answerHint')}</p>}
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

/** The lesson's quick check: every question must be answered right (retries allowed). */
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
  const answerOf = (base: string): Answer => answers[base] ?? { status: 'open', misses: 0 };

  const rightCount = all.filter((x) => answers[x.base]?.status === 'right').length;
  const score = all.filter((x) => answers[x.base]?.status === 'right' && answers[x.base].misses === 0).length;
  useEffect(() => {
    onProgress({ done: rightCount === all.length, score, total: all.length });
  }, [rightCount, score, all.length, onProgress]);

  const result = (base: string, right: boolean) => {
    playSfx(right ? 'correct' : 'wrong', right ? 0.5 : 0.3);
    setAnswers((a) => {
      const prev = a[base] ?? { status: 'open', misses: 0 };
      return { ...a, [base]: { status: right ? 'right' : 'wrong', misses: prev.misses + (right ? 0 : 1) } };
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm leading-snug">{t('check.lead')}</p>
      {all.map(({ q, base, challenge: isChallenge }, i) => {
        const answer = answerOf(base);
        const props = { base, answer, onResult: (right: boolean) => result(base, right) };
        return (
          <section
            key={base}
            aria-labelledby={`${base}-prompt`}
            className={`flex flex-col gap-2 rounded-xl p-2.5 ring-1 ${isChallenge ? 'bg-[#fff7e0] ring-[#f2b705]' : 'bg-white/60 ring-[#c7cbd6]'}`}
          >
            <h3 id={`${base}-prompt`} className="flex items-start gap-2 text-sm font-black leading-snug sm:text-base">
              <span className={`flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full px-1.5 text-xs text-white ${isChallenge ? 'bg-[#b45309]' : 'bg-[#2b2f45]'}`}>
                {isChallenge ? '★' : i + 1}
              </span>
              <span>
                {isChallenge && <span className="mr-1 uppercase text-[#b45309]">{t('check.challenge')}:</span>}
                <RichText text={t(`${base}.prompt`)} />
              </span>
            </h3>
            {q.kind === 'choice' && <Choice q={q} {...props} />}
            {q.kind === 'match' && <Match q={q} {...props} />}
            {q.kind === 'order' && <Order q={q} {...props} />}
            {q.kind === 'map' && <MapQ q={q} lessonId={lessonId} {...props} />}
            <Feedback base={base} answer={answer} />
          </section>
        );
      })}
      {rightCount < all.length && (
        <p className="text-center text-xs font-bold text-[#4a4f68]">{t('check.remaining', { count: all.length - rightCount })}</p>
      )}
    </div>
  );
}
