/**
 * MapTiler API key (tiles, styles, geocoding, terrain). Kept here instead of reading
 * `config.apiKey` from @maptiler/sdk, so the SDK (and the second MapLibre copy it bundles)
 * only downloads when a weather layer is turned on (see utils/maptilerWeather.ts).
 */
export const MAPTILER_KEY = 'BlEfBgEJM1KTHsL8GhXf';
