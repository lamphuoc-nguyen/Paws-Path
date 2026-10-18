import { Marker } from 'react-map-gl/maplibre';

import type { MapQuestion } from '../../../config/lessons';

type Props = {
  question: MapQuestion;
  tap: { lng: number; lat: number; right: boolean } | null;
  /** Show where the answer is (after a right tap). */
  reveal: boolean;
};

/** Where the player tapped (green or red), and the right place(s) once they've found it. */
export default function MapAskMarkers({ question, tap, reveal }: Props) {
  return (
    <>
      {reveal &&
        (question.targets ?? []).map((t) => (
          <Marker key={`${t.lng},${t.lat}`} longitude={t.lng} latitude={t.lat} anchor="center">
            <span aria-hidden="true" className="relative flex h-10 w-10 items-center justify-center">
              <span className="absolute inset-0 rounded-full border-4 border-[#22c55e] motion-safe:animate-ping" />
              <span className="h-4 w-4 rounded-full border-2 border-white bg-[#16a34a] shadow" />
            </span>
          </Marker>
        ))}
      {tap && (
        <Marker longitude={tap.lng} latitude={tap.lat} anchor="center">
          <span
            aria-hidden="true"
            className={`flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-white text-sm font-black text-white shadow-[0_2px_8px_rgba(0,0,0,0.5)] motion-safe:animate-pop-in ${
              tap.right ? 'bg-[#16a34a]' : 'bg-[#dc2626]'
            }`}
          >
            {tap.right ? '✓' : '✗'}
          </span>
        </Marker>
      )}
    </>
  );
}
