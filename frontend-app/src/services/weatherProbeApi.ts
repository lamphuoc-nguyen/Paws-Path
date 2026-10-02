import { config as maptilerConfig } from '@maptiler/sdk';

/**
 * Point weather for the "tap the map" weather card.
 * Current conditions come from Open-Meteo (free, no key); the spot plus four neighbours
 * (about 300 km N/E/S/W) are fetched in one call so the card can show where the air is
 * being pushed from (high pressure) and to (low pressure).
 */

export type Compass4 = 'N' | 'E' | 'S' | 'W';

export type WeatherProbe = {
    latitude: number;
    longitude: number;
    /** Local time at the spot, ISO without offset (e.g. "2026-10-02T23:45"). */
    localTime: string;
    isDay: boolean;
    weatherCode: number;
    temperature: number;
    feelsLike: number;
    humidity: number;
    /** Rain/snow falling right now, as a rate in mm per hour. */
    rainRate: number;
    /** Expected total for the whole local day, in mm. */
    rainToday: number;
    windSpeed: number; // km/h
    windGusts: number; // km/h
    /** Direction the wind blows FROM, in degrees (0 = from the north). */
    windFrom: number;
    pressure: number; // hPa, sea level
    elevation: number; // m
    /** Sea-level pressure about 300 km away in each direction (missing if that call failed). */
    neighbours: Partial<Record<Compass4, number>>;
};

const CURRENT = [
    'temperature_2m',
    'apparent_temperature',
    'relative_humidity_2m',
    'precipitation',
    'weather_code',
    'is_day',
    'wind_speed_10m',
    'wind_direction_10m',
    'wind_gusts_10m',
    'pressure_msl',
].join(',');

/** How far the pressure neighbours are, in degrees of latitude (~330 km). */
const NEIGHBOUR_DEG = 3;

type OpenMeteoPoint = {
    elevation: number;
    current: Record<string, number | string> & { time: string; interval: number };
    daily?: { precipitation_sum?: number[] };
};

function neighbourPoints(lat: number, lng: number): Array<[Compass4, number, number]> {
    const dLng = NEIGHBOUR_DEG / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    const wrap = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
    const clampLat = (x: number) => Math.max(-89, Math.min(89, x));
    return [
        ['N', clampLat(lat + NEIGHBOUR_DEG), lng],
        ['E', lat, wrap(lng + dLng)],
        ['S', clampLat(lat - NEIGHBOUR_DEG), lng],
        ['W', lat, wrap(lng - dLng)],
    ];
}

export async function fetchWeatherAt(lat: number, lng: number, signal?: AbortSignal): Promise<WeatherProbe> {
    const around = neighbourPoints(lat, lng);
    const lats = [lat, ...around.map((p) => p[1])].map((v) => v.toFixed(3)).join(',');
    const lngs = [lng, ...around.map((p) => p[2])].map((v) => v.toFixed(3)).join(',');
    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}` +
        `&current=${CURRENT}&daily=precipitation_sum&timezone=auto&forecast_days=1&wind_speed_unit=kmh`;

    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`weather ${res.status}`);
    const body = (await res.json()) as OpenMeteoPoint | OpenMeteoPoint[];
    const points = Array.isArray(body) ? body : [body];
    const here = points[0];
    const c = here.current;
    const num = (k: string) => Number(c[k] ?? 0);

    const neighbours: WeatherProbe['neighbours'] = {};
    around.forEach(([dir], i) => {
        const p = points[i + 1]?.current?.pressure_msl;
        if (typeof p === 'number') neighbours[dir] = p;
    });

    return {
        latitude: lat,
        longitude: lng,
        localTime: c.time,
        isDay: num('is_day') === 1,
        weatherCode: num('weather_code'),
        temperature: num('temperature_2m'),
        feelsLike: num('apparent_temperature'),
        humidity: num('relative_humidity_2m'),
        // "current" precipitation is the total over the last interval (15 min): scale to mm/h.
        rainRate: (num('precipitation') * 3600) / (c.interval || 3600),
        rainToday: here.daily?.precipitation_sum?.[0] ?? 0,
        windSpeed: num('wind_speed_10m'),
        windGusts: num('wind_gusts_10m'),
        windFrom: num('wind_direction_10m'),
        pressure: num('pressure_msl'),
        elevation: here.elevation ?? 0,
        neighbours,
    };
}

/** Region-level place name for the spot ("Hà Nội, Vietnam", "Pacific Ocean"), or null. */
export async function fetchPlaceName(lat: number, lng: number, lang: string, signal?: AbortSignal): Promise<string | null> {
    try {
        const url =
            `https://api.maptiler.com/geocoding/${lng.toFixed(4)},${lat.toFixed(4)}.json` +
            `?key=${maptilerConfig.apiKey}&language=${lang.startsWith('vi') ? 'vi' : 'en'}&types=region,country,continental_marine`;
        const res = await fetch(url, { signal });
        if (!res.ok) return null;
        const body = (await res.json()) as { features?: Array<{ place_name?: string }> };
        return body.features?.[0]?.place_name ?? null;
    } catch {
        return null;
    }
}
