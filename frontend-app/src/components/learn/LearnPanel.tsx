import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { BookOpen, Play, RotateCw, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { GLOSSARY, LESSON_MODULES, LESSONS, UPCOMING_TOPICS, lessonById } from '../../config/lessons';
import type { LessonModule, MapTarget } from '../../config/lessons';
import type { MapAsk, useLearn } from '../../hooks/useLearn';
import { lessonApi } from '../../services/lessonApi';
import type { LessonCompleteResult, LessonProgress } from '../../services/lessonApi';
import type { ProgressResponse } from '../../services/progressApi';
import { useGamePrefs } from '../../utils/gamePrefs';
import { playSfx, playUiSound } from '../../utils/uiSound';
import GameIcon from '../HUD/skin/GameIcon';
import { MAI_CHIBI } from '../HUD/skin/uiSkin';
import type { MaiExpression } from '../HUD/skin/uiSkin';
import {
  BrassProgressTube,
  LabBackStud,
  LabCabinetFrame,
  LabCloseStud,
  LessonNodeSvg,
  MODULE_ACCENT,
  ModuleCrestSvg,
  SpinningEarthCore,
  WaxDoneSeal,
} from './lab/EarthLabArt';
import './lab/earthLab.css';
import { LessonGlobeContext } from './LessonGlobeContext';
import LessonView from './LessonView';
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

const MAI_MOODS: readonly MaiExpression[] = ['starry', 'cheer', 'amazed', 'cozy', 'smile'];
const MAGMA_SPARKS: ReadonlyArray<{ dx: string; dy: string }> = [
  { dx: '-34px', dy: '-24px' },
  { dx: '34px', dy: '-22px' },
  { dx: '-40px', dy: '4px' },
  { dx: '40px', dy: '6px' },
  { dx: '-22px', dy: '30px' },
  { dx: '24px', dy: '28px' },
];

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * LearnPanel — Spinning Earth-Core & Expedition Trail Earth Lab.
 *
 * Replaces the long 32-row vertical checklist with a Mahogany & Riveted Brass Observatory:
 *   - Interactive Spinning Earth-Core cutaway hero (tap for magma sparks) + bubbling progress tube
 *   - 1-click "Up Next" spotlight so students jump straight into their next experiment
 *   - Grade 6–9 filter pills + 10 Brass Chapter Compass Medallions
 *   - Animated dashed Cartographer's Ink Expedition Trail connecting clickable milestone nodes
 *   - Taped ruled-parchment Launch Card with expressive brass-locket Mai
 *   - Brass Specimen Glossary ("Từ điển")
 */
export default function LearnPanel({ learn, loggedIn, onProgress, onExploreMap, onStartTour, onAskOnMap }: Props) {
  const { t } = useTranslation('learn');
  const { open, lessonId, setLessonId, close, away, startTour, askOnMap } = learn;
  const globe = useMemo(
    () => ({ startTour: onStartTour ?? startTour, askOnMap: onAskOnMap ?? askOnMap }),
    [onStartTour, startTour, onAskOnMap, askOnMap]
  );
  const { lessonMotion } = useGamePrefs();
  const motion = lessonMotion || !reducedMotion();

  const [tab, setTab] = useState<'lessons' | 'words'>('lessons');
  const [gradeFilter, setGradeFilter] = useState<number>(0); // 0 = all grades
  const [activeModule, setActiveModule] = useState<LessonModule>(LESSON_MODULES[0]);
  const [selectedStopId, setSelectedStopId] = useState<string>(LESSONS[0]?.id ?? '');
  const [progress, setProgress] = useState<LessonProgress[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [term, setTerm] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  // Playful toy states
  const [coreBurstKey, setCoreBurstKey] = useState(0);
  const [maiJump, setMaiJump] = useState(0);
  const [maiMoodIdx, setMaiMoodIdx] = useState(0);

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
  const doneCount = useMemo(
    () => LESSONS.filter((l) => byCode.get(l.id)?.completed).length,
    [byCode]
  );
  const earnedXp = useMemo(
    () => LESSONS.reduce((sum, l) => (byCode.get(l.id)?.completed ? sum + l.xp : sum), 0),
    [byCode]
  );

  // Recommended next uncompleted lesson overall
  const recommendedLesson = useMemo(
    () => LESSONS.find((l) => !byCode.get(l.id)?.completed) ?? LESSONS[0],
    [byCode]
  );

  // Available grades in the curriculum (e.g. [6, 7, 8, 9])
  const grades = useMemo(
    () => Array.from(new Set(LESSONS.map((l) => Number(l.grade)))).sort((a, b) => a - b),
    []
  );

  // Modules visible for the active grade filter
  const visibleModules = useMemo(() => {
    if (gradeFilter === 0) return [...LESSON_MODULES];
    return LESSON_MODULES.filter((m) =>
      LESSONS.some((l) => l.module === m && Number(l.grade) === gradeFilter)
    );
  }, [gradeFilter]);

  // Ensure activeModule stays valid when switching grade filters
  const safeModule: LessonModule = visibleModules.includes(activeModule)
    ? activeModule
    : visibleModules[0] ?? LESSON_MODULES[0];

  // Lessons inside the active chapter (filtered by grade if chosen)
  const chapterLessons = useMemo(
    () =>
      LESSONS.filter(
        (l) => l.module === safeModule && (gradeFilter === 0 || Number(l.grade) === gradeFilter)
      ),
    [safeModule, gradeFilter]
  );

  const selectedStop =
    chapterLessons.find((l) => l.id === selectedStopId) ??
    chapterLessons.find((l) => !byCode.get(l.id)?.completed) ??
    chapterLessons[0];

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

  const launchLesson = (id: string) => {
    playSfx('pop', 0.42);
    setLessonId(id);
  };

  const selectChapter = (mod: LessonModule) => {
    playSfx('pageTurn', 0.34);
    setActiveModule(mod);
    const list = LESSONS.filter(
      (l) => l.module === mod && (gradeFilter === 0 || Number(l.grade) === gradeFilter)
    );
    const nextInMod = list.find((l) => !byCode.get(l.id)?.completed) ?? list[0];
    if (nextInMod) setSelectedStopId(nextInMod.id);
  };

  const handleCorePulse = () => {
    playSfx('pop', 0.4);
    setCoreBurstKey((k) => k + 1);
  };

  const handleMaiCheer = () => {
    playSfx('talk', 0.36);
    setMaiMoodIdx((i) => (i + 1) % MAI_MOODS.length);
    setMaiJump((k) => k + 1);
  };

  const activeAccent = MODULE_ACCENT[safeModule];
  const selectedProgress = selectedStop ? byCode.get(selectedStop.id) : undefined;

  return (
    <LessonGlobeContext.Provider value={globe}>
      <TermContext.Provider value={setTerm}>
        {/* While a tour or a map question runs the panel stays mounted (keeping the lesson's place) but hidden. */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('title')}
          hidden={away}
          className={`el-root ${motion ? 'el-motion lesson-motion' : ''} fixed inset-0 z-[68] flex-col overflow-y-auto bg-[#071930]/80 font-sans text-[#2b2f45] backdrop-blur-sm ${away ? 'hidden' : 'flex'}`}
        >
          {/* Floating Back/Close brass studs when inside an open LessonView */}
          {lesson && (
            <div className="fixed left-2 right-2 top-2 z-20 flex justify-between sm:left-4 sm:right-4 sm:top-4">
              <button
                type="button"
                aria-label={t('reward.home')}
                title={t('reward.home')}
                onClick={() => {
                  playUiSound('click');
                  setLessonId(null);
                }}
                className="el-stud-btn"
              >
                <LabBackStud />
              </button>
              <button
                type="button"
                aria-label={t('close')}
                title={t('close')}
                onClick={() => {
                  playSfx('popupClose', 0.38);
                  close();
                }}
                className="el-stud-btn"
              >
                <LabCloseStud />
              </button>
            </div>
          )}

          <div className={`m-auto w-full ${lesson ? 'max-w-2xl px-3 pb-24 pt-16 sm:px-4' : 'max-w-3xl px-2.5 py-6 sm:px-4 sm:py-8'}`}>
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
              <div className="el-cabinet el-cabinet-enter">
                <LabCabinetFrame />

                {/* ── 1. Top Brass Observatory Header & Close Stud ── */}
                <header className="relative z-[2] mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="el-nameplate">
                    <ModuleCrestSvg module="earth-basics" size={26} />
                    <h1 className="font-display text-sm font-extrabold uppercase leading-snug tracking-wider sm:text-base">
                      {t('title')}
                    </h1>
                  </div>

                  <div className="flex items-center gap-2">
                    {loggedIn && (
                      <span className="rounded-full border border-amber-300/60 bg-[#1a1008]/90 px-3 py-1 font-display text-xs font-extrabold text-amber-200 tabular-nums shadow">
                        ★ {t('home.totalXp', { xp: earnedXp })}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={t('close')}
                      title={t('close')}
                      onClick={() => {
                        playSfx('popupClose', 0.38);
                        close();
                      }}
                      className="el-stud-btn"
                    >
                      <LabCloseStud />
                    </button>
                  </div>
                </header>

                {/* ── 2. Spinning Earth-Core Observatory Hero & 1-Click Next Experiment ── */}
                <section className="el-hero-banner relative z-[2] mb-3 flex flex-col items-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleCorePulse}
                    aria-label={t('home.coreTapHint')}
                    title={t('home.coreTapHint')}
                    className="el-core-btn border-0 bg-transparent p-0"
                  >
                    <SpinningEarthCore burstKey={coreBurstKey} />
                    {coreBurstKey > 0 && (
                      <span
                        key={coreBurstKey}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 top-1/2 z-30"
                      >
                        {MAGMA_SPARKS.map((v, idx) => (
                          <span
                            key={idx}
                            className="el-splash-dot"
                            style={{ '--dx': v.dx, '--dy': v.dy, background: idx % 2 === 0 ? '#fde047' : '#fb923c' } as CSSProperties}
                          />
                        ))}
                      </span>
                    )}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1.5 text-center sm:text-left">
                    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 sm:justify-between">
                      <span className="font-display text-xs font-extrabold uppercase tracking-wider text-amber-300">
                        ★ {doneCount >= LESSONS.length ? t('home.allDone') : t('home.nextUp')}
                      </span>
                      {loggedIn ? (
                        <span className="text-xs font-extrabold text-emerald-200 tabular-nums">
                          {t('home.progress', { done: doneCount, total: LESSONS.length })}
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-amber-100/90">{t('home.guest')}</span>
                      )}
                    </div>

                    {recommendedLesson && (
                      <div className="font-display text-base font-extrabold leading-snug text-white">
                        {t(`lessons.${recommendedLesson.id}.title`)}
                      </div>
                    )}

                    <BrassProgressTube value={doneCount} max={LESSONS.length} />

                    <p className="text-xs font-semibold leading-snug text-sky-100/90">{t('home.lead')}</p>
                  </div>

                  {recommendedLesson && (
                    <button
                      type="button"
                      onClick={() => launchLesson(recommendedLesson.id)}
                      className="el-cta-green w-full shrink-0 font-display text-xs font-extrabold uppercase tracking-wider sm:w-auto"
                    >
                      <Play className="h-4 w-4 fill-current shrink-0" aria-hidden="true" />
                      <span>{t('home.startNow')}</span>
                    </button>
                  )}
                </section>

                {loadError && (
                  <p role="alert" className="relative z-[2] mb-2 rounded-xl bg-rose-100 px-3 py-1.5 text-xs font-bold text-[#9f1239]">
                    {t('home.loadError')}
                  </p>
                )}

                {/* ── 3. Brass Tabs (Lessons · Word Bank) & Grade 6–9 Filter Pills ── */}
                <div className="relative z-[2] mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div role="tablist" aria-label={t('title')} className="el-tabs">
                    {(['lessons', 'words'] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        role="tab"
                        aria-selected={tab === k}
                        onClick={() => {
                          if (tab !== k) {
                            playSfx('pageTurn', 0.34);
                            setTab(k);
                          }
                        }}
                        className="el-tab font-display uppercase tracking-wide"
                      >
                        {k === 'words' && <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />}
                        <span>{t(`home.${k}Tab`)}</span>
                      </button>
                    ))}
                  </div>

                  {tab === 'lessons' && (
                    <div className="flex flex-wrap items-center gap-1" role="group" aria-label={t('home.allGrades')}>
                      <button
                        type="button"
                        aria-pressed={gradeFilter === 0}
                        onClick={() => {
                          playUiSound('tap');
                          setGradeFilter(0);
                        }}
                        className="el-grade-pill"
                      >
                        {t('home.allGrades')}
                      </button>
                      {grades.map((g) => (
                        <button
                          key={g}
                          type="button"
                          aria-pressed={gradeFilter === g}
                          onClick={() => {
                            playUiSound('tap');
                            setGradeFilter(g);
                          }}
                          className="el-grade-pill"
                        >
                          {t('grade', { grade: g })}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* ── 4A. EXPEDITION TRAIL VIEW (Lessons Tab) ── */}
                {tab === 'lessons' && (
                  <div role="tabpanel" className="relative z-[2] space-y-3">
                    {/* 10 Brass Chapter Compass Medallions */}
                    <div
                      role="tablist"
                      aria-label={t('home.chaptersLabel')}
                      className="scroll-slim flex items-center gap-2 overflow-x-auto pb-1.5"
                    >
                      {visibleModules.map((mod) => {
                        const modLessons = LESSONS.filter(
                          (l) => l.module === mod && (gradeFilter === 0 || Number(l.grade) === gradeFilter)
                        );
                        const modDone = modLessons.filter((l) => byCode.get(l.id)?.completed).length;
                        const isMastered = modLessons.length > 0 && modDone === modLessons.length;
                        const isSelected = mod === safeModule;

                        return (
                          <button
                            key={mod}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => selectChapter(mod)}
                            className="el-chapter-btn"
                          >
                            <ModuleCrestSvg module={mod} size={30} />
                            <div className="text-left">
                              <div className="max-w-[140px] truncate font-display text-xs font-extrabold leading-tight">
                                {t(`modules.${mod}`)}
                              </div>
                              <div className="mt-0.5 flex items-center gap-1 text-xs font-bold opacity-80 tabular-nums">
                                <span>
                                  {modDone}/{modLessons.length}
                                </span>
                                {isMastered && <span aria-hidden="true" className="text-emerald-700">✓</span>}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Winding Animated Cartographer's Ink Expedition Trail Canvas */}
                    <section aria-label={t('home.trailLabel')} className="el-trail-canvas">
                      {/* Etched Cartographic Trail Path SVG behind nodes */}
                      <svg
                        viewBox="0 0 640 190"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-0 h-full w-full"
                        aria-hidden="true"
                      >
                        {/* Subtle compass rose watermark in bottom-right */}
                        <g transform="translate(592, 152)" stroke="#b58747" strokeWidth="1" fill="none" opacity=".24">
                          <circle r="24" strokeDasharray="3 3" />
                          <polygon points="0,-18 4,-4 0,-8 -4,-4" fill="#b58747" />
                          <polygon points="0,18 4,4 0,8 -4,4" />
                        </g>
                        {/* Flowing dashed ink trail connecting chapter stops */}
                        <path
                          d="M 70 105 C 165 38 235 168 325 102 C 415 36 485 162 572 98"
                          fill="none"
                          stroke={activeAccent}
                          strokeWidth="4"
                          strokeDasharray="10 8"
                          strokeLinecap="round"
                          className="el-trail-dash"
                          opacity=".58"
                        />
                      </svg>

                      {/* Chapter Ribbon Header */}
                      <div className="relative z-10 mb-4 flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-display text-xs font-extrabold uppercase tracking-wider text-white shadow-sm"
                          style={{ backgroundColor: activeAccent }}
                        >
                          <span>{t(`modules.${safeModule}`)}</span>
                        </span>
                        <span className="text-xs font-extrabold text-[#694116] tabular-nums">
                          {chapterLessons.filter((l) => byCode.get(l.id)?.completed).length}/{chapterLessons.length} {t('home.done')}
                        </span>
                      </div>

                      {/* Interactive Trail Milestone Nodes */}
                      <ol className="relative z-10 flex flex-wrap items-center justify-around gap-x-3 gap-y-5 py-2">
                        {chapterLessons.map((item, idx) => {
                          const p = byCode.get(item.id);
                          const isDone = !!p?.completed;
                          const isSelected = selectedStop?.id === item.id;
                          const isNextInChapter =
                            !isDone &&
                            chapterLessons.find((c) => !byCode.get(c.id)?.completed)?.id === item.id;
                          const staggerClass =
                            chapterLessons.length <= 4
                              ? idx % 2 === 0
                                ? 'sm:-translate-y-2.5'
                                : 'sm:translate-y-2.5'
                              : '';

                          return (
                            <li key={item.id} className={`flex flex-col items-center ${staggerClass}`}>
                              <button
                                type="button"
                                aria-pressed={isSelected}
                                data-done={isDone}
                                onClick={() => {
                                  playSfx('select', 0.34);
                                  setSelectedStopId(item.id);
                                }}
                                onDoubleClick={() => launchLesson(item.id)}
                                className="el-node-btn group flex cursor-pointer flex-col items-center gap-1.5 border-0 bg-transparent p-0"
                              >
                                <div className="relative">
                                  {(isNextInChapter || isSelected) && !isDone && (
                                    <span
                                      aria-hidden="true"
                                      className="el-beacon pointer-events-none absolute inset-0 rounded-full bg-amber-400/75"
                                    />
                                  )}
                                  <div className="el-node-medallion">
                                    <LessonNodeSvg lessonId={item.id} module={item.module} />
                                  </div>
                                  {isDone ? (
                                    <span className="absolute -right-1 -top-1">
                                      <WaxDoneSeal size={24} />
                                    </span>
                                  ) : (
                                    <span className="absolute -bottom-1 -right-1 rounded-full border border-[#5c2c04] bg-[#fde047] px-1.5 py-0.5 font-game text-xs font-black leading-none text-[#3b1903] shadow">
                                      {idx + 1}
                                    </span>
                                  )}
                                </div>

                                <span
                                  className={`max-w-[136px] rounded-lg border px-2 py-0.5 text-center text-xs font-extrabold leading-snug shadow-sm transition ${
                                    isSelected
                                      ? 'border-[#b45309] bg-[#fef3c7] text-[#341b04]'
                                      : 'border-amber-900/20 bg-[#fffdf6]/95 text-[#3b230a]'
                                  }`}
                                >
                                  {t(`lessons.${item.id}.title`)}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                    </section>

                    {/* Selected Trail Stop Launch Card with Expressive Mai */}
                    {selectedStop && (
                      <section
                        key={selectedStop.id}
                        className="el-launch-card el-card-fade flex flex-col items-center justify-between gap-3 sm:flex-row"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="relative shrink-0">
                            <button
                              type="button"
                              onClick={handleMaiCheer}
                              aria-label={t('home.maiTapHint')}
                              title={t('home.maiTapHint')}
                              className="el-mai-locket el-mai-bob"
                            >
                              <img
                                key={`${maiMoodIdx}-${maiJump}`}
                                src={MAI_CHIBI[MAI_MOODS[maiMoodIdx]]}
                                alt=""
                                aria-hidden="true"
                                className={`h-14 w-14 scale-110 object-contain ${maiJump > 0 ? 'el-mai-hop' : ''}`}
                              />
                            </button>
                            {maiJump > 0 && (
                              <span
                                key={maiJump}
                                aria-hidden="true"
                                className="pointer-events-none absolute left-1/2 top-1/2 z-20"
                              >
                                {MAGMA_SPARKS.slice(0, 4).map((v, idx) => (
                                  <span
                                    key={idx}
                                    className="el-splash-dot"
                                    style={{ '--dx': v.dx, '--dy': v.dy, background: '#facc15' } as CSSProperties}
                                  />
                                ))}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h2 className="font-display text-base font-extrabold leading-snug text-[#2b1a09]">
                                {t(`lessons.${selectedStop.id}.title`)}
                              </h2>
                              {selectedProgress?.completed ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-extrabold text-emerald-900">
                                  ✓ {t('home.best', { score: selectedProgress.bestScore, total: selectedProgress.questions })}
                                </span>
                              ) : (
                                <span className="rounded-full border border-amber-700/40 bg-[#fef3c7] px-2 py-0.5 text-xs font-extrabold text-[#6c3c04]">
                                  {t('xp', { count: selectedStop.xp })}
                                </span>
                              )}
                            </div>

                            <p className="text-xs font-bold text-[#694116]">
                              {[
                                t('grade', { grade: selectedStop.grade }),
                                t(`difficulty.${selectedStop.difficulty}`),
                                t('minutes', { count: selectedStop.minutes }),
                              ].join(' · ')}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => launchLesson(selectedStop.id)}
                          className="el-cta-green w-full shrink-0 font-display text-sm font-extrabold uppercase tracking-wider sm:w-auto"
                        >
                          {selectedProgress?.completed ? (
                            <>
                              <RotateCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>{t('home.reviewNow')}</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-4 w-4 fill-current shrink-0" aria-hidden="true" />
                              <span>{t('home.startNow')}</span>
                            </>
                          )}
                        </button>
                      </section>
                    )}

                    {/* Upcoming topics (hidden once empty) */}
                    {UPCOMING_TOPICS.length > 0 && (
                      <section aria-labelledby="upcoming" className="flex flex-col gap-1.5">
                        <h2 id="upcoming" className="text-xs font-black uppercase tracking-widest text-[#694116]">
                          {t('upcoming.title')}
                        </h2>
                        <ul className="flex flex-wrap gap-1.5">
                          {UPCOMING_TOPICS.map((u) => (
                            <li
                              key={u}
                              className="flex items-center gap-1 rounded-full bg-amber-900/10 px-2.5 py-1 text-xs font-bold text-[#694116]"
                            >
                              <GameIcon name="lock" size={14} />
                              {t(`upcoming.${u}`)}
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}
                  </div>
                )}

                {/* ── 4B. BRASS SPECIMEN GLOSSARY (Word Bank Tab) ── */}
                {tab === 'words' && (
                  <div role="tabpanel" className="el-card-fade relative z-[2] flex flex-col gap-2.5">
                    <div className="relative">
                      <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c5a18]"
                      />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t('glossary.search')}
                        aria-label={t('glossary.search')}
                        className="min-h-[44px] w-full rounded-xl border-2 border-[#b58747] bg-[#fffdf6] pl-9 pr-3 text-sm font-bold text-[#341e09] placeholder-[#8c6230] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80"
                      />
                    </div>

                    <ul className="scroll-slim grid max-h-[380px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                      {words.map((w) => (
                        <li key={w.id}>
                          <button
                            type="button"
                            onClick={() => {
                              playUiSound('tap');
                              setTerm(w.id);
                            }}
                            className="el-glossary-card block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80"
                          >
                            <span className="block font-display text-sm font-extrabold text-[#0b4f8a]">
                              {w.word}
                            </span>
                            <span className="mt-0.5 line-clamp-2 block text-xs font-semibold leading-snug text-[#573917]">
                              {w.def}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
          {term && <TermSheet id={term} onOpen={setTerm} onClose={() => setTerm(null)} />}
        </div>
      </TermContext.Provider>
    </LessonGlobeContext.Provider>
  );
}
