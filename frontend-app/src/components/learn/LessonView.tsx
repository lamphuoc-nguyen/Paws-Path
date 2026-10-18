import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GamePanel, { GameWell } from '../HUD/skin/GamePanel';
import GameButton from '../HUD/skin/GameButton';
import GameIcon from '../HUD/skin/GameIcon';
import { ResultMedal, ResultRibbon } from '../review/ResultRibbons';
import type { Lesson, MapTarget } from '../../config/lessons';
import { lessonApi } from '../../services/lessonApi';
import type { LessonCompleteResult } from '../../services/lessonApi';
import { playSfx } from '../../utils/uiSound';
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

/** One lesson, a step per screen: start → explore → see → real world → quick check → reward. */
export default function LessonView({ lesson, loggedIn, nextLesson, onSaved, onHome, onOpenLesson, onExploreMap }: Props) {
  const { t } = useTranslation('learn');
  const base = `lessons.${lesson.id}`;
  const [step, setStep] = useState<Step>('start');
  const [check, setCheck] = useState({ done: false, score: 0, total: 0 });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<LessonCompleteResult | null>(null);
  const [saveError, setSaveError] = useState(false);
  const [checkOpened, setCheckOpened] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const index = STEPS.indexOf(step);
  const Visual = VISUALS[lesson.visual];

  // Each step starts at its top.
  useEffect(() => {
    topRef.current?.scrollIntoView({ block: 'start' });
  }, [step]);

  const onCheckProgress = useCallback((s: { done: boolean; score: number; total: number }) => setCheck(s), []);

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
    setStep(s);
  };

  return (
    <div ref={topRef} className="scroll-mt-14">
      {step === 'reward' && <ResultRibbon title={t('reward.title')} color="green" />}
      <GamePanel
        title={step === 'reward' ? undefined : `${lesson.icon} ${t(`${base}.title`)}`}
        headerColor={step === 'check' ? 'yellow' : 'green'}
        headerExtra={step === 'reward' ? undefined : <span className="shrink-0 text-xs font-black">{t('steps.label', { n: index + 1, total: STEPS.length - 1 })}</span>}
        bodyClassName={`flex flex-col gap-3 ${step === 'reward' ? 'pt-6' : ''}`}
        className="motion-safe:animate-pop-in"
      >
        {step !== 'reward' && (
          <ol className="flex gap-1" aria-label={t('steps.label', { n: index + 1, total: STEPS.length - 1 })}>
            {STEPS.slice(0, -1).map((s, i) => (
              <li key={s} className="flex-1" aria-current={s === step ? 'step' : undefined}>
                <span className={`block h-1.5 rounded-full ${i <= index ? 'bg-[#16a34a]' : 'bg-[#2b2f45]/15'}`} />
                <span className={`mt-0.5 hidden text-[10px] font-black uppercase tracking-wide sm:block ${s === step ? 'text-[#2b2f45]' : 'text-[#4a4f68]/70'}`}>{t(`steps.${s}`)}</span>
              </li>
            ))}
          </ol>
        )}

        {step === 'start' && (
          <>
            <div className="flex flex-wrap gap-1.5 text-[11px] font-black uppercase tracking-wide">
              <span className="rounded-full bg-[#e3effb] px-2 py-0.5 text-[#0b4f8a]">{t('grade', { grade: lesson.grade })}</span>
              <span className="rounded-full bg-[#fdf1d6] px-2 py-0.5 text-[#7c4a03]">{t(`difficulty.${lesson.difficulty}`)}</span>
              <span className="rounded-full bg-white px-2 py-0.5 ring-1 ring-[#c7cbd6]">{t('minutes', { count: lesson.minutes })}</span>
              <span className="rounded-full bg-[#fef3c7] px-2 py-0.5 text-[#7c4a03]">{t('xp', { count: lesson.xp })}</span>
            </div>
            <p className="font-display text-lg font-extrabold leading-snug sm:text-xl">{t(`${base}.hook`)}</p>
            <GameWell className="px-3 py-2">
              <p className="text-xs font-black uppercase tracking-wide text-[#4a4f68]">{t('start.learn')}</p>
              <ul className="mt-1 flex flex-col gap-1 text-sm">
                {(t(`${base}.objectives`, { returnObjects: true }) as string[]).map((o) => (
                  <li key={o} className="flex items-start gap-1.5">
                    <GameIcon name="checked" size={16} className="mt-0.5 shrink-0" />
                    {o}
                  </li>
                ))}
              </ul>
            </GameWell>
            <GameButton color="green" size="lg" className="w-full" onClick={() => go('explore')}>{t('start.go')}</GameButton>
          </>
        )}

        {step === 'explore' && (
          <>
            {lesson.concepts.map((c) => (
              <GameWell key={c} className="px-3 py-2">
                <h3 className="font-display text-base font-extrabold">{t(`${base}.concepts.${c}.title`)}</h3>
                <p className="mt-1 text-sm leading-relaxed">
                  <RichText text={t(`${base}.concepts.${c}.body`)} />
                </p>
              </GameWell>
            ))}
            {lesson.deeper && (
              <details className="group rounded-xl bg-[#e3effb] px-3 py-2 ring-1 ring-[#9cc3ea]">
                <summary className="flex min-h-[40px] cursor-pointer list-none items-center gap-2 text-sm font-extrabold text-[#0b4f8a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a]">
                  <GameIcon name="magnifier" size={20} />
                  {t('explore.deeper')}: {t(`${base}.deeper.title`)}
                  <span aria-hidden="true" className="ml-auto transition-transform group-open:rotate-90">▶</span>
                </summary>
                <p className="mt-1 text-sm leading-relaxed">
                  <RichText text={t(`${base}.deeper.body`)} />
                </p>
              </details>
            )}
          </>
        )}

        {/* .lesson-motion: where "Always animate lesson drawings" applies (see visuals/motion.ts) */}
        {step === 'see' && (
          <div className="lesson-motion">
            <Visual />
          </div>
        )}

        {step === 'world' && (
          <>
            <GameWell className="px-3 py-2">
              <h3 className="flex items-center gap-1.5 font-display text-base font-extrabold">
                <GameIcon name="pin" size={20} />
                {t(`${base}.world.title`)}
              </h3>
              <p className="mt-1 text-sm leading-relaxed">{t(`${base}.world.body`)}</p>
            </GameWell>
            <div className="rounded-xl bg-[#fff7e0] px-3 py-2 ring-1 ring-[#f2b705]">
              <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-[#7c4a03]">
                <GameIcon name="star" size={18} />
                {t('world.didYouKnow')}
              </p>
              <p className="mt-1 text-sm leading-relaxed">{t(`${base}.didYouKnow`)}</p>
            </div>
            <MapButton target={lesson.map} onExploreMap={onExploreMap} />
            {lesson.tour.length > 0 && <TourButton lessonId={lesson.id} stops={lesson.tour.length} />}
          </>
        )}

        {/* Kept mounted once opened, so going back a step doesn't wipe the answers. */}
        {checkOpened && (
          <div hidden={step !== 'check'}>
            <QuickCheck lessonId={lesson.id} questions={lesson.questions} challenge={lesson.challenge} onProgress={onCheckProgress} />
          </div>
        )}

        {step === 'reward' && (
          <>
            <ResultMedal score={check.score} max={check.total} label={t('reward.score', { score: check.score, total: check.total })} />
            {saving && <p role="status" className="text-center text-sm font-bold">…</p>}
            {saved && saved.xpAwarded > 0 && (
              <p role="status" className="flex items-center justify-center gap-3 rounded-lg bg-gradient-to-r from-[#fde047] to-[#f59e0b] px-3 py-2 text-sm font-black text-[#4a2c00] motion-safe:animate-pop-in">
                <span>{t('reward.xp', { xp: saved.xpAwarded })}</span>
                {saved.coinsAwarded > 0 && (
                  <span className="inline-flex items-center gap-1"><GameIcon name="pawCoin" size={20} />+{saved.coinsAwarded}</span>
                )}
              </p>
            )}
            {saved && saved.xpAwarded === 0 && <p className="text-center text-xs font-semibold text-[#4a4f68]">{t('reward.already')}</p>}
            {!loggedIn && <p className="text-center text-xs font-semibold text-[#4a4f68]">{t('reward.guest')}</p>}
            {saveError && (
              <div role="alert" className="flex flex-col items-center gap-2 text-center text-sm font-bold">
                {t('reward.saveError')}
                <GameButton size="sm" color="blue" onClick={() => void finish()}>{t('reward.retry')}</GameButton>
              </div>
            )}
            <MapButton target={lesson.map} onExploreMap={onExploreMap} />
            {lesson.tour.length > 0 && <TourButton lessonId={lesson.id} stops={lesson.tour.length} />}
            <div className="grid grid-cols-2 gap-2">
              <GameButton color="grey" onClick={onHome}>{t('reward.home')}</GameButton>
              {nextLesson ? (
                <GameButton color="green" onClick={() => onOpenLesson(nextLesson.id)}>{t('reward.next')}</GameButton>
              ) : (
                <span />
              )}
            </div>
          </>
        )}

        {step !== 'start' && step !== 'reward' && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <GameButton color="grey" onClick={() => go(STEPS[index - 1])}>{t('back')}</GameButton>
            {step === 'check' ? (
              <GameButton color="green" disabled={!check.done} onClick={() => void finish()}>{t('check.finish')}</GameButton>
            ) : (
              <GameButton color="green" onClick={() => go(STEPS[index + 1])}>{t('next')}</GameButton>
            )}
          </div>
        )}
      </GamePanel>
    </div>
  );
}

