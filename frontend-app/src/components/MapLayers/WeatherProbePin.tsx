import { Marker } from 'react-map-gl/maplibre';
import { CloudSun } from 'lucide-react';

/** Marks the spot whose weather the card is showing: a pulsing ground ring and an upright pin. */
export default function WeatherProbePin({ lng, lat }: { lng: number; lat: number }) {
    return (
        <>
            <Marker longitude={lng} latitude={lat} anchor="center" pitchAlignment="map" rotationAlignment="map">
                <span aria-hidden="true" className="relative block h-16 w-16">
                    <span className="absolute inset-0 rounded-full border-4 border-sky-300 opacity-80 motion-safe:animate-ping" />
                    <span className="absolute inset-4 rounded-full border-4 border-sky-400 bg-sky-300/30" />
                </span>
            </Marker>
            <Marker longitude={lng} latitude={lat} anchor="bottom" pitchAlignment="viewport" rotationAlignment="viewport">
                <span aria-hidden="true" className="flex flex-col items-center drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]">
                    <span className="grid h-11 w-11 place-items-center rounded-full border-4 border-white bg-sky-500 text-white">
                        <CloudSun className="h-6 w-6" />
                    </span>
                    <span className="h-5 w-1.5 rounded-b bg-gradient-to-b from-white to-sky-700" />
                </span>
            </Marker>
        </>
    );
}
