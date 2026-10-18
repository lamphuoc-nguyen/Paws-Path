import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import GamePanel from '../../HUD/skin/GamePanel';
import GameButton from '../../HUD/skin/GameButton';
import { lessonById } from '../../../config/lessons';
import type { LessonTour } from '../../../hooks/useLearn';
import PlateLegend from './PlateLegend';

type Props = {
  tour: LessonTour;
  onStep: (index: number) => void;
  /** Leave the tour and go back to the lesson. */
  onEnd: () => void;
};

/** The story card for each stop of a lesson's globe tour (the camera flies there as it opens). */
export default function LessonTourCard({ tour, onStep, onEnd }: Props) {
  const { t } = useTranslation('learn');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lesson = lessonById(tour.lessonId);
  const stop = lesson?.tour[tour.index];

  // Move focus to each new stop, so screen readers hear it and keyboards can carry on.
  useEffect(() => {
    headingRef.current?.focus();
  }, [tour.index]);

  // Esc leaves the tour.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onEnd();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onEnd]);

  if (!lesson || !stop) return null;
  const last = tour.index === lesson.tour.length - 1;
  const base = `lessons.${lesson.id}.tour.${stop.id}`;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[66] flex justify-center p-2 sm:p-4">
      <GamePanel
        title={`${lesson.icon} ${t('globe.tourOf', { title: t(`lessons.${lesson.id}.title`) })}`}
        headerColor="green"
        headerExtra={<span className="shrink-0 text-xs font-black">{t('globe.stop', { n: tour.index + 1, total: lesson.tour.length })}</span>}
        className="pointer-events-auto w-full max-w-md shadow-[0_8px_24px_rgba(0,0,0,0.45)] motion-safe:animate-pop-in"
        bodyClassName="flex flex-col gap-2"
      >
        <section aria-live="polite" className="flex flex-col gap-1">
          <h2 ref={headingRef} tabIndex={-1} className="font-display text-lg font-extrabold leading-tight focus:outline-none">
            {t(`${base}.title`)}
          </h2>
          <p className="text-sm leading-snug">{t(`${base}.body`)}</p>
        </section>
        {stop.layer === 'plates' && <PlateLegend />}
        <ol className="flex justify-center gap-1.5" aria-hidden="true">
          {lesson.tour.map((s, i) => (
            <li key={s.id} className={`h-2 w-2 rounded-full ${i === tour.index ? 'bg-[#16a34a]' : 'bg-[#2b2f45]/20'}`} />
          ))}
        </ol>
        <div className="grid grid-cols-2 gap-2">
          {tour.index > 0 ? (
            <GameButton color="grey" onClick={() => onStep(tour.index - 1)}>{t('globe.back')}</GameButton>
          ) : (
            <GameButton color="grey" onClick={onEnd}>{t('globe.end')}</GameButton>
          )}
          {last ? (
            <GameButton color="green" onClick={onEnd}>{t('globe.finish')}</GameButton>
          ) : (
            <GameButton color="green" onClick={() => onStep(tour.index + 1)}>{t('globe.next')}</GameButton>
          )}
        </div>
      </GamePanel>
    </div>
  );
}
