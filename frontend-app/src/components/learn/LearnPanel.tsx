import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GamePanel, { GameWell } from '../HUD/skin/GamePanel';
import GameIcon from '../HUD/skin/GameIcon';
import GameIconButton from '../HUD/skin/GameIconButton';
import MemoryMeter from '../review/MemoryMeter';
import { GLOSSARY, LESSON_MODULES, LESSONS, UPCOMING_TOPICS, lessonById } from '../../config/lessons';
import type { MapTarget } from '../../config/lessons';
import { lessonApi } from '../../services/lessonApi';
import type { LessonCompleteResult, LessonProgress } from '../../services/lessonApi';
import type { ProgressResponse } from '../../services/progressApi';
import { playSfx } from '../../utils/uiSound';
import type { MapAsk, useLearn } from '../../hooks/useLearn';
import LessonView from './LessonView';
import { LessonGlobeContext } from './LessonGlobeContext';
import { TermContext, TermSheet } from './RichText';

type Props = {
  learn: ReturnType<typeof useLearn>;
  loggedIn: boolean;
  /** New XP/level after a lesson paid its reward. */
  onProgress: (progress: ProgressResponse) => void;
  /** "Explore on the map": close the panel and fly the globe there. */
  onExploreMap: (target: MapTarget) => void;
  /** Start a lesson's globe tour / ask a question on the globe (the map also moves the camera). */
  onStartTour?: (lessonId: string) => void;
  onAskOnMap?: (ask: MapAsk) => void;
};

