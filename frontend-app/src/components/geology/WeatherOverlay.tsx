import type { WeatherProbe } from '../../services/weatherProbeApi';
import { skyKind } from '../../utils/weatherExplain';
import type { SkyKind } from '../../utils/weatherExplain';

const WET: ReadonlySet<SkyKind> = new Set(['drizzle', 'rain', 'showers', 'thunder']);
const GREY: ReadonlySet<SkyKind> = new Set(['cloudy', 'drizzle', 'rain', 'showers', 'thunder', 'snow']);

/** Short pixel raindrops on a 40x60 tile, scrolled down to make rain. */
const RAIN_TILE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="60" shape-rendering="crispEdges">' +
    '<g fill="#dbeafe" fill-opacity="0.7"><rect x="6" y="4" width="2" height="9"/><rect x="27" y="22" width="2" height="9"/>' +
    '<rect x="15" y="40" width="2" height="9"/><rect x="35" y="50" width="2" height="7"/></g></svg>'
)}")`;

/** Stars for a clear night, in the top of the sky. */
const STARS = [
  [8, 8], [19, 15], [31, 6], [44, 12], [57, 5], [66, 17], [78, 9], [90, 14], [13, 24], [50, 22], [72, 26], [95, 4],
];

/**
 * The province's real weather over the cross-section's sky: night, clouds, fog, rain and lightning.
 * Washes fade out towards the ground so the plants and animals stay bright and readable.
 */
export default function WeatherOverlay({ probe }: { probe: WeatherProbe }) {
  const kind = skyKind(probe.weatherCode);
  const heavy = kind === 'rain' || kind === 'thunder' || kind === 'showers';
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5]">
      <style>{`
        @keyframes geo-rain { from { background-position: 0 0; } to { background-position: -12px 60px; } }
        @keyframes geo-flash { 0%, 90%, 94%, 100% { opacity: 0; } 91%, 93% { opacity: 0.55; } }
        @media (prefers-reduced-motion: no-preference) {
          .geo-rain { animation: geo-rain 0.45s linear infinite; }
          .geo-flash { animation: geo-flash 7s linear infinite; }
          .geo-star { animation: geo-twinkle 2.6s ease-in-out infinite; }
        }
      `}</style>
      {!probe.isDay && (
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(10,18,58,0.62), rgba(10,18,58,0.35) 55%, rgba(10,18,58,0) 80%)' }} />
      )}
      {!probe.isDay && (kind === 'clear' || kind === 'partly') && STARS.map(([x, y], i) => (
        <span
          key={i}
          className="geo-star absolute block h-1 w-1 bg-white"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.37}s`, boxShadow: '0 0 4px rgba(255,255,255,0.9)' }}
        />
      ))}
      {GREY.has(kind) && (
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(to bottom, rgba(70,80,100,${heavy ? 0.5 : 0.32}), rgba(70,80,100,${heavy ? 0.25 : 0.14}) 60%, rgba(70,80,100,0) 85%)` }}
        />
      )}
      {kind === 'fog' && (
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(240,244,248,0.75), rgba(240,244,248,0.35) 50%, rgba(240,244,248,0.15))' }} />
      )}
      {(WET.has(kind) || kind === 'snow') && (
        <div
          className="geo-rain absolute inset-0"
          style={{
            backgroundImage: RAIN_TILE,
            backgroundSize: kind === 'drizzle' ? '60px 90px' : '40px 60px',
            opacity: kind === 'drizzle' ? 0.55 : 0.9,
            animationDuration: kind === 'drizzle' ? '0.8s' : undefined,
          }}
        />
      )}
      {kind === 'thunder' && <div className="geo-flash absolute inset-0 bg-white" style={{ opacity: 0 }} />}
    </div>
  );
}
