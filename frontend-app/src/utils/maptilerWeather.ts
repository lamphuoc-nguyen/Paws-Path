import { MAPTILER_KEY } from '../config/maptiler';

export type WeatherModule = typeof import('@maptiler/weather');

let loading: Promise<WeatherModule> | null = null;
let session: unknown;

/**
 * Loads @maptiler/weather and the MapTiler SDK it runs on (~1.7 MB with its own MapLibre copy)
 * the first time a weather layer is turned on, instead of with the map. Retried on failure.
 */
export function loadWeather(): Promise<WeatherModule> {
  loading ??= Promise.all([import('@maptiler/sdk'), import('@maptiler/weather')])
    .then(([sdk, weather]) => {
      sdk.config.apiKey = MAPTILER_KEY;
      session = sdk.config.session;
      return weather;
    })
    .catch((err) => {
      loading = null;
      throw err;
    });
  return loading;
}

/** The SDK's session value for the weather SDK's polyfilled map (a default until the SDK has loaded). */
export function maptilerSessionId(): unknown {
  return session ?? 'default-session-id';
}
