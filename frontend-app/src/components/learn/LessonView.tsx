import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import GameIcon from '../HUD/skin/GameIcon';
import { MAI_CHIBI } from '../HUD/skin/uiSkin';
import type { MaiExpression } from '../HUD/skin/uiSkin';
import type { Lesson, MapTarget } from '../../config/lessons';
import { lessonApi } from '../../services/lessonApi';
import type { LessonCompleteResult } from '../../services/lessonApi';
import { useGamePrefs } from '../../utils/gamePrefs';
import { playSfx, playUiSound } from '../../utils/uiSound';
import { MODULE_ACCENT, ModuleCrestSvg } from './lab/EarthLabArt';
import {
  BrassAirshipPinSvg,
  BrassGlobeSvg,
  ExplorerWaxDiplomaSeal,
  ModuleStageVignette,
  QuestCabinetFrame,
  StarGemSvg,
  StarTreasureChestSvg,
  WaypointIconSvg,
} from './lab/LessonQuestArt';
import './lab/lessonQuest.css';
import { LessonGlobeContext } from './LessonGlobeContext';
import QuickCheck from './QuickCheck';
import { RichText } from './RichText';
import EarthLayers from './visuals/EarthLayers';
import GeologyAround from './visuals/GeologyAround';
import PlateBoundaries from './visuals/PlateBoundaries';
import QuakeLab from './visuals/QuakeLab';
import RockCycle from './visuals/RockCycle';
import RockExplorer from './visuals/RockExplorer';
import TemperatureLab from './visuals/TemperatureLab';
import VolcanoLab from './visuals/VolcanoLab';
import WaterCycle from './visuals/WaterCycle';
import WindLab from './visuals/WindLab';
import ZoneWalk from './visuals/ZoneWalk';
import MountainClimb from './visuals/MountainClimb';
import IceLab from './visuals/IceLab';
import LandformSteps from './visuals/LandformSteps';
import MineralLab from './visuals/MineralLab';
import ClimateChart from './visuals/ClimateChart';
import DeltaWarming from './visuals/DeltaWarming';
import MekongSeasons from './visuals/MekongSeasons';
import SeaZones from './visuals/SeaZones';
import MapGrid from './visuals/MapGrid';
import EarthSpin from './visuals/EarthSpin';
import OrbitSeasons from './visuals/OrbitSeasons';
import WeatheringLab from './visuals/WeatheringLab';
import LandformTypes from './visuals/LandformTypes';
import FossilDig from './visuals/FossilDig';
import RiverSystem from './visuals/RiverSystem';
import OceanMotion from './visuals/OceanMotion';
import SoilProfile from './visuals/SoilProfile';
import RainforestLayers from './visuals/RainforestLayers';
import DesertDay from './visuals/DesertDay';
import ForestKinds from './visuals/ForestKinds';
import PowerMix from './visuals/PowerMix';

const STEPS = ['start', 'explore', 'see', 'world', 'check', 'reward'] as const;
type Step = (typeof STEPS)[number];
type JourneyStep = Exclude<Step, 'reward'>;
const JOURNEY_STEPS: readonly JourneyStep[] = ['start', 'explore', 'see', 'world', 'check'];