/** "Take the tour": fly the 3D globe through the lesson's places, then come back to the lesson. */
function TourButton({ lessonId, stops }: { lessonId: string; stops: number }) {
  const { t } = useTranslation('learn');
  const { startTour } = useContext(LessonGlobeContext);
  return (
    <div className="flex flex-col gap-1">
      <GameButton
        color="green"
        icon={<GameIcon name="pin" size={22} />}
        onClick={() => {
          playSfx('whoosh', 0.4);
          startTour(lessonId);
        }}
        className="w-full"
      >
        {t('globe.takeTour')}
      </GameButton>
      <p className="text-center text-xs font-semibold text-[#4a4f68]">{t('globe.tourHint', { count: stops })}</p>
    </div>
  );
}

function MapButton({ target, onExploreMap }: { target: MapTarget; onExploreMap: (t: MapTarget) => void }) {
  const { t } = useTranslation('learn');
  return (
    <div className="flex flex-col gap-1">
      <GameButton color="blue" icon={<GameIcon name="planet" size={22} />} onClick={() => onExploreMap(target)} className="w-full">
        {t('world.map')}
      </GameButton>
      <p className="text-center text-xs font-semibold text-[#4a4f68]">
        {t(target.weather ? 'world.mapHintWeather' : target.wonder ? 'world.mapHint' : 'world.mapHintPlace')}
      </p>
    </div>
  );
}
