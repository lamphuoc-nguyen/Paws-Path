import { useCallback, useState } from 'react';

import type { MapQuestion } from '../config/lessons';
import { playSfx } from '../utils/uiSound';

/** A quiz question being answered on the globe: the lesson panel steps aside until it's done. */
export interface MapAsk {
  lessonId: string;
  question: MapQuestion;
  /** i18n base of the question (its prompt and explain). */
  base: string;
  /** Called on every tap, right or wrong (the quiz counts first-try answers). */
  onAnswer: (right: boolean) => void;
}

/** A lesson's globe tour in progress: which lesson, and which stop. */
export interface LessonTour {
  lessonId: string;
  index: number;
}

/**
 * Whether the Learn panel is open, and on which lesson (null = the lesson list). While a tour or a
 * map question is running the panel stays mounted but hidden (`away`), so the lesson keeps its place.
 */
export function useLearn() {
  const [open, setOpen] = useState(false);
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [tour, setTour] = useState<LessonTour | null>(null);
  const [mapAsk, setMapAsk] = useState<MapAsk | null>(null);
  const openHome = useCallback(() => {
    playSfx('bookOpen');
    setLessonId(null);
    setOpen(true);
  }, []);
  const openLesson = useCallback((id: string) => {
    playSfx('bookOpen');
    setTour(null);
    setMapAsk(null);
    setLessonId(id);
    setOpen(true);
  }, []);
  const close = useCallback(() => {
    setTour(null);
    setMapAsk(null);
    setOpen(false);
  }, []);
  /** Fly through a lesson's places; ending the tour shows that lesson again. */
  const startTour = useCallback((id: string, index = 0) => {
    setMapAsk(null);
    setLessonId(id);
    setOpen(true);
    setTour({ lessonId: id, index });
  }, []);
  const tourStep = useCallback((index: number) => setTour((t) => (t ? { ...t, index } : t)), []);
  const endTour = useCallback(() => setTour(null), []);
  const askOnMap = useCallback((ask: MapAsk) => {
    setTour(null);
    setMapAsk(ask);
  }, []);
  const endMapAsk = useCallback(() => setMapAsk(null), []);
  return {
    open,
    lessonId,
    setLessonId,
    openHome,
    openLesson,
    close,
    tour,
    startTour,
    tourStep,
    endTour,
    mapAsk,
    askOnMap,
    endMapAsk,
    away: !!tour || !!mapAsk,
  };
}