const MAI_MOODS: readonly MaiExpression[] = ['amazed', 'starry', 'cheer', 'smile', 'cozy'];
const STAGE_SPARKS: ReadonlyArray<{ dx: string; dy: string }> = [
  { dx: '-36px', dy: '-22px' },
  { dx: '38px', dy: '-20px' },
  { dx: '-42px', dy: '8px' },
  { dx: '42px', dy: '10px' },
  { dx: '-18px', dy: '-34px' },
  { dx: '20px', dy: '-32px' },
];

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const VISUALS = {
  'geology-around': GeologyAround,
  'earth-layers': EarthLayers,
  'plate-boundaries': PlateBoundaries,
  'volcano-lab': VolcanoLab,
  'quake-lab': QuakeLab,
  'rock-types': RockExplorer,
  'rock-cycle': RockCycle,
  'wind-lab': WindLab,
  'water-cycle': WaterCycle,
  'temperature-lab': TemperatureLab,
  'zone-walk': ZoneWalk,
  'mountain-climb': MountainClimb,
  'ice-lab': IceLab,
  'landform-steps': LandformSteps,
  'mineral-lab': MineralLab,
  'climate-chart': ClimateChart,
  'delta-warming': DeltaWarming,
  'mekong-seasons': MekongSeasons,
  'sea-zones': SeaZones,
  'map-grid': MapGrid,
  'earth-spin': EarthSpin,
  'orbit-seasons': OrbitSeasons,
  'weathering-lab': WeatheringLab,
  'landform-types': LandformTypes,
  'fossil-dig': FossilDig,
  'river-system': RiverSystem,
  'ocean-motion': OceanMotion,
  'soil-profile': SoilProfile,
  'rainforest-layers': RainforestLayers,
  'desert-day': DesertDay,
  'forest-kinds': ForestKinds,
  'power-mix': PowerMix,
};

type Props = {
  lesson: Lesson;
  /** Logged in: finishing saves progress and pays XP the first time. */
  loggedIn: boolean;
  nextLesson?: Lesson;
  onSaved: (result: LessonCompleteResult) => void;
  onHome: () => void;
  onOpenLesson: (id: string) => void;
  onExploreMap: (target: MapTarget) => void;
};

/**
 * RPG Dialogue Quest & Star Treasure Chest Lesson Stage (`LessonView.tsx`).
 *
 * Transforms all 32 lessons with a Mahogany & Riveted Brass RPG cabinet:
 *   - 5-stop Interactive Brass Compass Journey Bar
 *   - Animated Module Stage Vignette (clickable for Wonder Sparkles!)
 *   - Expressive RPG Mai Dialogue Box & Collectible Mission Star Badges (`start`)
 *   - 1-Card-at-a-Time Discovery Flip Deck (`explore`)
 *   - Illuminated Brass Observation Bay wrapping all 32 interactive visuals (`see`)
 *   - Air-Mail Explorer Postcard & 3D Globe Launchers (`world`)
 *   - Star Treasure Chest 1-Question-Per-Stage Quest (`check`)
 *   - Overflowing Open Treasure Chest & Wax Explorer Diploma (`reward`)
 */
