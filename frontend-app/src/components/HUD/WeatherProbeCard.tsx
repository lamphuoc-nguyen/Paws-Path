import type { ReactNode } from 'react';
import {
    ArrowUp,
    Cloud,
    CloudDrizzle,
    CloudFog,
    CloudLightning,
    CloudMoon,
    CloudRain,
    CloudSnow,
    CloudSun,
    Droplets,
    Loader2,
    Moon,
    RotateCw,
    Sun,
    Thermometer,
    Wind,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { WeatherLayer } from '../../hooks/useWeather';
import type { WeatherProbeState } from '../../hooks/useWeatherProbe';
import { compass8, explainWind, rainLevel, skyKind, tempLevel, windLevel } from '../../utils/weatherExplain';
import type { SkyKind, WindReason } from '../../utils/weatherExplain';
import GameButton from './skin/GameButton';
import GameIcon from './skin/GameIcon';
import type { GameIconName } from './skin/gameIcons';
import GameIconButton from './skin/GameIconButton';
import GamePanel, { GameWell } from './skin/GamePanel';

type Props = {
    probe: WeatherProbeState;
    /** The weather layer on the map: its section is listed first. */
    focus: WeatherLayer;
    onClose: () => void;
    onRetry: () => void;
    /** Opens the lesson that explains this weather layer (and its title for the button). */
    lesson?: { title: string; open: () => void };
    /** Set when the map's timeline is away from now (unix seconds): the card says it shows now. */
    mapTime?: number | null;
};

const SKY_ICON: Record<SkyKind, { day: LucideIcon; night: LucideIcon }> = {
    clear: { day: Sun, night: Moon },
    partly: { day: CloudSun, night: CloudMoon },
    cloudy: { day: Cloud, night: Cloud },
    fog: { day: CloudFog, night: CloudFog },
    drizzle: { day: CloudDrizzle, night: CloudDrizzle },
    rain: { day: CloudRain, night: CloudRain },
    showers: { day: CloudRain, night: CloudRain },
    snow: { day: CloudSnow, night: CloudSnow },
    thunder: { day: CloudLightning, night: CloudLightning },
};

/** Skies the game icon pack draws (the rest use line icons: the pack has no sun, rain or snow). */
const SKY_GAME_ICON: Partial<Record<SkyKind, GameIconName>> = { cloudy: 'cloud', fog: 'cloud', thunder: 'storm' };

const oneDecimal = (n: number) => (Math.round(n * 10) / 10).toString();

function Section({ icon: Icon, title, accent, children }: { icon: LucideIcon; title: string; accent: string; children: ReactNode }) {
    return (
        <section>
            <GameWell className="px-2.5 py-2">
                <h3 className="mb-1 flex items-center gap-1.5 text-xs font-black uppercase tracking-wide" style={{ color: accent }}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {title}
                </h3>
                <div className="space-y-1 text-sm leading-relaxed">{children}</div>
            </GameWell>
        </section>
    );
}

/** Weather at a tapped point: temperature, rain (in mm and litres) and wind, with why the wind blows that way. */
export default function WeatherProbeCard({ probe, focus, onClose, onRetry, lesson, mapTime }: Props) {
    const { t, i18n } = useTranslation('weather');
    const { t: tLearn } = useTranslation('learn');
    const { point, status, data, place } = probe;
    if (!point) return null;

    const coords = `${point.lat.toFixed(2)}°, ${point.lng.toFixed(2)}°`;
    const placeLabel = place ?? coords;
    const dir = (deg: number) => t(`dir.${compass8(deg)}`);

    let body: ReactNode;
    if (status === 'loading' || status === 'idle') {
        body = (
            <p role="status" className="flex items-center justify-center gap-2 py-6 text-sm font-bold">
                <Loader2 className="h-5 w-5 motion-safe:animate-spin" aria-hidden="true" />
                {t('card.loading')}
            </p>
        );
    } else if (status === 'error' || !data) {
        body = (
            <div role="alert" className="flex flex-col items-center gap-2 py-4 text-center text-sm font-bold">
                {t('card.error')}
                <GameButton size="sm" color="blue" icon={<RotateCw className="h-4 w-4" aria-hidden="true" />} onClick={onRetry}>
                    {t('card.retry')}
                </GameButton>
            </div>
        );
    } else {
        const sky = skyKind(data.weatherCode);
        const SkyIcon = SKY_ICON[sky][data.isDay ? 'day' : 'night'];
        const skyGameIcon = SKY_GAME_ICON[sky];
        const skyText = sky === 'clear' && !data.isDay ? t('sky.clearNight') : t(`sky.${sky}`);
        const temp = Math.round(data.temperature);
        const feels = Math.round(data.feelsLike);
        const rain = rainLevel(data.rainRate);
        const wind = windLevel(data.windSpeed);
        const litres = oneDecimal(data.rainToday);
        const toward = (data.windFrom + 180) % 360;

        const tempSection = (
            <Section key="temp" icon={Thermometer} title={t('temp.heading')} accent="#c2410c">
                <p className="font-bold">{t(`temp.level.${tempLevel(data.temperature)}`)}</p>
                <p>
                    {t('temp.feelsLike', { t: feels })} · {t('temp.humidity', { h: Math.round(data.humidity) })}
                </p>
                {feels - temp >= 3 && <p className="text-[#4a4f68]">{t('temp.muggy')}</p>}
                {temp - feels >= 3 && <p className="text-[#4a4f68]">{t('temp.windChill')}</p>}
            </Section>
        );

        const rainSection = (
            <Section key="rain" icon={Droplets} title={t('rain.heading')} accent="#1d4ed8">
                <p className="font-bold">{t(`rain.level.${rain}`)}</p>
                <p>{t('rain.mmExplain')}</p>
                <p>
                    {data.rainToday >= 0.1
                        ? t('rain.todayLitres', { litres, bottles: Math.round(data.rainToday * 2) })
                        : t('rain.todayDry')}
                </p>
            </Section>
        );

        const windSection = (
            <Section key="wind" icon={Wind} title={t('wind.heading')} accent="#047857">
                <p className="font-bold">{t(`wind.level.${wind}`)}</p>
                {data.windGusts >= data.windSpeed + 5 && <p>{t('wind.gusts', { kmh: Math.round(data.windGusts) })}</p>}
                <h4 className="pt-1 text-xs font-black uppercase tracking-wide text-[#2b2f45]">{t('wind.whyHeading')}</h4>
                <ul className="list-disc space-y-1 pl-4">
                    {explainWind(data).map((r) => (
                        <li key={r.key}>{windReasonText(r, t)}</li>
                    ))}
                </ul>
            </Section>
        );

        const sections =
            focus === 'precipitation'
                ? [rainSection, tempSection, windSection]
                : focus === 'wind' || focus === 'pressure'
                    ? [windSection, tempSection, rainSection]
                    : [tempSection, rainSection, windSection];

        body = (
            <>
                <div className="flex items-center gap-3 px-1">
                    {skyGameIcon ? (
                        <GameIcon name={skyGameIcon} size={44} />
                    ) : (
                        <SkyIcon className="h-10 w-10 shrink-0 text-[#2b2f45]" aria-hidden="true" />
                    )}
                    <p className="text-sm font-black">{skyText}</p>
                </div>

                {/* At a glance: the three numbers */}
                <div className="grid grid-cols-3 gap-1.5 text-center">
                    <GameWell className="px-1 py-1.5">
                        {tempLevel(data.temperature) === 'hot' ? (
                            <GameIcon name="fire" size={18} className="mx-auto block" />
                        ) : (
                            <Thermometer className="mx-auto h-4 w-4 text-[#c2410c]" aria-hidden="true" />
                        )}
                        <p className="text-xl font-black leading-tight">{temp}°C</p>
                        <p className="text-[11px] font-semibold text-[#4a4f68]">{t('temp.heading')}</p>
                    </GameWell>
                    <GameWell className="px-1 py-1.5">
                        <Droplets className="mx-auto h-4 w-4 text-[#1d4ed8]" aria-hidden="true" />
                        <p className="text-xl font-black leading-tight">{t('rain.now', { mm: oneDecimal(data.rainRate) })}</p>
                        <p className="text-[11px] font-semibold text-[#4a4f68]">{t('rain.today', { mm: oneDecimal(data.rainToday) })}</p>
                    </GameWell>
                    <GameWell className="px-1 py-1.5">
                        <span className="mx-auto block h-4 w-4" title={t('wind.arrow', { dir: dir(toward) })}>
                            <ArrowUp
                                className="h-4 w-4 text-[#047857] motion-safe:transition-transform"
                                style={{ transform: `rotate(${toward}deg)` }}
                                aria-hidden="true"
                            />
                        </span>
                        <p className="text-xl font-black leading-tight">{t('wind.speed', { kmh: Math.round(data.windSpeed) })}</p>
                        <p className="text-[11px] font-semibold text-[#4a4f68]">{t('wind.from', { dir: dir(data.windFrom) })}</p>
                    </GameWell>
                </div>

                {sections}

                <p className="px-1 text-[11px] leading-snug text-[#4a4f68]">{t('card.source')}</p>
            </>
        );
    }

    return (
        <GamePanel
            as="aside"
            aria-label={t('card.aria', { place: placeLabel })}
            title={t('card.title')}
            headerColor="blue"
            headerExtra={<GameIconButton label={t('card.close')} sprite="close" size={40} onClick={onClose} />}
            className="pointer-events-auto fixed inset-x-2 bottom-2 z-[65] max-h-[72dvh] sm:inset-x-auto sm:bottom-auto sm:left-6 sm:top-[306px] sm:w-[360px] sm:max-h-[calc(100dvh-326px)]"
            bodyClassName="flex flex-col gap-2 overflow-y-auto"
        >
            <div className="px-1">
                <p className="text-sm font-black leading-snug">{placeLabel}</p>
                <p className="text-xs text-[#4a4f68]">
                    {place && <>{coords} · </>}
                    {data && t('card.localTime', { time: data.localTime.slice(11, 16) })}
                </p>
            </div>
            {mapTime && data && (
                <p className="rounded-lg bg-[#fff7e0] px-2 py-1 text-[11px] font-semibold leading-snug text-[#7c4a03] ring-1 ring-[#f2b705]">
                    {t('card.mapTimeNote', {
                        time: new Intl.DateTimeFormat(i18n.language, { weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(mapTime * 1000)),
                    })}
                </p>
            )}
            {body}
            {lesson && (
                <GameButton size="sm" color="yellow" icon={<GameIcon name="book" size={20} />} onClick={lesson.open} className="w-full !normal-case !tracking-normal">
                    {tLearn('weatherLink', { title: lesson.title })}
                </GameButton>
            )}
        </GamePanel>
    );
}

function windReasonText(r: WindReason, t: (key: string, opts?: Record<string, unknown>) => string): string {
    const dir = (c: string) => t(`dir.${c}`);
    switch (r.key) {
        case 'pressure':
            return t('wind.why.pressure', { high: dir(r.high), low: dir(r.low), highHpa: r.highHpa, lowHpa: r.lowHpa });
        case 'storm':
            return t('wind.why.storm', { hpa: r.hpa });
        case 'spin':
            return t(`wind.why.spin_${r.side}`);
        case 'belt':
            return `${t(`wind.why.belt.${r.belt}`, { dir: dir(r.usualFrom) })} ${t(r.matches ? 'wind.why.beltMatches' : 'wind.why.beltDiffers')}`;
        case 'monsoon':
            return t(`wind.why.monsoon_${r.season}`);
        case 'mountain':
            return t('wind.why.mountain', { m: r.metres });
        default:
            return t(`wind.why.${r.key}`);
    }
}
