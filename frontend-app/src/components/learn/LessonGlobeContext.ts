import { createContext } from 'react';

import type { MapAsk } from '../../hooks/useLearn';

/** Lets a lesson hand over to the 3D globe: a guided tour, or a question answered by tapping it. */
export const LessonGlobeContext = createContext<{
  startTour: (lessonId: string) => void;
  askOnMap: (ask: MapAsk) => void;
}>({ startTour: () => undefined, askOnMap: () => undefined });
