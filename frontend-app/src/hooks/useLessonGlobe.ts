import { useCallback, useState } from 'react';
import type { RefObject } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';

import { lessonById } from '../config/lessons';
import type { MapTarget, TourStop } from '../config/lessons';
import type { MapAsk, useLearn } from './useLearn';
import { isMapAnswer } from '../utils/mapAnswer';
import { playSfx } from '../utils/uiSound';

/** A lesson question answered on the globe: the player's last tap, and whether they've found it. */
export interface AskState {
  tap: { lng: number; lat: number; right: boolean } | null;
  solved: boolean;
}

/**
 * Lessons on the main globe: "explore on the map", the globe tours (the camera flies stop to stop)
 * and quiz questions answered by tapping the globe. `showGlobe` leaves whatever card is open and
 * shows the globe, with a weather layer when the lesson needs one.
 */
export function useLessonGlobe(
  learn: ReturnType<typeof useLearn>,
  mapRef: RefObject<MapRef | null>,
  showGlobe: (weather?: MapTarget['weather']) => void,
) {
  const [askState, setAskState] = useState<AskState>({ tap: null, solved: false });
  const { close: closeLearn, startTour, tourStep, askOnMap, mapAsk, tour, open } = learn;

  /** A tap on the globe while a question is open: it is the answer (true when a question took it). */
  const answerTap = useCallback((lng: number, lat: number): boolean => {
    if (!mapAsk) return false;
    if (askState.solved) return true;
    const right = isMapAnswer(mapAsk.question, lng, lat);
    setAskState({ tap: { lng, lat, right }, solved: right });
    mapAsk.onAnswer(right);
    return true;
  }, [mapAsk, askState.solved]);

  // "Explore on the map" from a lesson: close the lesson and fly to the place.
  const exploreFromLesson = useCallback((target: MapTarget) => {
    closeLearn();
    showGlobe(target.weather);
    playSfx('whoosh', 0.4);
    mapRef.current?.getMap().flyTo({ center: [target.lng, target.lat], zoom: target.zoom, pitch: 0, bearing: 0, duration: 3000, essential: true });
  }, [closeLearn, showGlobe, mapRef]);

  // A lesson's globe tour: the camera flies to each stop (tilted for mountains and coasts).
  const flyToTourStop = useCallback((stop: TourStop) => {
    showGlobe(stop.weather);
    mapRef.current?.getMap().flyTo({ center: [stop.lng, stop.lat], zoom: stop.zoom, pitch: stop.pitch ?? 0, bearing: stop.bearing ?? 0, duration: 3200, essential: true });
  }, [showGlobe, mapRef]);
  const startLessonTour = useCallback((lessonId: string, index = 0) => {
    const stop = lessonById(lessonId)?.tour[index];
    if (!stop) return;
    playSfx('whoosh', 0.4);
    startTour(lessonId, index);
    flyToTourStop(stop);
  }, [startTour, flyToTourStop]);
  const goToTourStop = useCallback((index: number) => {
    const stop = tour ? lessonById(tour.lessonId)?.tour[index] : undefined;
    if (!stop) return;
    playSfx('swipe', 0.3);
    tourStep(index);
    flyToTourStop(stop);
  }, [tour, tourStep, flyToTourStop]);

  // A quiz question answered on the globe: fly out to a view where the answer can be found.
  const askOnGlobe = useCallback((ask: MapAsk) => {
    setAskState({ tap: null, solved: false });
    askOnMap(ask);
    showGlobe();
    playSfx('whoosh', 0.4);
    const { view } = ask.question;
    mapRef.current?.getMap().flyTo({ center: [view.lng, view.lat], zoom: view.zoom, pitch: 0, bearing: 0, duration: 2600, essential: true });
  }, [askOnMap, showGlobe, mapRef]);

  // The data layer (plate boundaries) the current tour stop or map question asks for.
  const tourStop = tour ? lessonById(tour.lessonId)?.tour[tour.index] : undefined;
  const globeLayer = open ? (mapAsk?.question.layer ?? tourStop?.layer) : undefined;

  return { askState, answerTap, exploreFromLesson, startLessonTour, goToTourStop, askOnGlobe, globeLayer };
}
