/**
 * Handcrafted SVG craftsmanship for the Airship Captain's Control Deck settings modal,
 * matching the warm mahogany, riveted brass, and storybook cartography of PlayerHud
 * (TicketArt.tsx) and StyleSwitcher (DioramaArt.tsx).
 */
import { useId } from 'react';
import type { WeatherLayer } from '../../../hooks/useWeather';
import { AIRSHIP_ART } from './airshipAssets';

function useSvgId(): string {
  return 'air' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

/**
 * Bevelled mahogany & riveted brass airship console cabinet backdrop:
 * SVG fractal wood grain, four bolted brass corner brackets, inlaid brass piping,
 * subtle aged vignette, and a slow metallic sheen sweep.
 */
export function AirshipConsoleFrame() {
  const id = useSvgId();
  return (
    <svg
      className="air-frame-bg"
      viewBox="0 0 740 460"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`${id}clip`}>
          <rect x="2" y="2" width="736" height="456" rx="20" />
        </clipPath>
        <filter id={`${id}wood`}>
          <feTurbulence type="fractalNoise" baseFrequency=".012 .28" numOctaves="3" seed="17" />
          <feColorMatrix values="0 0 0 0 .22 0 0 0 0 .09 0 0 0 0 .02 0 0 0 1.25 -.36" />
        </filter>
        <linearGradient id={`${id}mahogany`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9c5b2a" />
          <stop offset="45%" stopColor="#6f3b16" />
          <stop offset="100%" stopColor="#49230a" />
        </linearGradient>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff5c0" />
          <stop offset="45%" stopColor="#e2a838" />
          <stop offset="100%" stopColor="#865210" />
        </linearGradient>
        <radialGradient id={`${id}vig`} cx=".5" cy=".5" r=".75">
          <stop offset=".5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#240e02" stopOpacity=".5" />
        </radialGradient>
      </defs>

      <g clipPath={`url(#${id}clip)`}>
        <rect x="0" y="0" width="740" height="460" fill={`url(#${id}mahogany)`} />
        <rect x="0" y="0" width="740" height="460" filter={`url(#${id}wood)`} opacity=".6" />
        <rect x="0" y="0" width="740" height="460" fill={`url(#${id}vig)`} />
        {/* Inlaid brass trim line */}
        <rect x="11" y="11" width="718" height="438" rx="14" fill="none" stroke={`url(#${id}brass)`} strokeWidth="2" opacity=".65" />
        {/* Subtle periodic sheen across the console */}
        <rect className="air-frame-shine" x="-100" y="0" width="54" height="470" fill="#fff6d6" opacity=".1" />
      </g>

      {/* Outer dark bevel border */}
      <rect x="1.5" y="1.5" width="737" height="457" rx="20" fill="none" stroke="#2c1205" strokeWidth="3" />
      <rect x="4" y="4" width="732" height="452" rx="18" fill="none" stroke="rgba(255,226,170,.35)" strokeWidth="1.2" />

      {/* 4 Ornate Bolted Brass Corner Plates */}
      <g fill={`url(#${id}brass)`} stroke="#4b2a06" strokeWidth="1.2">
        <path d="M4 32 Q4 4 32 4 L52 4 L52 13 L32 13 Q13 13 13 32 L13 52 L4 52 Z" />
        <path d="M736 32 Q736 4 708 4 L688 4 L688 13 L708 13 Q727 13 727 32 L727 52 L736 52 Z" />
        <path d="M4 428 Q4 456 32 456 L52 456 L52 447 L32 447 Q13 447 13 428 L13 408 L4 408 Z" />
        <path d="M736 428 Q736 456 708 456 L688 456 L688 447 L708 447 Q727 447 727 428 L727 408 L736 408 Z" />
      </g>
      {/* Brass corner rivets */}
      <g fill="#fff8d6" stroke="#5d3607" strokeWidth="1">
        <circle cx="15" cy="15" r="3.4" />
        <circle cx="725" cy="15" r="3.4" />
        <circle cx="15" cy="445" r="3.4" />
        <circle cx="725" cy="445" r="3.4" />
      </g>
    </svg>
  );
}

/** Tiny interlocking spinning brass gears mounted on the captain's header nameplate. */
export function BrassGearEmblem() {
  return (
    <svg width="26" height="22" viewBox="0 0 28 24" aria-hidden="true" className="shrink-0">
      <g className="air-gear-cw" transform="translate(10 12)">
        <circle r="7.2" fill="#e5ab36" stroke="#5b3406" strokeWidth="1.2" strokeDasharray="3.2 2.2" />
        <circle r="4.8" fill="#fae29b" stroke="#5b3406" strokeWidth="1" />
        <circle r="1.9" fill="#5b3406" />
      </g>
      <g className="air-gear-ccw" transform="translate(20.5 8.5)">
        <circle r="5.2" fill="#d49228" stroke="#5b3406" strokeWidth="1.1" strokeDasharray="2.6 2" />
        <circle r="3.2" fill="#fff0b8" stroke="#5b3406" strokeWidth=".9" />
        <circle r="1.3" fill="#5b3406" />
      </g>
    </svg>
  );
}

/**
 * Handcrafted Airship Brass & Mahogany Clockwork Dial trigger icon:
 * riveted brass bezel, deep midnight-mahogany dial face, interlocking sculpted gold & copper
 * clockwork gears that mesh and counter-rotate on hover/open, curved glass glare, and a
 * glowing emerald jewel pin when active.
 */
export function AirshipGearDial({ open, activeWeather }: { open: boolean; activeWeather: boolean }) {
  const id = useSvgId();
  // 8-tooth sculpted main gear centered at (25, 27)
  const mainGearPath =
    'M25 14.5 L27.3 14.5 L28 17.6 A9.6 9.6 0 0 1 30.8 18.8 L33.5 17.1 L35.1 18.7 L33.4 21.4 A9.6 9.6 0 0 1 34.6 24.2 L37.7 24.9 L37.7 27.1 L34.6 27.8 A9.6 9.6 0 0 1 33.4 30.6 L35.1 33.3 L33.5 34.9 L30.8 33.2 A9.6 9.6 0 0 1 28 34.4 L27.3 37.5 L25 37.5 L24.3 34.4 A9.6 9.6 0 0 1 21.5 33.2 L18.8 34.9 L17.2 33.3 L18.9 30.6 A9.6 9.6 0 0 1 17.7 27.8 L14.6 27.1 L14.6 24.9 L17.7 24.2 A9.6 9.6 0 0 1 18.9 21.4 L17.2 18.7 L18.8 17.1 L21.5 18.8 A9.6 9.6 0 0 1 24.3 17.6 Z';
  // 6-tooth copper pinion centered at (38.5, 17.5)
  const miniGearPath =
    'M38.5 10.6 L40 10.6 L40.5 12.6 A5 5 0 0 1 42.3 13.7 L44.2 13 L45 14.3 L43.5 15.8 A5 5 0 0 1 43.5 18 L45 19.5 L44.2 20.8 L42.3 20.1 A5 5 0 0 1 40.5 21.2 L40 23.2 L38.5 23.2 L38 21.2 A5 5 0 0 1 36.2 20.1 L34.3 20.8 L33.5 19.5 L35 18 A5 5 0 0 1 35 15.8 L33.5 14.3 L34.3 13 L36.2 13.7 A5 5 0 0 1 38 12.6 Z';

  return (
    <svg viewBox="0 0 56 56" className="block h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff6c4" />
          <stop offset="45%" stopColor="#e4a836" />
          <stop offset="100%" stopColor="#7c4b0c" />
        </linearGradient>
        <radialGradient id={`${id}face`} cx=".42" cy=".35" r=".72">
          <stop offset="0%" stopColor="#263968" />
          <stop offset="68%" stopColor="#121e3e" />
          <stop offset="100%" stopColor="#091024" />
        </radialGradient>
        <linearGradient id={`${id}gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="52%" stopColor="#eab038" />
          <stop offset="100%" stopColor="#9a5e10" />
        </linearGradient>
        <linearGradient id={`${id}copper`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffd8a8" />
          <stop offset="55%" stopColor="#d97736" />
          <stop offset="100%" stopColor="#7c3310" />
        </linearGradient>
        <clipPath id={`${id}dialClip`}>
          <circle cx="28" cy="28" r="21" />
        </clipPath>
      </defs>

      {/* Outer brass bezel + dark mahogany edge */}
      <circle cx="28" cy="28" r="26.5" fill={`url(#${id}rim)`} stroke="#442306" strokeWidth="2" />
      <circle cx="28" cy="28" r="21.5" fill={`url(#${id}face)`} stroke="#5c3308" strokeWidth="1.5" />

      {/* Subtle brass dial tick marks + interlocking gears clipped inside the glass */}
      <g clipPath={`url(#${id}dialClip)`}>
        <circle cx="28" cy="28" r="18.2" fill="none" stroke="#e4b358" strokeWidth=".9" strokeDasharray="1.8 4.4" opacity=".48" />

        {/* Secondary copper pinion gear */}
        <g className={`air-trigger-mini-gear ${open ? 'is-open' : ''}`}>
          <path d={miniGearPath} fill={`url(#${id}copper)`} stroke="#4a1d06" strokeWidth="1.1" strokeLinejoin="round" />
          <circle cx="39.25" cy="16.9" r="2.2" fill="#3a1907" stroke="#ffd8a8" strokeWidth=".8" />
        </g>

        {/* Primary sculpted gold clockwork gear */}
        <g className={`air-trigger-main-gear ${open ? 'is-open' : ''}`}>
          <path d={mainGearPath} fill={`url(#${id}gold)`} stroke="#4a2805" strokeWidth="1.25" strokeLinejoin="round" />
          <circle cx="26.15" cy="26" r="5.3" fill="#17254a" stroke="#4a2805" strokeWidth="1.1" />
          <circle
            cx="26.15"
            cy="26"
            r="2.8"
            fill={open ? '#4ade80' : '#f87166'}
            stroke="#fff4c4"
            strokeWidth=".9"
          />
        </g>

        {/* Curved porthole glass specular highlight */}
        <ellipse cx="21" cy="16" rx="11" ry="5.5" fill="#ffffff" opacity=".24" transform="rotate(-24 21 16)" />
        <rect className="air-trigger-shine" x="-26" y="0" width="14" height="60" fill="#fff8d6" opacity=".28" />
      </g>

      {/* 4 cardinal brass bezel rivets */}
      <g fill="#fff8d4" stroke="#5b3306" strokeWidth=".9">
        <circle cx="28" cy="4" r="1.8" />
        <circle cx="52" cy="28" r="1.8" />
        <circle cx="28" cy="52" r="1.8" />
        <circle cx="4" cy="28" r="1.8" />
      </g>

      {/* Live glowing weather indicator jewel on the bezel when a weather layer is active */}
      {activeWeather && (
        <g>
          <circle cx="45.5" cy="44.5" r="5.2" fill="#132042" stroke="#f5cb6e" strokeWidth="1.4" />
          <circle cx="45.5" cy="44.5" r="3" fill="#4ade80" className="air-trigger-pip" />
        </g>
      )}
    </svg>
  );
}

/**
 * Heavy bolted brass Observatory Porthole showing our custom sunlit sky-island diorama
 * with live animated weather layers (clouds, rain, heat, wind, pressure, fog mist) on top.
 */
export function ObservatoryPorthole({
  weatherLayer,
  fogEnabled,
}: {
  weatherLayer: WeatherLayer;
  fogEnabled?: boolean;
}) {
  const id = useSvgId();

  // Atmospheric color tint over the custom sky diorama per weather mode
  const tintMap: Record<WeatherLayer, string> = {
    none: 'transparent',
    clouds: 'rgba(15, 32, 62, 0.24)',
    precipitation: 'rgba(12, 24, 54, 0.52)',
    temp: 'radial-gradient(circle at 50% 60%, rgba(251, 146, 60, 0.48), rgba(220, 38, 38, 0.34))',
    wind: 'rgba(14, 116, 144, 0.26)',
    pressure: 'rgba(49, 46, 129, 0.42)',
  };

  return (
    <div className="air-porthole-wrap" aria-hidden="true">
      {/* Custom sky-island illustration inside the porthole */}
      <div className="air-porthole-glass">
        <img
          src={AIRSHIP_ART.portholeSky}
          alt=""
          decoding="async"
          className="h-full w-full object-cover"
        />

        {/* Weather atmosphere colour wash */}
        <span
          className="absolute inset-0 transition-[background] duration-300"
          style={{ background: tintMap[weatherLayer] }}
        />

        {/* Live SVG Weather FX layered over the custom sky art */}
        <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full">
          {/* Drifting clouds (clouds mode or light fog mist) */}
          {(weatherLayer === 'clouds' || weatherLayer === 'precipitation') && (
            <g className="air-anim-cloud">
              <ellipse cx="26" cy="36" rx="22" ry="9" fill="#ffffff" opacity={weatherLayer === 'precipitation' ? '.72' : '.88'} />
              <ellipse cx="44" cy="32" rx="16" ry="8" fill="#e2e8f0" opacity={weatherLayer === 'precipitation' ? '.72' : '.84'} />
              <ellipse cx="78" cy="54" rx="18" ry="7" fill="#ffffff" opacity=".68" />
            </g>
          )}

          {/* Swirling wind streams */}
          {weatherLayer === 'wind' && (
            <g fill="none" stroke="#e0f2fe" strokeLinecap="round">
              <path d="M12 42 Q46 26 108 44" strokeWidth="3" strokeDasharray="10 7" className="air-anim-wind" />
              <path d="M8 66 Q58 82 112 60" strokeWidth="2.6" strokeDasharray="8 6" className="air-anim-wind-fast" opacity=".88" />
              <path d="M22 86 Q60 76 98 88" strokeWidth="2" strokeDasharray="6 6" className="air-anim-wind" opacity=".7" />
            </g>
          )}

          {/* Thermal heat shimmer rings */}
          {weatherLayer === 'temp' && (
            <g fill="none" stroke="#fef08a" className="air-anim-pulse-ring">
              <circle cx="60" cy="60" r="24" strokeWidth="2.2" opacity=".7" />
              <circle cx="60" cy="60" r="40" strokeWidth="1.6" strokeDasharray="6 5" opacity=".55" />
            </g>
          )}

          {/* Barometric pressure isobars */}
          {weatherLayer === 'pressure' && (
            <g fill="none" stroke="#c7d2fe" className="air-anim-isobar">
              <ellipse cx="60" cy="60" rx="20" ry="15" strokeWidth="1.8" strokeDasharray="5 4" />
              <ellipse cx="60" cy="60" rx="34" ry="26" strokeWidth="1.6" strokeDasharray="7 4" opacity=".82" />
              <ellipse cx="60" cy="60" rx="48" ry="38" strokeWidth="1.4" strokeDasharray="4 4" opacity=".6" />
            </g>
          )}

          {/* Soft parchment cloud fog rim when Fog of War is enabled */}
          {fogEnabled && (
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="#fffbeb"
              strokeWidth="12"
              opacity=".32"
              filter="blur(2px)"
            />
          )}
        </svg>

        {/* Falling rain streaks */}
        {weatherLayer === 'precipitation' && <span className="air-rain-layer absolute inset-0" />}

        {/* Curved porthole glass specular reflection */}
        <span className="air-porthole-glare" />
      </div>

      {/* Heavy riveted brass porthole bezel SVG */}
      <svg viewBox="0 0 132 132" className="pointer-events-none absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff4bd" />
            <stop offset="45%" stopColor="#df9f2e" />
            <stop offset="100%" stopColor="#7a490c" />
          </linearGradient>
        </defs>
        <circle cx="66" cy="66" r="61" fill="none" stroke={`url(#${id}rim)`} strokeWidth="9" />
        <circle cx="66" cy="66" r="65" fill="none" stroke="#472706" strokeWidth="1.8" />
        <circle cx="66" cy="66" r="56.5" fill="none" stroke="#472706" strokeWidth="1.6" />
        {/* 8 Brass Rivets around the porthole bezel */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const cx = (66 + Math.cos(rad) * 61).toFixed(1);
          const cy = (66 + Math.sin(rad) * 61).toFixed(1);
          return <circle key={deg} cx={cx} cy={cy} r="2.6" fill="#fff7d1" stroke="#5b3306" strokeWidth="1" />;
        })}
      </svg>
    </div>
  );
}

/**
 * Interactive Brass Barometer & Sky-Log fact plaque anchored in the lower Weather Observatory bay.
 * Tapping it jiggles the reactive brass needle and cycles fun geography facts for the active layer.
 */
export function WeatherStationPlaque({
  weatherLayer,
  title,
  fact,
  tapHint,
  jiggleKey,
  onTap,
}: {
  weatherLayer: WeatherLayer;
  title: string;
  fact: string;
  tapHint: string;
  jiggleKey: number;
  onTap: () => void;
}) {
  const id = useSvgId();
  const needleAngle: Record<WeatherLayer, number> = {
    none: -46,
    clouds: -16,
    precipitation: 48,
    temp: 26,
    wind: 12,
    pressure: -30,
  };

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label={`${title}: ${fact}. ${tapHint}`}
      title={tapHint}
      className="air-station-plaque group"
    >
      {/* Interactive Mini Brass Barometer Dial */}
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center" aria-hidden="true">
        <svg viewBox="0 0 54 54" className="h-full w-full">
          <defs>
            <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff4bd" />
              <stop offset="50%" stopColor="#e1a534" />
              <stop offset="100%" stopColor="#804e0c" />
            </linearGradient>
          </defs>
          <circle cx="27" cy="27" r="24.5" fill="#0c152e" stroke={`url(#${id}b)`} strokeWidth="3.2" />
          <path
            d="M11 31 A17 17 0 0 1 43 31"
            fill="none"
            stroke="#fde68a"
            strokeWidth="1.8"
            strokeDasharray="2 4.6"
            opacity=".75"
          />
          <g
            key={jiggleKey}
            className="air-barometer-dial-needle"
            style={{ ['--needle-deg' as string]: `${needleAngle[weatherLayer]}deg` }}
          >
            <polygon points="27,10 29.2,29 24.8,29" fill="#f87166" stroke="#47100c" strokeWidth=".6" />
            <polygon points="27,35 28.5,29 25.5,29" fill="#fde68a" />
          </g>
          <circle cx="27" cy="29" r="3.6" fill={`url(#${id}b)`} stroke="#472706" strokeWidth=".9" />
          <circle cx="27" cy="29" r="1.2" fill="#fffbeb" />
          <ellipse cx="20" cy="17" rx="8" ry="3.5" fill="#fff" opacity=".2" transform="rotate(-24 20 17)" />
        </svg>
      </span>

      {/* Sky-Log Fact Text */}
      <span className="min-w-0 flex-1 text-left">
        <span className="flex items-center justify-between gap-1 text-xs font-black uppercase tracking-wider leading-normal text-amber-300">
          <span>✦ {title}</span>
          <span
            aria-hidden="true"
            className="text-amber-200/75 transition-transform group-hover:translate-x-0.5"
          >
            ↻
          </span>
        </span>
        <span className="mt-0.5 block text-xs font-semibold leading-snug text-amber-50/95">
          {fact}
        </span>
      </span>
    </button>
  );
}

