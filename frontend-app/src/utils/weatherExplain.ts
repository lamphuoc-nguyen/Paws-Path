import type { Compass4, WeatherProbe } from '../services/weatherProbeApi';

/**
 * Kid-friendly reading of a weather probe: plain-language levels for temperature, rain and
 * wind, and the reasons the wind is blowing the way it is. Everything here is a pure function
 * of the numbers, so the card only has to translate the keys.
 */

const COMPASS8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
export type Compass8 = (typeof COMPASS8)[number];

export function compass8(deg: number): Compass8 {
    return COMPASS8[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

const COMPASS_DEG: Record<Compass8, number> = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };

function angleBetween(a: number, b: number): number {
    const d = Math.abs((((a - b) % 360) + 360) % 360);
    return d > 180 ? 360 - d : d;
}

export type TempLevel = 'freezing' | 'cold' | 'cool' | 'mild' | 'warm' | 'hot';
export function tempLevel(c: number): TempLevel {
    if (c < 0) return 'freezing';
    if (c < 10) return 'cold';
    if (c < 18) return 'cool';
    if (c < 25) return 'mild';
    if (c < 32) return 'warm';
    return 'hot';
}

/** Rain intensity bands (mm/h), as used by weather services. */
export type RainLevel = 'none' | 'drizzle' | 'light' | 'moderate' | 'heavy' | 'violent';
export function rainLevel(mmPerHour: number): RainLevel {
    if (mmPerHour < 0.05) return 'none';
    if (mmPerHour < 0.5) return 'drizzle';
    if (mmPerHour < 2.5) return 'light';
    if (mmPerHour < 7.6) return 'moderate';
    if (mmPerHour < 50) return 'heavy';
    return 'violent';
}

/** Simplified Beaufort scale (km/h) with something a child can picture for each step. */
export type WindLevel = 'calm' | 'light' | 'breeze' | 'strong' | 'gale' | 'storm';
export function windLevel(kmh: number): WindLevel {
    if (kmh < 2) return 'calm';
    if (kmh < 12) return 'light';
    if (kmh < 29) return 'breeze';
    if (kmh < 50) return 'strong';
    if (kmh < 89) return 'gale';
    return 'storm';
}

export type SkyKind = 'clear' | 'partly' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'showers' | 'thunder';
/** WMO weather code -> broad sky picture. */
export function skyKind(code: number): SkyKind {
    if (code === 0) return 'clear';
    if (code <= 2) return 'partly';
    if (code === 3) return 'cloudy';
    if (code === 45 || code === 48) return 'fog';
    if (code >= 51 && code <= 57) return 'drizzle';
    if (code >= 61 && code <= 67) return 'rain';
    if (code >= 80 && code <= 82) return 'showers';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    if (code >= 95) return 'thunder';
    return 'cloudy';
}

export type WindReason =
    | { key: 'pressure'; high: Compass4; low: Compass4; highHpa: number; lowHpa: number }
    | { key: 'flatPressure' }
    | { key: 'storm'; hpa: number }
    | { key: 'spin'; side: 'right' | 'left' }
    | { key: 'equator' }
    | { key: 'belt'; belt: 'trade' | 'westerlies' | 'polar'; usualFrom: Compass8; matches: boolean }
    | { key: 'monsoon'; season: 'summer' | 'winter' | 'switching' }
    | { key: 'mountain'; metres: number }
    | { key: 'calm' };

/** Below this pressure difference across ~600 km the push is too weak to call. */
const FLAT_PRESSURE_HPA = 1.5;

/**
 * Why the wind is blowing here, most important reason first:
 * pressure push (high -> low), Earth's spin, the usual wind belt for this latitude,
 * plus monsoon, storm and mountain notes where they apply.
 */
export function explainWind(p: WeatherProbe): WindReason[] {
    const reasons: WindReason[] = [];
    const lat = p.latitude;
    const north = lat >= 0;

    if (windLevel(p.windSpeed) === 'calm') reasons.push({ key: 'calm' });

    const entries = Object.entries(p.neighbours) as Array<[Compass4, number]>;
    if (entries.length >= 2) {
        const [high, highHpa] = entries.reduce((a, b) => (b[1] > a[1] ? b : a));
        const [low, lowHpa] = entries.reduce((a, b) => (b[1] < a[1] ? b : a));
        if (highHpa - lowHpa >= FLAT_PRESSURE_HPA) {
            reasons.push({ key: 'pressure', high, low, highHpa: Math.round(highHpa), lowHpa: Math.round(lowHpa) });
        } else {
            reasons.push({ key: 'flatPressure' });
        }
    }

    if (p.pressure > 0 && p.pressure < 1000) reasons.push({ key: 'storm', hpa: Math.round(p.pressure) });

    reasons.push(Math.abs(lat) < 5 ? { key: 'equator' } : { key: 'spin', side: north ? 'right' : 'left' });

    const abs = Math.abs(lat);
    const belt = abs < 30 ? 'trade' : abs < 60 ? 'westerlies' : 'polar';
    const usualFrom: Compass8 = belt === 'westerlies' ? (north ? 'SW' : 'NW') : north ? 'NE' : 'SE';
    if (!(belt === 'trade' && isMonsoonRegion(p))) {
        reasons.push({ key: 'belt', belt, usualFrom, matches: angleBetween(p.windFrom, COMPASS_DEG[usualFrom]) <= 67.5 });
    }

    const season = monsoonSeason(p);
    if (season) reasons.push({ key: 'monsoon', season });

    if (p.elevation >= 1500) reasons.push({ key: 'mountain', metres: Math.round(p.elevation) });

    return reasons;
}

/** South, Southeast and East Asia (roughly), where the monsoon replaces the trade winds. */
function isMonsoonRegion(p: WeatherProbe): boolean {
    return p.latitude >= 0 && p.latitude <= 35 && p.longitude >= 65 && p.longitude <= 135;
}

function monsoonSeason(p: WeatherProbe): 'summer' | 'winter' | 'switching' | null {
    if (!isMonsoonRegion(p)) return null;
    const month = Number(p.localTime.slice(5, 7)); // local month, 1-12
    if (month >= 5 && month <= 9) return 'summer';
    if (month >= 11 || month <= 3) return 'winter';
    return 'switching'; // April and October
}
