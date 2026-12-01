import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';

import type { useLandmarks, useLandmark3DView } from '../../hooks/useLandmarks';
import type { useWonder3D } from '../../hooks/useWonders';
import type { useWeatherProbe } from '../../hooks/useWeatherProbe';
import type { GraphicsTier, WeatherLayer } from '../../hooks/useWeather';
import type { WeatherTimeline } from '../../hooks/useWeatherTimeline';
import type { Wonder } from '../../services/wondersApi';
import { LESSON_FOR_WEATHER, LESSON_FOR_WONDER } from '../../config/lessons';
import { playSfx } from '../../utils/uiSound';
import LandmarkCard from '../HUD/LandmarkCard';
import WonderCard from '../HUD/WonderCard';
import WeatherProbeCard from '../HUD/WeatherProbeCard';
import WeatherPanel from '../HUD/WeatherPanel';

type Props = {
  landmark: ReturnType<typeof useLandmarks>;
  landmark3D: ReturnType<typeof useLandmark3DView>;
  stamp: ComponentProps<typeof LandmarkCard>['stamp'];
  onCloseLandmark: () => void;
  onLandmarkView3D: () => void;
  onLandmarkExit3D: () => void;

  wonder: Wonder | null;
  wonderJustFoundXp: number | null;
  wonder3D: ReturnType<typeof useWonder3D>;
  onCloseWonder: () => void;

  weatherLayer: WeatherLayer;
  weatherProbe: ReturnType<typeof useWeatherProbe>;
  weatherTimeline: WeatherTimeline;
  graphicsTier?: GraphicsTier;
  night?: boolean;

  onOpenLesson: (lessonId: string) => void;
};

/** The cards on the globe: the open landmark or wonder, the tapped spot's weather and the weather layer's panel. */
export default function GlobeCards({
  landmark, landmark3D, stamp, onCloseLandmark, onLandmarkView3D, onLandmarkExit3D,
  wonder, wonderJustFoundXp, wonder3D, onCloseWonder,
  weatherLayer, weatherProbe, weatherTimeline, graphicsTier = 'high', night = false, onOpenLesson,
}: Props) {
  const { t: tLearn } = useTranslation('learn');
  const weatherLessonId = LESSON_FOR_WEATHER[weatherLayer];
  const weatherLesson = weatherLessonId ? { title: tLearn(`lessons.${weatherLessonId}.title`), open: () => onOpenLesson(weatherLessonId) } : undefined;
  const { probe: probeWeather, close: closeWeatherProbe } = weatherProbe;

  return (
    <>
      {landmark.selectedId && (
        <div key={landmark.selectedId} className="contents pft-essential tr-card-lift">
          <LandmarkCard
            detail={landmark.detail}
            loading={landmark.loadingDetail}
            error={landmark.detailError}
            in3D={landmark3D.active}
            orbiting={landmark3D.orbiting}
            onRetry={landmark.retry}
            onClose={onCloseLandmark}
            onView3D={onLandmarkView3D}
            onExit3D={onLandmarkExit3D}
            onResumeOrbit={landmark3D.startOrbit}
            stamp={stamp}
            graphicsTier={graphicsTier}
            night={night}
          />
        </div>
      )}
      {wonder && (
        <div key={wonder.code} className="contents pft-essential tr-card-lift">
          <WonderCard
            wonder={wonder}
            justFoundXp={wonderJustFoundXp}
            in3D={wonder3D.active}
            orbiting={wonder3D.orbiting}
            onClose={onCloseWonder}
            onView3D={() => {
              playSfx('whoosh', 0.4);
              wonder3D.enter(wonder);
            }}
            onExit3D={() => wonder3D.exit(true)}
            onResumeOrbit={wonder3D.startOrbit}
            onLearn={LESSON_FOR_WONDER[wonder.code] ? () => onOpenLesson(LESSON_FOR_WONDER[wonder.code]) : undefined}
            graphicsTier={graphicsTier}
            night={night}
          />
        </div>
      )}
      {weatherLayer !== 'none' && !landmark.selectedId && !wonder && (
        <div className="contents pft-essential tr-card-lift">
          <WeatherProbeCard
            probe={weatherProbe}
            focus={weatherLayer}
            onClose={closeWeatherProbe}
            onRetry={() => weatherProbe.point && probeWeather(weatherProbe.point.lng, weatherProbe.point.lat)}
            lesson={weatherLesson}
            mapTime={Math.abs(weatherTimeline.offsetHours) >= 2 ? weatherTimeline.time : null}
          />
        </div>
      )}
      {weatherLayer !== 'none' && (
        <WeatherPanel layer={weatherLayer} timeline={weatherTimeline} lesson={weatherLesson} />
      )}
    </>
  );
}