/**
 * Rich engraved star-chart, astrolabe compass rose, and reactive brass barometer texture
 * filling the Weather Observatory bay so its lower half feels like a real airship instrument.
 */
export function WeatherBayBackdrop({ weatherLayer }: { weatherLayer: WeatherLayer }) {
  const id = useSvgId();
  // Barometer dial needle angle reacts smoothly to the selected weather mode.
  const needleAngle: Record<WeatherLayer, number> = {
    none: -48,
    clouds: -16,
    precipitation: 46,
    temp: 24,
    wind: 10,
    pressure: -32,
  };

  // Subtle ambient glow colour in the lower astrolabe chart matching the active weather.
  const glowColor: Record<WeatherLayer, string> = {
    none: '#38bdf8',
    clouds: '#94a3b8',
    precipitation: '#60a5fa',
    temp: '#fb923c',
    wind: '#22d3ee',
    pressure: '#818cf8',
  };

  return (
    <svg
      className="air-weather-bg"
      viewBox="0 0 280 430"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <filter id={`${id}tex`}>
          <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 .85 0 0 0 0 .75 0 0 0 0 .5 0 0 0 .09 0" />
        </filter>
        <radialGradient id={`${id}glow`} cx=".5" cy=".86" r=".56">
          <stop offset="0%" stopColor={glowColor[weatherLayer]} stopOpacity=".24" />
          <stop offset="65%" stopColor={glowColor[weatherLayer]} stopOpacity=".06" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff1b8" />
          <stop offset="55%" stopColor="#dca034" />
          <stop offset="100%" stopColor="#855110" />
        </linearGradient>
      </defs>

      {/* Subtle fine enamel/parchment grain & atmospheric lower glow */}
      <rect width="280" height="430" filter={`url(#${id}tex)`} />
      <rect width="280" height="430" fill={`url(#${id}glow)`} />

      {/* Top faint celestial arc framing the porthole */}
      <g stroke="#e4b358" fill="none" opacity=".16">
        <circle cx="140" cy="88" r="84" strokeWidth=".9" strokeDasharray="3 5" />
        <circle cx="140" cy="88" r="106" strokeWidth=".7" strokeDasharray="1.5 6" />
      </g>

      {/* Decorative brass filigree divider & nautical contour lines in the lower section */}
      <g stroke="#e4b358" fill="none" opacity=".24">
        <path d="M18 312 Q78 298 140 312 T262 312" strokeWidth="1" />
        <path d="M10 342 Q76 322 140 344 T270 338" strokeWidth=".8" strokeDasharray="4 4" />
        <path d="M6 382 Q82 360 150 384 T276 376" strokeWidth=".8" />
        <path d="M16 414 Q95 398 164 414 T266 406" strokeWidth=".7" strokeDasharray="2 5" />
      </g>

      {/* Engraved golden Astrolabe & 8-point Compass Rose anchored at the lower center */}
      <g transform="translate(140 374)">
        {/* Outer astrolabe graduated ring */}
        <circle r="76" fill="none" stroke="#e5b14c" strokeWidth="1" opacity=".28" />
        <circle r="68" fill="none" stroke="#e5b14c" strokeWidth="1.2" strokeDasharray="2 5" opacity=".34" />
        <circle r="52" fill="none" stroke="#e5b14c" strokeWidth=".9" opacity=".28" />

        {/* Slow rotating celestial ring */}
        <g className="air-astrolabe-spin" opacity=".32">
          <circle r="60" fill="none" stroke="#fde08d" strokeWidth=".8" strokeDasharray="10 6 2 6" />
          <path d="M0 -60 L0 -68 M60 0 L68 0 M0 60 L0 68 M-60 0 L-68 0" stroke="#fde08d" strokeWidth="1.4" />
        </g>

        {/* 8-point star compass rose */}
        <g opacity=".3">
          <polygon points="0,-46 6,-6 46,0 6,6 0,46 -6,6 -46,0 -6,-6" fill="#e5b14c" opacity=".35" />
          <polygon points="0,-32 4,-4 32,0 4,4 0,32 -4,4 -32,0 -4,-4" fill="none" stroke="#fde68a" strokeWidth="1" transform="rotate(45)" />
        </g>

        {/* Mini Brass Barometer Semicircle Arc & Reactive Needle */}
        <path
          d="M-34 8 A34 34 0 0 1 34 8"
          fill="rgba(9, 16, 36, 0.55)"
          stroke={`url(#${id}brass)`}
          strokeWidth="2.2"
          opacity=".85"
        />
        <path
          d="M-26 6 A26 26 0 0 1 26 6"
          fill="none"
          stroke="#fde68a"
          strokeWidth="1.2"
          strokeDasharray="1.8 5.2"
          opacity=".65"
        />
        {/* Reactive brass needle */}
        <g
          className="air-barometer-needle"
          style={{ transform: `rotate(${needleAngle[weatherLayer]}deg)` }}
        >
          <polygon points="0,-27 2.8,3 -2.8,3" fill="#f87166" stroke="#47100c" strokeWidth=".6" />
          <polygon points="0,10 2,3 -2,3" fill="#fde68a" />
        </g>
        <circle cx="0" cy="3" r="4.2" fill={`url(#${id}brass)`} stroke="#472706" strokeWidth="1" />
        <circle cx="0" cy="3" r="1.4" fill="#fffbeb" />
      </g>

      {/* Constellation stars & gentle twinkles in the lower corners */}
      <g fill="#fde68a">
        <path d="M36 336 L64 358 L50 392" fill="none" stroke="#fde68a" strokeWidth=".7" strokeDasharray="2 3" opacity=".25" />
        <path d="M244 334 L218 362 L236 394" fill="none" stroke="#fde68a" strokeWidth=".7" strokeDasharray="2 3" opacity=".25" />
        <circle cx="36" cy="336" r="1.8" opacity=".55" className="air-star-a" />
        <circle cx="64" cy="358" r="1.4" opacity=".45" />
        <circle cx="50" cy="392" r="2" opacity=".55" className="air-star-b" />
        <circle cx="244" cy="334" r="2" opacity=".55" className="air-star-b" />
        <circle cx="218" cy="362" r="1.3" opacity=".4" />
        <circle cx="236" cy="394" r="1.8" opacity=".55" className="air-star-a" />
        <circle cx="26" cy="408" r="1.2" opacity=".35" />
        <circle cx="256" cy="410" r="1.2" opacity=".35" />
      </g>

      {/* Bottom brass corner filigree rivets */}
      <g fill="#f3cb72" stroke="#4b2a06" strokeWidth=".8" opacity=".55">
        <circle cx="14" cy="416" r="2.2" />
        <circle cx="266" cy="416" r="2.2" />
      </g>
    </svg>
  );
}

