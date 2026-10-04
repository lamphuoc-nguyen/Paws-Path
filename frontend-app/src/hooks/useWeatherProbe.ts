import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchPlaceName, fetchWeatherAt } from '../services/weatherProbeApi';
import type { WeatherProbe } from '../services/weatherProbeApi';

export type WeatherProbeState = {
    point: { lng: number; lat: number } | null;
    status: 'idle' | 'loading' | 'ok' | 'error';
    data: WeatherProbe | null;
    place: string | null;
};

const IDLE: WeatherProbeState = { point: null, status: 'idle', data: null, place: null };

/** "Tap the map" weather: fetches conditions and a place name for one point at a time. */
export function useWeatherProbe(lang: string) {
    const [state, setState] = useState<WeatherProbeState>(IDLE);
    const abortRef = useRef<AbortController | null>(null);

    const probe = useCallback((lng: number, lat: number) => {
        abortRef.current?.abort();
        const ctrl = new AbortController();
        abortRef.current = ctrl;
        setState({ point: { lng, lat }, status: 'loading', data: null, place: null });

        void fetchPlaceName(lat, lng, lang, ctrl.signal).then((place) => {
            if (!ctrl.signal.aborted) setState((s) => ({ ...s, place }));
        });
        fetchWeatherAt(lat, lng, ctrl.signal)
            .then((data) => {
                if (!ctrl.signal.aborted) setState((s) => ({ ...s, status: 'ok', data }));
            })
            .catch(() => {
                if (!ctrl.signal.aborted) setState((s) => ({ ...s, status: 'error' }));
            });
    }, [lang]);

    const close = useCallback(() => {
        abortRef.current?.abort();
        abortRef.current = null;
        setState(IDLE);
    }, []);

    useEffect(() => () => abortRef.current?.abort(), []);

    return { ...state, probe, close };
}