export default function LessonView({
  lesson,
  loggedIn,
  nextLesson,
  onSaved,
  onHome,
  onOpenLesson,
  onExploreMap,
}: Props) {
  const { t } = useTranslation('learn');
  const { lessonMotion } = useGamePrefs();
  const motion = lessonMotion || !reducedMotion();

  const base = `lessons.${lesson.id}`;
  const accent = MODULE_ACCENT[lesson.module];
  const [step, setStep] = useState<Step>('start');
  const [maxReached, setMaxReached] = useState(0);
  const [check, setCheck] = useState({ done: false, score: 0, total: 0 });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<LessonCompleteResult | null>(null);
  const [saveError, setSaveError] = useState(false);
  const [checkOpened, setCheckOpened] = useState(false);

  // Playful RPG interactive states
  const [collectedGoals, setCollectedGoals] = useState<number[]>([]);
  const [conceptIdx, setConceptIdx] = useState(0);
  const [maiMoodIdx, setMaiMoodIdx] = useState(0);
  const [maiJump, setMaiJump] = useState(0);
  const [stageSparkKey, setStageSparkKey] = useState(0);

  const topRef = useRef<HTMLDivElement>(null);
  const index = STEPS.indexOf(step);
  const Visual = VISUALS[lesson.visual];
  const objectives = t(`${base}.objectives`, { returnObjects: true }) as string[];

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: 'start' });
  }, [step]);

  const onCheckProgress = useCallback(
    (s: { done: boolean; score: number; total: number }) => setCheck(s),
    []
  );

  const triggerMaiCheer = () => {
    playUiSound('click');
    setMaiMoodIdx((m) => (m + 1) % MAI_MOODS.length);
    setMaiJump((j) => j + 1);
  };

  const triggerStageSparkle = () => {
    playSfx('swipe', 0.25);
    setStageSparkKey((k) => k + 1);
    setMaiJump((j) => j + 1);
  };

  const toggleGoal = (i: number) => {
    playUiSound('click');
    setCollectedGoals((prev) => (prev.includes(i) ? prev : [...prev, i]));
    setMaiJump((j) => j + 1);
  };

  const finish = async () => {
    setStep('reward');
    if (!loggedIn) {
      playSfx('reward', 0.5);
      return;
    }
    setSaving(true);
    setSaveError(false);
    try {
      const res = await lessonApi.complete(lesson.id, check.score, check.total);
      setSaved(res);
      onSaved(res);
      playSfx(res.xpAwarded > 0 ? 'levelUp' : 'reward', 0.5);
    } catch {
      setSaveError(true);
      playSfx('error', 0.4);
    } finally {
      setSaving(false);
    }
  };

  const go = (s: Step) => {
    playSfx('swipe', 0.3);
    if (s === 'check') setCheckOpened(true);
    const nextI = STEPS.indexOf(s);
    setMaxReached((m) => Math.max(m, nextI));
    setStep(s);
  };

  const currentConcept = lesson.concepts[Math.min(conceptIdx, lesson.concepts.length - 1)];
  const starRating =
    check.total > 0
      ? check.score === check.total
        ? 3
        : check.score >= Math.ceil(check.total / 2)
          ? 2
          : 1
      : 3;

  return (
    <div ref={topRef} className={`lq-root scroll-mt-14 ${motion ? 'lq-motion' : ''}`}>
      <div className="lq-cabinet lq-cabinet-enter">
        <QuestCabinetFrame accent={accent} />

        {/* ── 1. RPG Quest Header Nameplate & Step Counter ── */}
        {step !== 'reward' && (
          <header className="relative z-[2] mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="lq-title-plate max-w-full">
              <ModuleCrestSvg module={lesson.module} size={26} />
              <h2 className="truncate font-display text-sm font-extrabold leading-snug sm:text-base">
                {t(`${base}.title`)}
              </h2>
            </div>
            <span className="shrink-0 rounded-full border border-amber-400/70 bg-[#2b1706] px-3 py-1 font-display text-xs font-extrabold text-amber-200 shadow-sm">
              {t('steps.label', { n: index + 1, total: JOURNEY_STEPS.length })}
            </span>
          </header>
        )}

        {/* ── 2. 5-Stop Interactive Brass Compass Journey Bar ── */}
        {step !== 'reward' && (
          <nav
            aria-label={t('steps.label', { n: index + 1, total: JOURNEY_STEPS.length })}
            className="relative z-[2] mb-3 rounded-2xl border border-[#c79950] bg-[#fff9ea]/90 px-2.5 py-2 shadow-inner"
          >
            <ol className="relative flex items-center justify-between gap-1">
              {/* Connecting dashed ink line */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-5 right-5 top-[15px] h-0.5 border-t-2 border-dashed border-[#b58747]/70"
              />
              {JOURNEY_STEPS.map((s, i) => {
                const state = i < index ? 'done' : i === index ? 'active' : 'todo';
                const reachable = i <= Math.max(index, maxReached);
                return (
                  <li key={s} className="relative z-[1] flex flex-1 flex-col items-center gap-1">
                    <button
                      type="button"
                      disabled={!reachable}
                      aria-current={s === step ? 'step' : undefined}
                      onClick={() => reachable && go(s)}
                      className="group flex flex-col items-center gap-1 rounded-lg px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:cursor-default"
                    >
                      <span className="relative flex items-center justify-center">
                        {state === 'active' && (
                          <span
                            aria-hidden="true"
                            className="lq-beacon pointer-events-none absolute inset-[-4px] rounded-full border-2 border-amber-500"
                          />
                        )}
                        <span className="lq-step-pill" data-state={state}>
                          <WaypointIconSvg step={s} done={state === 'done'} active={state === 'active'} />
                        </span>
                      </span>
                      <span
                        className={`hidden text-[11px] font-extrabold leading-tight sm:block ${
                          state === 'active'
                            ? 'text-[#341b04]'
                            : state === 'done'
                              ? 'text-emerald-800'
                              : 'text-[#7c5324]'
                        }`}
                      >
                        {t(`steps.${s}`)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        {/* ── 3. Active Step Stage Body ── */}
        <div className="relative z-[2] flex flex-col gap-3">
          {/* ════════════ STEP 1: START (RPG Cutscene Vignette + Mai Dialogue + Collectible Mission Badges) ════════════ */}
          {step === 'start' && (
            <div className="lq-card-in flex flex-col gap-3">
              {/* Animated Thematic Vignette Stage (tap for sparkles!) */}
              <div
                role="button"
                tabIndex={0}
                onClick={triggerStageSparkle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerStageSparkle();
                  }
                }}
                aria-label={t('quest.tapStageHint')}
                title={t('quest.tapStageHint')}
                className="lq-vignette-stage"
              >
                <ModuleStageVignette module={lesson.module} />

                {/* Top Floating Enamel Metadata Ribbon */}
                <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded-full border border-sky-300/70 bg-[#082f49]/90 px-2.5 py-0.5 text-xs font-extrabold text-sky-100 shadow">
                      {t('grade', { grade: lesson.grade })}
                    </span>
                    <span className="rounded-full border border-amber-300/70 bg-[#451a03]/90 px-2.5 py-0.5 text-xs font-extrabold text-amber-100 shadow">
                      {t(`difficulty.${lesson.difficulty}`)}
                    </span>
                    <span className="rounded-full border border-white/40 bg-black/65 px-2.5 py-0.5 text-xs font-extrabold text-white shadow">
                      {t('minutes', { count: lesson.minutes })}
                    </span>
                  </div>
                  <span className="rounded-full border border-amber-300 bg-gradient-to-b from-[#fef08a] to-[#f59e0b] px-2.5 py-0.5 font-display text-xs font-black text-[#451a03] shadow">
                    ★ {t('xp', { count: lesson.xp })}
                  </span>
                </div>

                {/* Bottom Module Banner */}
                <div className="pointer-events-none absolute bottom-2 right-2.5 flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 text-xs font-bold text-amber-100">
                  <Sparkles size={13} aria-hidden="true" className="text-amber-300" />
                  <span>{t(`modules.${lesson.module}`)}</span>
                </div>

                {stageSparkKey > 0 && (
                  <span
                    key={stageSparkKey}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 z-20"
                  >
                    {STAGE_SPARKS.map((v, idx) => (
                      <span
                        key={idx}
                        className="lq-splash-dot"
                        style={{
                          '--dx': v.dx,
                          '--dy': v.dy,
                          background: idx % 2 === 0 ? '#fde047' : '#67e8f9',
                        } as CSSProperties}
                      />
                    ))}
                  </span>
                )}
              </div>

              {/* RPG Mai Dialogue Box delivering the lesson Hook */}
              <div className="lq-dialogue-box">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={triggerMaiCheer}
                    aria-label={t('home.maiTapHint')}
                    title={t('home.maiTapHint')}
                    className="lq-mai-locket"
                  >
                    <img
                      key={maiJump}
                      src={MAI_CHIBI[MAI_MOODS[maiMoodIdx]]}
                      alt=""
                      aria-hidden="true"
                      className={`h-14 w-14 object-contain ${maiJump > 0 ? 'lq-mai-hop' : 'lq-mai-bob'}`}
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full border border-[#7c4a0d] bg-gradient-to-b from-[#fde68a] to-[#e2a838] px-2.5 py-0.5 font-display text-xs font-black uppercase tracking-wider text-[#341b04]">
                        {t('quest.maiSpeaker')}
                      </span>
                      <span aria-hidden="true" className="lq-pip-bounce text-xs font-black text-[#b45309]">
                        ▼
                      </span>
                    </div>
                    <p className="font-display text-base font-extrabold leading-snug text-[#2c1706] sm:text-lg">
                      “{t(`${base}.hook`)}”
                    </p>
                  </div>
                </div>
              </div>

              {/* Collectible Mission Badges */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <span className="font-display text-xs font-black uppercase tracking-wider text-[#653e14]">
                    {t('start.learn')}
                  </span>
                  <span className="rounded-full border border-[#c49752] bg-[#fffaf0] px-2.5 py-0.5 text-xs font-extrabold text-[#653e14]">
                    {t('quest.goalsCollected', {
                      count: collectedGoals.length,
                      total: objectives.length,
                    })}
                  </span>
                </div>
                <ul className="flex flex-col gap-1.5">
                  {objectives.map((o, i) => {
                    const got = collectedGoals.includes(i);
                    return (
                      <li key={o}>
                        <button
                          type="button"
                          aria-pressed={got}
                          onClick={() => toggleGoal(i)}
                          className="lq-mission-badge"
                        >
                          <span className={got ? 'lq-star-pop' : ''}>
                            <StarGemSvg lit={got} size={22} />
                          </span>
                          <span className="flex-1 text-sm font-bold leading-snug text-[#2c1706]">{o}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => go('explore')}
                className="lq-btn lq-btn-emerald w-full py-3 font-display text-base uppercase tracking-wide"
              >
                <span>{t('start.go')}</span>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          )}

          {/* ════════════ STEP 2: EXPLORE (1-Card-at-a-Time RPG Story Flip Deck) ════════════ */}
          {step === 'explore' && (
            <div className="lq-card-in flex flex-col gap-3">
              {/* Compact Thematic Stage Strip */}
              <div className="lq-vignette-stage cursor-default">
                <ModuleStageVignette module={lesson.module} compact />
                <div className="pointer-events-none absolute inset-x-3 bottom-2 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-amber-300/60 bg-black/65 px-2.5 py-0.5 font-display text-xs font-extrabold text-amber-200">
                    {t('quest.cardProgress', {
                      n: Math.min(conceptIdx + 1, lesson.concepts.length),
                      total: lesson.concepts.length,
                    })}
                  </span>
                  <div className="pointer-events-auto flex items-center gap-1.5">
                    {lesson.concepts.map((c, idx) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={t('quest.cardProgress', { n: idx + 1, total: lesson.concepts.length })}
                        aria-pressed={idx === conceptIdx}
                        onClick={() => {
                          playUiSound('click');
                          setConceptIdx(idx);
                        }}
                        className={`h-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                          idx === conceptIdx
                            ? 'w-7 bg-amber-300 shadow'
                            : idx < conceptIdx
                              ? 'w-2.5 bg-emerald-400'
                              : 'w-2.5 bg-white/45 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Discovery Card */}
              {currentConcept && (
                <article key={currentConcept} className="lq-parchment-card lq-card-in">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={triggerMaiCheer}
                      aria-label={t('home.maiTapHint')}
                      className="lq-mai-locket !h-12 !w-12"
                    >
                      <img
                        key={maiJump}
                        src={MAI_CHIBI[MAI_MOODS[(conceptIdx + maiMoodIdx) % MAI_MOODS.length]]}
                        alt=""
                        aria-hidden="true"
                        className={`h-11 w-11 object-contain ${maiJump > 0 ? 'lq-mai-hop' : 'lq-mai-bob'}`}
                      />
                    </button>
                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-[#7c4a03]">
                        {t('quest.discoveryLabel', { n: conceptIdx + 1 })}
                      </span>
                      <h3 className="mt-1 font-display text-base font-extrabold leading-snug text-[#2c1706] sm:text-lg">
                        {t(`${base}.concepts.${currentConcept}.title`)}
                      </h3>
                    </div>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#2c1706] sm:text-[15px]">
                    <RichText text={t(`${base}.concepts.${currentConcept}.body`)} />
                  </p>

                  {/* Card Flip Controls */}
                  {lesson.concepts.length > 1 && (
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#d8b474]/60 pt-2.5">
                      <button
                        type="button"
                        disabled={conceptIdx === 0}
                        onClick={() => {
                          playSfx('swipe', 0.25);
                          setConceptIdx((i) => Math.max(0, i - 1));
                        }}
                        className="lq-btn lq-btn-parchment !min-h-[38px] !px-3 text-xs"
                      >
                        <ChevronLeft size={16} aria-hidden="true" />
                        <span>{t('quest.prevCard')}</span>
                      </button>

                      {conceptIdx < lesson.concepts.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('swipe', 0.25);
                            setConceptIdx((i) => Math.min(lesson.concepts.length - 1, i + 1));
                          }}
                          className="lq-btn lq-btn-amber !min-h-[38px] !px-3.5 text-xs"
                        >
                          <span>{t('quest.nextCard')}</span>
                          <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800">
                          <StarGemSvg lit size={16} />
                          {t('quest.allCardsRead')}
                        </span>
                      )}
                    </div>
                  )}
                </article>
              )}

              {/* Optional "Go Deeper" Brass Crystal Scroll */}
              {lesson.deeper && (
                <details className="group rounded-2xl border-2 border-sky-600/60 bg-gradient-to-b from-sky-50 to-sky-100/90 px-3.5 py-2.5 shadow-sm">
                  <summary className="flex min-h-[40px] cursor-pointer list-none items-center gap-2 text-sm font-extrabold text-sky-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600">
                    <Sparkles size={18} aria-hidden="true" className="shrink-0 text-sky-700" />
                    <span className="flex-1">
                      {t('explore.deeper')}: {t(`${base}.deeper.title`)}
                    </span>
                    <span aria-hidden="true" className="ml-auto text-xs transition-transform group-open:rotate-90">
                      ▶
                    </span>
                  </summary>
                  <p className="mt-2 border-t border-sky-300/70 pt-2 text-sm leading-relaxed text-sky-950">
                    <RichText text={t(`${base}.deeper.body`)} />
                  </p>
                </details>
              )}
            </div>
          )}

          {/* ════════════ STEP 3: SEE IT (Illuminated Brass Observation Bay — Preserves ALL 32 Visuals!) ════════════ */}
          {step === 'see' && (
            <div className="lq-card-in flex flex-col gap-2.5">
              {/* Compact Mai Lab-Coach Banner */}
              <div className="flex items-center gap-2.5 rounded-2xl border-2 border-[#b58747] bg-gradient-to-r from-[#fffdf6] to-[#f8e7c2] px-3 py-2 shadow-sm">
                <button
                  type="button"
                  onClick={triggerMaiCheer}
                  aria-label={t('home.maiTapHint')}
                  className="lq-mai-locket !h-11 !w-11"
                >
                  <img
                    key={maiJump}
                    src={MAI_CHIBI[maiJump % 2 === 0 ? 'amazed' : 'starry']}
                    alt=""
                    aria-hidden="true"
                    className={`h-10 w-10 object-contain ${maiJump > 0 ? 'lq-mai-hop' : 'lq-mai-bob'}`}
                  />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-xs font-black uppercase tracking-wider text-[#8a4d0e]">
                    {t('quest.labStageTitle')}
                  </p>
                  <p className="text-xs font-bold leading-snug text-[#3d2107] sm:text-sm">
                    {t('quest.labStageHint')}
                  </p>
                </div>
              </div>

              {/* .lesson-motion: where "Always animate lesson drawings" applies (see visuals/motion.ts) */}
              <div className="lq-visual-bay lesson-motion">
                <Visual />
              </div>
            </div>
          )}

          {/* ════════════ STEP 4: REAL WORLD (Air-Mail Explorer Postcard + 3D Globe Flight) ════════════ */}
          {step === 'world' && (
            <div className="lq-card-in flex flex-col gap-3">
              <div className="lq-vignette-stage cursor-default">
                <ModuleStageVignette module={lesson.module} compact />
                <span className="pointer-events-none absolute bottom-2 left-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-black/65 px-2.5 py-0.5 font-display text-xs font-extrabold text-amber-200">
                  <BrassAirshipPinSvg size={15} />
                  {t('steps.world')}
                </span>
              </div>

              {/* Stamped Explorer Field Postcard */}
              <article className="lq-postcard">
                <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-[#2c1706] sm:text-lg">
                  <BrassAirshipPinSvg size={22} />
                  <span>{t(`${base}.world.title`)}</span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#2c1706] sm:text-[15px]">
                  {t(`${base}.world.body`)}
                </p>
              </article>

              {/* Mai's Golden "Did You Know?" Secret Note */}
              <div className="flex items-start gap-3 rounded-2xl border-2 border-amber-500 bg-gradient-to-b from-[#fffbeb] to-[#fef3c7] p-3 shadow-sm">
                <button
                  type="button"
                  onClick={triggerMaiCheer}
                  aria-label={t('home.maiTapHint')}
                  className="lq-mai-locket !h-12 !w-12"
                >
                  <img
                    key={maiJump}
                    src={MAI_CHIBI.amazed}
                    alt=""
                    aria-hidden="true"
                    className={`h-11 w-11 object-contain ${maiJump > 0 ? 'lq-mai-hop' : 'lq-mai-bob'}`}
                  />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 font-display text-xs font-black uppercase tracking-wider text-[#92400e]">
                    <StarGemSvg lit size={16} />
                    <span>{t('world.didYouKnow')}</span>
                  </p>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-[#451a03]">
                    {t(`${base}.didYouKnow`)}
                  </p>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <MapButton target={lesson.map} onExploreMap={onExploreMap} />
                {lesson.tour.length > 0 && <TourButton lessonId={lesson.id} stops={lesson.tour.length} />}
              </div>
            </div>
          )}

          {/* ════════════ STEP 5: QUICK CHECK (Star Treasure Chest Quest — Kept Mounted!) ════════════ */}
          {checkOpened && (
            <div hidden={step !== 'check'}>
              <QuickCheck
                lessonId={lesson.id}
                questions={lesson.questions}
                challenge={lesson.challenge}
                onProgress={onCheckProgress}
              />
            </div>
          )}

          {/* ════════════ STEP 6: REWARD (Overflowing Open Treasure Chest & Wax Explorer Diploma) ════════════ */}
          {step === 'reward' && (
            <div className="lq-card-in flex flex-col items-center gap-3.5 py-2 text-center">
              {/* Heroic Open Treasure Chest Banner */}
              <div className="relative flex w-full flex-col items-center gap-2 overflow-hidden rounded-2xl border-2 border-[#d9a036] bg-gradient-to-b from-[#172540] via-[#213a5e] to-[#0f3432] px-4 py-5 text-white shadow-lg">
                <div className="relative flex items-center justify-center gap-3">
                  <StarTreasureChestSvg open stars={check.total} size={96} pulseKey={1} />
                  <ExplorerWaxDiplomaSeal size={58} />
                </div>

                <h2 className="font-display text-xl font-black tracking-wide text-amber-200 sm:text-2xl">
                  {t('reward.title')}
                </h2>

                {/* 3-Star Rating Row */}
                <div className="flex items-center justify-center gap-2" aria-hidden="true">
                  {[1, 2, 3].map((n) => (
                    <span
                      key={n}
                      className="lq-star-pop"
                      style={{ animationDelay: `${n * 0.12}s` }}
                    >
                      <StarGemSvg lit={n <= starRating} size={32} />
                    </span>
                  ))}
                </div>

                <p className="rounded-full border border-amber-300/50 bg-black/35 px-3.5 py-1 text-sm font-extrabold text-amber-100">
                  {t('reward.score', { score: check.score, total: check.total })}
                </p>

                {/* Mai Cheering */}
                <div className="mt-1 flex items-center gap-2.5 rounded-xl border border-amber-200/35 bg-white/10 px-3 py-2 text-left">
                  <img
                    src={MAI_CHIBI.cheer}
                    alt=""
                    aria-hidden="true"
                    className="lq-mai-bob h-12 w-12 shrink-0 object-contain"
                  />
                  <p className="text-xs font-bold leading-snug text-amber-50 sm:text-sm">
                    {t('quest.rewardCheer', { title: t(`${base}.title`) })}
                  </p>
                </div>
              </div>

              {saving && <p role="status" className="text-sm font-bold text-[#653e14]">…</p>}

              {saved && saved.xpAwarded > 0 && (
                <p
                  role="status"
                  className="lq-star-pop flex w-full items-center justify-center gap-4 rounded-2xl border-2 border-[#78350f] bg-gradient-to-r from-[#fef08a] via-[#facc15] to-[#f59e0b] px-4 py-2.5 font-display text-base font-black text-[#451a03] shadow"
                >
                  <span>★ {t('reward.xp', { xp: saved.xpAwarded })}</span>
                  {saved.coinsAwarded > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <GameIcon name="pawCoin" size={22} />+{saved.coinsAwarded}
                    </span>
                  )}
                </p>
              )}

              {saved && saved.xpAwarded === 0 && (
                <p className="text-xs font-bold text-[#653e14]">{t('reward.already')}</p>
              )}
              {!loggedIn && (
                <p className="text-xs font-bold text-[#653e14]">{t('reward.guest')}</p>
              )}

              {saveError && (
                <div
                  role="alert"
                  className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-red-400 bg-red-50 px-3 py-2.5 text-sm font-bold text-red-900"
                >
                  <span>{t('reward.saveError')}</span>
                  <button
                    type="button"
                    onClick={() => void finish()}
                    className="lq-btn lq-btn-cobalt !min-h-[38px]"
                  >
                    {t('reward.retry')}
                  </button>
                </div>
              )}

              <div className="grid w-full gap-2.5 sm:grid-cols-2">
                <MapButton target={lesson.map} onExploreMap={onExploreMap} />
                {lesson.tour.length > 0 && <TourButton lessonId={lesson.id} stops={lesson.tour.length} />}
              </div>

              <div className="grid w-full grid-cols-2 gap-2.5">
                <button type="button" onClick={onHome} className="lq-btn lq-btn-parchment">
                  {t('reward.home')}
                </button>
                {nextLesson ? (
                  <button
                    type="button"
                    onClick={() => onOpenLesson(nextLesson.id)}
                    className="lq-btn lq-btn-emerald"
                  >
                    <span>{t('reward.next')}</span>
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                ) : (
                  <span />
                )}
              </div>
            </div>
          )}

          {/* ── 4. Bottom RPG Navigation Bar (steps 2–5) ── */}
          {step !== 'start' && step !== 'reward' && (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => go(STEPS[index - 1])}
                className="lq-btn lq-btn-parchment"
              >
                <ChevronLeft size={18} aria-hidden="true" />
                <span>{t('back')}</span>
              </button>

              {step === 'check' ? (
                <button
                  type="button"
                  disabled={!check.done}
                  onClick={() => void finish()}
                  className="lq-btn lq-btn-amber font-display uppercase tracking-wide"
                >
                  <span>{check.done ? t('quest.openChest') : t('check.finish')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => go(STEPS[index + 1])}
                  className="lq-btn lq-btn-emerald"
                >
                  <span>{t('next')}</span>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** "Take the tour": fly the 3D globe through the lesson's places, then come back to the lesson. */
function TourButton({ lessonId, stops }: { lessonId: string; stops: number }) {
  const { t } = useTranslation('learn');
  const { startTour } = useContext(LessonGlobeContext);
  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={() => {
          playSfx('whoosh', 0.4);
          startTour(lessonId);
        }}
        className="lq-btn lq-btn-emerald w-full"
      >
        <BrassAirshipPinSvg size={20} />
        <span>{t('globe.takeTour')}</span>
      </button>
      <p className="text-center text-xs font-bold text-[#653e14]">
        {t('globe.tourHint', { count: stops })}
      </p>
    </div>
  );
}

function MapButton({
  target,
  onExploreMap,
}: {
  target: MapTarget;
  onExploreMap: (t: MapTarget) => void;
}) {
  const { t } = useTranslation('learn');
  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={() => onExploreMap(target)}
        className="lq-btn lq-btn-cobalt w-full"
      >
        <BrassGlobeSvg size={20} />
        <span>{t('world.map')}</span>
      </button>
      <p className="text-center text-xs font-bold text-[#653e14]">
        {t(
          target.weather
            ? 'world.mapHintWeather'
            : target.wonder
              ? 'world.mapHint'
              : 'world.mapHintPlace'
        )}
      </p>
    </div>
  );
}