/** The Learn panel (Geology Lab): lessons by module, the word bank, and the open lesson. Full screen. */
export default function LearnPanel({ learn, loggedIn, onProgress, onExploreMap, onStartTour, onAskOnMap }: Props) {
  const { t } = useTranslation('learn');
  const { open, lessonId, setLessonId, close, away, startTour, askOnMap } = learn;
  const globe = useMemo(() => ({ startTour: onStartTour ?? startTour, askOnMap: onAskOnMap ?? askOnMap }), [onStartTour, startTour, onAskOnMap, askOnMap]);
  const [tab, setTab] = useState<'lessons' | 'words'>('lessons');
  const [progress, setProgress] = useState<LessonProgress[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [term, setTerm] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open || !loggedIn) return;
    let cancelled = false;
    lessonApi
      .list()
      .then((p) => {
        if (cancelled) return;
        setProgress(p);
        setLoadError(false);
      })
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, [open, loggedIn]);

  // Esc closes the word card first, then the panel (not while it has stepped aside for the globe).
  useEffect(() => {
    if (!open || away) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (term) setTerm(null);
      else close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, away, term, close]);

  const byCode = useMemo(() => new Map((progress ?? []).map((p) => [p.code, p])), [progress]);
  const doneCount = LESSONS.filter((l) => byCode.get(l.id)?.completed).length;

  const words = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return GLOSSARY.map((id) => ({ id, word: t(`terms.${id}.word`), def: t(`terms.${id}.def`) }))
      .filter((w) => !q || w.word.toLocaleLowerCase().includes(q))
      .sort((a, b) => a.word.localeCompare(b.word));
  }, [query, t]);

  if (!open) return null;

  const lesson = lessonId ? lessonById(lessonId) : undefined;
  const nextLesson = lesson ? LESSONS[LESSONS.indexOf(lesson) + 1] : undefined;

  const onSaved = (res: LessonCompleteResult) => {
    setProgress(res.lessons);
    if (res.xpAwarded > 0) onProgress(res.progress);
  };

  return (
    <LessonGlobeContext.Provider value={globe}>
    <TermContext.Provider value={setTerm}>
      {/* While a tour or a map question runs the panel stays mounted (keeping the lesson's place) but hidden. */}
      <div role="dialog" aria-modal="true" aria-label={t('title')} hidden={away} className={`fixed inset-0 z-[68] flex-col overflow-y-auto bg-[#0b2545]/80 font-sans text-[#2b2f45] backdrop-blur-sm ${away ? 'hidden' : 'flex'}`}>
        <div className="fixed left-2 right-2 top-2 z-10 flex justify-between sm:left-4 sm:right-4 sm:top-4">
          {lesson ? (
            <GameIconButton label={t('reward.home')} sprite="arrowLeft" onClick={() => setLessonId(null)} />
          ) : (
            <span />
          )}
          <GameIconButton label={t('close')} sprite="close" onClick={close} />
        </div>

        <div className="m-auto w-full max-w-2xl px-3 pb-24 pt-16 sm:px-4">
          {lesson ? (
            <LessonView
              key={lesson.id}
              lesson={lesson}
              loggedIn={loggedIn}
              nextLesson={nextLesson}
              onSaved={onSaved}
              onHome={() => setLessonId(null)}
              onOpenLesson={(id) => setLessonId(id)}
              onExploreMap={onExploreMap}
            />
          ) : (
            <GamePanel title={`🔬 ${t('title')}`} headerColor="green" bodyClassName="flex flex-col gap-3" className="motion-safe:animate-pop-in">
              <p className="text-sm leading-snug">{t('home.lead')}</p>
              {loggedIn ? (
                <MemoryMeter value={doneCount} max={LESSONS.length} label={t('home.progress', { done: doneCount, total: LESSONS.length })} />
              ) : (
                <p className="text-xs font-semibold text-[#4a4f68]">{t('home.guest')}</p>
              )}
              {loadError && <p role="alert" className="text-xs font-semibold text-[#b91c1c]">{t('home.loadError')}</p>}

              <div role="tablist" aria-label={t('title')} className="grid grid-cols-2 gap-1 rounded-xl bg-[#2b2f45]/10 p-1">
                {(['lessons', 'words'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={tab === k}
                    onClick={() => setTab(k)}
                    className={`min-h-[40px] rounded-lg font-display text-sm font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a] ${
                      tab === k ? 'bg-white shadow' : 'text-[#4a4f68] hover:bg-white/50'
                    }`}
                  >
                    {t(`home.${k}Tab`)}
                  </button>
                ))}
              </div>

              {tab === 'lessons' && (
                <div role="tabpanel" className="flex flex-col gap-3">
                  {LESSON_MODULES.map((m) => (
                    <section key={m} aria-labelledby={`module-${m}`} className="flex flex-col gap-1.5">
                      <h2 id={`module-${m}`} className="text-xs font-black uppercase tracking-widest text-[#4a4f68]">{t(`modules.${m}`)}</h2>
                      <ul className="flex flex-col gap-1.5">
                        {LESSONS.filter((l) => l.module === m).map((l) => {
                          const p = byCode.get(l.id);
                          return (
                            <li key={l.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  playSfx('pop', 0.4);
                                  setLessonId(l.id);
                                }}
                                className="flex w-full items-center gap-3 rounded-xl bg-white px-3 py-2 text-left ring-2 ring-[#c7cbd6] transition hover:-translate-y-0.5 hover:ring-[#16a34a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80"
                              >
                                <span aria-hidden="true" className="text-3xl leading-none">{l.icon}</span>
                                <span className="min-w-0 flex-1">
                                  <span className="block font-display text-base font-extrabold leading-tight">{t(`lessons.${l.id}.title`)}</span>
                                  <span className="block text-xs font-semibold text-[#4a4f68]">
                                    {[t('grade', { grade: l.grade }), t(`difficulty.${l.difficulty}`), t('minutes', { count: l.minutes })].join(' · ')}
                                  </span>
                                </span>
                                {p?.completed ? (
                                  <span className="flex shrink-0 flex-col items-end gap-0.5 text-[11px] font-black text-[#047857]">
                                    <span className="flex items-center gap-1"><GameIcon name="checked" size={18} />{t('home.done')}</span>
                                    <span className="text-[#4a4f68]">{t('home.best', { score: p.bestScore, total: p.questions })}</span>
                                  </span>
                                ) : (
                                  <span className="shrink-0 rounded-full bg-[#fef3c7] px-2 py-0.5 text-[11px] font-black text-[#7c4a03]">{t('xp', { count: l.xp })}</span>
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  ))}
{/* topics still to come; hidden once every one is built */}
                  {UPCOMING_TOPICS.length > 0 && (
                                    <section aria-labelledby="upcoming" className="flex flex-col gap-1.5">
                    <h2 id="upcoming" className="text-xs font-black uppercase tracking-widest text-[#4a4f68]">{t('upcoming.title')}</h2>
                    <ul className="flex flex-wrap gap-1.5">
                      {UPCOMING_TOPICS.map((u) => (
                        <li key={u} className="flex items-center gap-1 rounded-full bg-[#2b2f45]/10 px-2.5 py-1 text-xs font-bold text-[#4a4f68]">
                          <GameIcon name="lock" size={14} />
                          {t(`upcoming.${u}`)}
                        </li>
                      ))}
                    </ul>
                  </section>
                  )}
                </div>
              )}

              {tab === 'words' && (
                <div role="tabpanel" className="flex flex-col gap-2">
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('glossary.search')}
                    aria-label={t('glossary.search')}
                    className="min-h-[44px] rounded-lg border-2 border-[#c7cbd6] bg-white px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80"
                  />
                  <ul className="grid gap-1.5 sm:grid-cols-2">
                    {words.map((w) => (
                      <li key={w.id}>
                        <button type="button" onClick={() => setTerm(w.id)} className="w-full text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 rounded-lg">
                          <GameWell className="px-3 py-1.5">
                            <span className="block text-sm font-black text-[#0b4f8a]">{w.word}</span>
                            <span className="line-clamp-2 block text-xs leading-snug">{w.def}</span>
                          </GameWell>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </GamePanel>
          )}
        </div>
        {term && <TermSheet id={term} onOpen={setTerm} onClose={() => setTerm(null)} />}
      </div>
    </TermContext.Provider>
    </LessonGlobeContext.Provider>
  );
}
