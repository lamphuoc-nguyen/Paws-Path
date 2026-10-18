import { lazy, Suspense, type ComponentProps } from 'react';

import type { useLearn } from '../../hooks/useLearn';
import type { AskState } from '../../hooks/useLessonGlobe';
import LessonTourCard from '../learn/globe/LessonTourCard';
import MapAskBanner from '../learn/globe/MapAskBanner';
// The Learn panel is opened on demand: keep it (and its lessons) out of the main bundle.
const LearnPanel = lazy(() => import('../learn/LearnPanel'));

type PanelProps = ComponentProps<typeof LearnPanel>;

type Props = {
  learn: ReturnType<typeof useLearn>;
  loggedIn: boolean;
  onExploreMap: PanelProps['onExploreMap'];
  onStartTour: PanelProps['onStartTour'];
  onAskOnMap: PanelProps['onAskOnMap'];
  onProgress: PanelProps['onProgress'];
  onTourStep: ComponentProps<typeof LessonTourCard>['onStep'];
  askState: AskState;
};

/** The open lesson: the Learn panel, or on the globe the tour's story card or the question being answered by tapping. */
export default function LessonOverlays({ learn, loggedIn, onExploreMap, onStartTour, onAskOnMap, onProgress, onTourStep, askState }: Props) {
  if (!learn.open) return null;
  return (
    <>
      <Suspense fallback={null}>
        <LearnPanel
          learn={learn}
          loggedIn={loggedIn}
          onExploreMap={onExploreMap}
          onStartTour={onStartTour}
          onAskOnMap={onAskOnMap}
          onProgress={onProgress}
        />
      </Suspense>
      {learn.tour && <LessonTourCard tour={learn.tour} onStep={onTourStep} onEnd={learn.endTour} />}
      {learn.mapAsk && (
        <MapAskBanner ask={learn.mapAsk} result={askState.solved ? 'right' : askState.tap ? 'wrong' : 'open'} onBack={learn.endMapAsk} />
      )}
    </>
  );
}