/**
 * Handcrafted Airship Brass & Emerald Enamel Active Seal for selected Weather
 * instruments and Graphics Tier cards (replaces the low-res grey checkbox PNG).
 */
export function AirshipCheckSeal({ size = 22 }: { size?: number }) {
  const id = useSvgId();
  return (
    <span aria-hidden="true" className="air-check-seal">
      <svg width={size} height={size} viewBox="0 0 28 28" className="block">
        <defs>
          <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff7c2" />
            <stop offset="48%" stopColor="#e0a22e" />
            <stop offset="100%" stopColor="#7a460b" />
          </linearGradient>
          <radialGradient id={`${id}gem`} cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="55%" stopColor="#16a34a" />
            <stop offset="100%" stopColor="#065f46" />
          </radialGradient>
        </defs>
        {/* Scalloped brass instrument bezel with 4 tiny compass notches */}
        <circle cx="14" cy="14" r="12.6" fill={`url(#${id}rim)`} stroke="#421e04" strokeWidth="1.2" />
        <circle cx="14" cy="14" r="9.7" fill={`url(#${id}gem)`} stroke="#fef08a" strokeWidth="0.95" />
        {/* Glossy lens highlight */}
        <path d="M7.6 11 A7.5 7.5 0 0 1 20.4 11 Q14 13.5 7.6 11 Z" fill="#ffffff" opacity="0.28" />
        {/* Engraved checkmark */}
        <path
          d="M9.3 14.8 L12.7 18.2 L19.2 11.1"
          fill="none"
          stroke="#053b26"
          strokeWidth="3.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(0 1)"
          opacity="0.55"
        />
        <path
          d="M9.3 14.8 L12.7 18.2 L19.2 11.1"
          fill="none"
          stroke="#fffef6"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
