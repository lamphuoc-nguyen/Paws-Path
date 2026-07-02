# Frontend Codebase

## `package.json`

```json
{
  "name": "fe",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "@maptiler/sdk": "^4.0.2",
    "@maptiler/weather": "^3.1.1",
    "maplibre-gl": "^5.24.0",
    "react": "^19.2.7",
    "react-dom": "^19.2.7",
    "react-map-gl": "^8.1.1"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/node": "^24.13.2",
    "@types/react": "^19.2.17",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^6.0.2",
    "autoprefixer": "^10.5.2",
    "eslint": "^10.5.0",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.3",
    "globals": "^17.6.0",
    "postcss": "^8.5.16",
    "tailwindcss": "^3.4.19",
    "typescript": "~6.0.2",
    "typescript-eslint": "^8.61.0",
    "vite": "^8.1.0"
  }
}

```

## `vite.config.ts`

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})

```

## `tsconfig.json`

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}

```

## `index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>fe</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>

```

## `tailwind.config.js`

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.6s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}

```

## `src/App.tsx`

```tsx
import MapContainer from './components/MapContainer';

function App() {
  return <MapContainer />;
}

export default App;

```

## `src/components/EarthCrossSection.tsx`

```tsx
import type { CountryData, LayerItem } from '../data/countryData';

// ─── Props ────────────────────────────────────────────────────────────────────

interface EarthCrossSectionProps {
  data: CountryData;
  onBackToGlobe: () => void;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface LayerCardProps {
  item: LayerItem;
  accentClass: string;
  badgeClass: string;
}

function LayerCard({ item, accentClass, badgeClass }: LayerCardProps) {
  return (
    <div
      className={`
        group flex items-start gap-4 rounded-2xl p-5
        bg-white/10 backdrop-blur-sm border border-white/20
        hover:bg-white/20 hover:border-white/40 hover:scale-[1.02]
        transition-all duration-200 cursor-default shadow-lg
      `}
    >
      {/* Icon bubble */}
      <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-black/20 flex items-center justify-center text-3xl shadow-inner">
        {item.icon}
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className={`font-bold text-lg leading-snug ${accentClass}`}>{item.name}</h3>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${badgeClass}`}>
            {item.type.replace('_', ' ')}
          </span>
        </div>
        <p className="text-white/70 text-sm leading-relaxed">{item.description}</p>
      </div>
    </div>
  );
}

// ─── Zone Header ──────────────────────────────────────────────────────────────

interface ZoneHeaderProps {
  emoji: string;
  title: string;
  subtitle: string;
  itemCount: number;
  countLabel: string;
  titleClass: string;
  subtitleClass: string;
  badgeClass: string;
}

function ZoneHeader({
  emoji, title, subtitle, itemCount, countLabel,
  titleClass, subtitleClass, badgeClass,
}: ZoneHeaderProps) {
  return (
    <div className="text-center mb-10 pt-2">
      <div className="text-6xl mb-4 drop-shadow-lg">{emoji}</div>
      <h2 className={`text-4xl font-extrabold tracking-tight mb-1 ${titleClass}`}>{title}</h2>
      <p className={`text-base font-medium mb-4 ${subtitleClass}`}>{subtitle}</p>
      <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest ${badgeClass}`}>
        {itemCount} {countLabel}
      </span>
    </div>
  );
}

// ─── EarthCrossSection ────────────────────────────────────────────────────────

export default function EarthCrossSection({ data, onBackToGlobe }: EarthCrossSectionProps) {
  return (
    /* Outer scroll container */
    <div
      id="earth-cross-section"
      className="absolute inset-0 z-20 overflow-y-auto"
      style={{ animation: 'fadeSlideIn 0.6s ease' }}
    >

      {/* ── Fixed "Back to Globe" button ── */}
      <button
        id="btn-back-to-globe"
        onClick={onBackToGlobe}
        className="
          fixed top-5 left-5 z-50
          flex items-center gap-2
          bg-gray-900/80 hover:bg-gray-800
          border border-white/20 hover:border-emerald-400/60
          text-white/80 hover:text-white
          px-4 py-2.5 rounded-xl
          text-sm font-semibold backdrop-blur-md
          shadow-xl hover:shadow-emerald-500/20
          transition-all duration-200
          group
        "
      >
        <span className="transition-transform duration-200 group-hover:-translate-x-1 text-base">←</span>
        Back to Globe
      </button>

      {/* ── Country title badge (fixed, top-center) ── */}
      <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
        <div className="flex items-center gap-2 bg-gray-900/80 backdrop-blur-md border border-white/15 rounded-full px-5 py-2 shadow-xl">
          <span className="text-xl">{data.flag}</span>
          <span className="text-white font-bold text-sm tracking-wide">{data.name}</span>
          <span className="text-gray-400 text-xs font-medium border-l border-white/20 pl-2 ml-1">Cross-Section</span>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          ZONE 1 — SURFACE
         ══════════════════════════════════════════════════ */}
      <section
        id="zone-surface"
        className="min-h-screen bg-gradient-to-b from-sky-400 to-green-500 relative overflow-hidden"
      >
        {/* Decorative floating blobs */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-emerald-600/20 rounded-full blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none" />

        <div className="relative z-10 max-w-3xl mx-auto px-6 py-28">
          <ZoneHeader
            emoji="🌿"
            title="Surface"
            subtitle="Delicacies & Flora at ground level"
            itemCount={data.layers.surface.length}
            countLabel="items"
            titleClass="text-white drop-shadow"
            subtitleClass="text-white/75"
            badgeClass="bg-white/20 text-white border border-white/30"
          />

          <div className="flex flex-col gap-4">
            {data.layers.surface.map((item) => (
              <LayerCard
                key={item.name}
                item={item}
                accentClass="text-white"
                badgeClass="bg-white/25 text-white border border-white/30"
              />
            ))}
          </div>

          {/* Zone divider arrow */}
          <div className="text-center mt-14 text-white/50 text-4xl animate-bounce">↓</div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          ZONE 2 — SOIL
         ══════════════════════════════════════════════════ */}
      <section
        id="zone-soil"
        className="min-h-screen bg-amber-800 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-amber-700/60 to-amber-900/80 pointer-events-none" />
        {/* Texture overlay */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(0,0,0,0.3) 5px, rgba(0,0,0,0.3) 6px)',
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto px-6 py-28">
          <ZoneHeader
            emoji="🌱"
            title="Soil"
            subtitle="Agricultural crops & farming heritage"
            itemCount={data.layers.soil.length}
            countLabel="items"
            titleClass="text-amber-100 drop-shadow"
            subtitleClass="text-amber-200/80"
            badgeClass="bg-amber-600/50 text-amber-100 border border-amber-400/40"
          />

          <div className="flex flex-col gap-4">
            {data.layers.soil.map((item) => (
              <LayerCard
                key={item.name}
                item={item}
                accentClass="text-amber-100"
                badgeClass="bg-amber-600/50 text-amber-200 border border-amber-400/30"
              />
            ))}
          </div>

          <div className="text-center mt-14 text-amber-400/50 text-4xl animate-bounce">↓</div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          ZONE 3 — BEDROCK
         ══════════════════════════════════════════════════ */}
      <section
        id="zone-bedrock"
        className="min-h-screen bg-slate-800 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-slate-700/30 to-slate-900/80 pointer-events-none" />
        {/* Rock-texture dots */}
        <div
          className="absolute inset-0 opacity-5 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto px-6 py-28">
          <ZoneHeader
            emoji="🪨"
            title="Bedrock"
            subtitle="Minerals, ores & geological formations"
            itemCount={data.layers.bedrock.length}
            countLabel="items"
            titleClass="text-slate-100 drop-shadow"
            subtitleClass="text-slate-400"
            badgeClass="bg-slate-600/60 text-slate-300 border border-slate-500/40"
          />

          <div className="flex flex-col gap-4">
            {data.layers.bedrock.map((item) => (
              <LayerCard
                key={item.name}
                item={item}
                accentClass="text-slate-100"
                badgeClass="bg-slate-600/60 text-slate-300 border border-slate-500/40"
              />
            ))}
          </div>

          {/* Bottom cap */}
          <div className="mt-16 text-center">
            <div className="inline-flex items-center gap-2 bg-slate-700/50 border border-slate-600/50 rounded-full px-5 py-2.5">
              <span className="text-lg">🔩</span>
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-widest">
                You've reached the bottom
              </span>
            </div>
          </div>

          {/* Back to top within section */}
          <div className="mt-8 flex justify-center">
            <button
              id="btn-back-to-globe-bottom"
              onClick={onBackToGlobe}
              className="
                flex items-center gap-2
                bg-slate-700 hover:bg-slate-600
                border border-slate-500/60 hover:border-emerald-500/50
                text-slate-300 hover:text-white
                px-6 py-3 rounded-xl font-semibold text-sm
                transition-all duration-200 hover:shadow-lg hover:shadow-emerald-500/10
                group
              "
            >
              <span className="transition-transform duration-200 group-hover:-translate-x-1">←</span>
              Back to Globe
            </button>
          </div>
        </div>
      </section>

      {/* ── Keyframe animation injected inline (no extra CSS file needed) ── */}
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

```

## `src/components/HUD/GraphicsToggle.tsx`

```tsx
import type { GraphicsTier } from '../../hooks/useWeather';

interface GraphicsToggleProps {
  graphicsTier: GraphicsTier;
  onGraphicsChange: (tier: GraphicsTier) => void;
}

const TIERS: Array<{ tier: GraphicsTier; label: string; icon: string; title: string }> = [
  { tier: 'low',    label: 'Low',  icon: '🔋', title: 'Low — Mercator, no sky, no animation' },
  { tier: 'medium', label: 'Med',  icon: '⚡', title: 'Medium — Globe + sky, static weather' },
  { tier: 'high',   label: 'High', icon: '🚀', title: 'High — Globe + sky + animated weather' },
];

/**
 * GraphicsToggle
 *
 * Three-button pill that lets the user switch between Low / Medium / High
 * graphics quality tiers. Persisting to localStorage is handled by the
 * `onGraphicsChange` callback in the parent.
 */
export default function GraphicsToggle({ graphicsTier, onGraphicsChange }: GraphicsToggleProps) {
  return (
    <>
      <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-widest px-1.5 pb-0.5 border-b border-white/10">
        ⚙️ Graphics
      </p>
      <div className="flex items-center gap-0.5 bg-gray-800/60 rounded-lg p-0.5">
        {TIERS.map(({ tier, label, icon, title }) => (
          <button
            key={tier}
            id={`btn-graphics-${tier}`}
            onClick={() => onGraphicsChange(tier)}
            title={title}
            className={[
              'flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition-all duration-200',
              graphicsTier === tier
                ? tier === 'low'
                  ? 'bg-slate-600 text-white shadow shadow-slate-500/30'
                  : tier === 'medium'
                    ? 'bg-amber-600 text-white shadow shadow-amber-500/30'
                    : 'bg-cyan-600 text-white shadow shadow-cyan-500/30'
                : 'text-gray-500 hover:text-gray-300',
            ].join(' ')}
          >
            <span>{icon}</span>{label}
          </button>
        ))}
      </div>
    </>
  );
}

```

## `src/components/HUD/MapOverlays.tsx`

```tsx
import type { ViewMode } from '../../types';

interface HoveredCountry {
  featureId: number | string | undefined;
  iso: string;
  name: string;
}

interface MapOverlaysProps {
  viewMode: ViewMode;
  hoveredCountry: HoveredCountry | null;
  selectedCountry: string | null;
  isTransitioning: boolean;
  canDrillIn: boolean;
  isInteractiveHover: boolean;
  /** Map of country ISO codes to their display names */
  interactiveCountries: Record<string, { name: string; coordinates: [number, number] }>;
  onDrillIn: () => void;
}

/**
 * MapOverlays
 *
 * Renders all contextual bottom-of-screen HUD overlays:
 *  - Hover tooltip (country name + "click to zoom in" hint for interactive countries)
 *  - "Zoom in further" hint while flying to a country
 *  - "Drill into Earth" button (shown once zoomed in enough on a selected country)
 *  - Bottom idle hint ("Hover a country · Click to zoom in")
 *  - In-flight "Flying to …" status pill
 */
export default function MapOverlays({
  viewMode,
  hoveredCountry,
  selectedCountry,
  isTransitioning,
  canDrillIn,
  isInteractiveHover,
  interactiveCountries,
  onDrillIn,
}: MapOverlaysProps) {
  if (viewMode !== 'GLOBE') return null;

  return (
    <>
      {/* ── Hover tooltip ── */}
      {hoveredCountry && !isTransitioning && !canDrillIn && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 pointer-events-none z-10">
          <div
            className={[
              'flex items-center gap-2.5 backdrop-blur-md rounded-xl px-4 py-2.5 shadow-xl border transition-all duration-150',
              isInteractiveHover
                ? 'bg-gray-900/90 border-emerald-500/40 shadow-emerald-500/10'
                : 'bg-gray-900/80 border-white/10',
            ].join(' ')}
          >
            <span
              className={[
                'w-2 h-2 rounded-full flex-shrink-0',
                isInteractiveHover ? 'bg-emerald-400 animate-pulse' : 'bg-blue-400/60',
              ].join(' ')}
            />
            <span
              className={[
                'text-sm font-semibold',
                isInteractiveHover ? 'text-emerald-300' : 'text-gray-300',
              ].join(' ')}
            >
              {hoveredCountry.name}
            </span>
            {isInteractiveHover && (
              <span className="text-xs text-emerald-500 font-medium border-l border-emerald-700/40 pl-2.5">
                Click to zoom in ↓
              </span>
            )}
          </div>
        </div>
      )}

      {/* ── "Zoom in further" hint ── */}
      {selectedCountry && !canDrillIn && !isTransitioning && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-10">
          <div className="flex items-center gap-2 bg-gray-900/70 backdrop-blur-md border border-white/10 rounded-full px-5 py-2.5 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            <span className="text-gray-300 text-xs font-medium">
              Zoom in further to unlock the cross-section
            </span>
          </div>
        </div>
      )}

      {/* ── Drill-into-Earth button ── */}
      {canDrillIn && (
        <div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10"
          style={{ animation: 'drillBtnIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both' }}
        >
          <button
            id="btn-drill-into-earth"
            onClick={onDrillIn}
            className="
              flex items-center gap-3
              bg-emerald-600 hover:bg-emerald-500
              border border-emerald-400/50 hover:border-emerald-300
              text-white
              px-7 py-3.5 rounded-2xl
              font-bold text-sm tracking-wide
              shadow-xl shadow-emerald-900/50
              hover:shadow-emerald-500/40
              transition-all duration-200
              hover:scale-105 active:scale-95
              group
            "
          >
            <span className="text-xl transition-transform duration-300 group-hover:translate-y-0.5">🪨</span>
            Drill into Earth
            <span className="transition-transform duration-200 group-hover:translate-y-0.5">↓</span>
          </button>
        </div>
      )}

      {/* Drill button entry animation */}
      <style>{`
        @keyframes drillBtnIn {
          from { opacity: 0; transform: translateY(16px) scale(0.9); }
          to   { opacity: 1; transform: translateY(0)   scale(1); }
        }
      `}</style>

      {/* ── Bottom idle hint ── */}
      {!isTransitioning && !hoveredCountry && !selectedCountry && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-10">
          <div className="flex items-center gap-2 bg-gray-900/60 backdrop-blur-md border border-white/10 rounded-full px-5 py-2.5 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-gray-300 text-xs font-medium">
              Hover a country · Click to zoom in
            </span>
          </div>
        </div>
      )}

      {/* ── In-flight status ── */}
      {isTransitioning && selectedCountry && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-10">
          <div className="flex items-center gap-2 bg-amber-900/80 backdrop-blur-md border border-amber-500/30 rounded-full px-5 py-2.5 shadow-lg animate-pulse">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="text-amber-200 text-xs font-medium">
              Flying to {interactiveCountries[selectedCountry]?.name ?? 'country'}…
            </span>
          </div>
        </div>
      )}
    </>
  );
}

```

## `src/components/HUD/StyleSwitcher.tsx`

```tsx
// ─── Map Variant Types ────────────────────────────────────────────────────────
export type MapVariant = 'satellite' | 'streets' | 'dark';

interface StyleSwitcherProps {
  mapVariant: MapVariant;
  onVariantChange: (variant: MapVariant) => void;
}

const VARIANTS: Array<{
  variant: MapVariant;
  label: string;
  emoji: string;
  activeClass: string;
}> = [
  {
    variant: 'satellite',
    label: 'Satellite',
    emoji: '🛰️',
    activeClass: 'bg-sky-500 text-white shadow-md shadow-sky-500/30',
  },
  {
    variant: 'streets',
    label: 'Streets',
    emoji: '🗺️',
    activeClass: 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30',
  },
  {
    variant: 'dark',
    label: 'Dark',
    emoji: '🌑',
    activeClass: 'bg-violet-600 text-white shadow-md shadow-violet-500/30',
  },
];

/**
 * StyleSwitcher
 *
 * Top-center HUD panel: Paws & Path branding header + Satellite / Streets /
 * Dark basemap toggle pill.
 *
 * NOTE: `onVariantChange` is expected to also update any `previousMapVariant`
 * ref in the parent (MapContainer) before calling setMapVariant, so that the
 * auto-dark-switch weather effect can restore the correct variant.
 */
export default function StyleSwitcher({ mapVariant, onVariantChange }: StyleSwitcherProps) {
  return (
    <div className="absolute top-5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-3">
      {/* ── Branding ── */}
      <div className="flex items-center gap-3 bg-gray-900/70 backdrop-blur-md border border-white/10 rounded-2xl px-6 py-3 shadow-xl pointer-events-none">
        <span className="text-3xl">🐾</span>
        <div>
          <h1 className="text-white font-extrabold text-xl tracking-tight leading-none">
            Paws &amp; Path
          </h1>
          <p className="text-gray-400 text-xs mt-0.5 font-medium">
            Educational Geography Platform
          </p>
        </div>
      </div>

      {/* ── Style pill ── */}
      <div className="flex items-center gap-1 bg-gray-900/80 backdrop-blur-md border border-white/10 rounded-full p-1 shadow-lg">
        {VARIANTS.map(({ variant, label, emoji, activeClass }) => (
          <button
            key={variant}
            id={`btn-map-${variant}`}
            onClick={() => onVariantChange(variant)}
            className={[
              'flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200',
              mapVariant === variant ? activeClass : 'text-gray-400 hover:text-white',
            ].join(' ')}
          >
            <span>{emoji}</span> {label}
          </button>
        ))}
      </div>
    </div>
  );
}

```

## `src/components/HUD/WeatherPanel.tsx`

```tsx
import type {
  GraphicsTier,
  WeatherLayer,
  WeatherStatus,
} from '../../hooks/useWeather';

// Re-export WEATHER_LAYERS definition so it lives beside this panel
export const WEATHER_LAYERS: Array<{
  id: WeatherLayer;
  label: string;
  emoji: string;
  activeClass: string;
}> = [
  { id: 'none',          label: 'Clear',       emoji: '✕',  activeClass: 'bg-gray-600 text-white shadow-md shadow-gray-500/20' },
  { id: 'clouds',        label: 'Clouds',      emoji: '☁️', activeClass: 'bg-slate-500 text-white shadow-md shadow-slate-400/30' },
  { id: 'precipitation', label: 'Rain',        emoji: '🌧️', activeClass: 'bg-blue-600 text-white shadow-md shadow-blue-500/30' },
  { id: 'temp',          label: 'Temperature', emoji: '🌡️', activeClass: 'bg-orange-500 text-white shadow-md shadow-orange-400/30' },
];

interface WeatherPanelProps {
  weatherLayer: WeatherLayer;
  setWeatherLayer: (layer: WeatherLayer) => void;
  graphicsTier: GraphicsTier;
  weatherStatus: WeatherStatus;
  legendCanvasRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * WeatherPanel
 *
 * HUD panel that hosts:
 *  - The weather layer selector buttons (None / Clouds / Rain / Temperature)
 *  - The dynamic ColorRamp legend strip (rendered imperatively by useWeather
 *    into `legendCanvasRef`)
 *  - The weather status badge (idle / loading / ok / error)
 */
export default function WeatherPanel({
  weatherLayer,
  setWeatherLayer,
  graphicsTier,
  weatherStatus,
  legendCanvasRef,
}: WeatherPanelProps) {
  return (
    <>
      {/* ── Section heading ── */}
      <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-widest px-1.5 pb-0.5 border-b border-white/10 mt-0.5">
        🌍 Weather
      </p>

      {/* ── Layer buttons ── */}
      {WEATHER_LAYERS.map(({ id, label, emoji, activeClass }) => {
        // On Low tier, the clouds button is disabled.
        const isDisabled = graphicsTier === 'low' && id === 'clouds';
        return (
          <button
            key={id}
            id={`btn-weather-${id}`}
            onClick={() => !isDisabled && setWeatherLayer(id)}
            disabled={isDisabled}
            title={isDisabled ? 'Clouds disabled on Low graphics tier' : undefined}
            className={[
              'flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200',
              isDisabled
                ? 'opacity-30 cursor-not-allowed text-gray-600'
                : weatherLayer === id
                  ? activeClass
                  : 'text-gray-400 hover:text-white hover:bg-white/5',
            ].join(' ')}
          >
            <span>{emoji}</span>
            {label}
            {graphicsTier !== 'high' && id !== 'none' && !isDisabled && (
              <span className="ml-auto text-[9px] text-gray-500 font-normal">static</span>
            )}
          </button>
        );
      })}

      {/* ── Dynamic legend strip ── */}
      {(weatherLayer === 'temp' || weatherLayer === 'precipitation') && (
        <div className="flex flex-col gap-1 px-1.5 mt-1 border-t border-white/5 pt-1.5 overflow-hidden max-w-full">
          {/* overflow-hidden prevents the imperatively-injected canvas (which may
              carry a hard pixel `width` attribute) from blowing out the container. */}
          <div ref={legendCanvasRef} className="w-full h-2.5 rounded shadow-inner overflow-hidden" />
          <div className="flex justify-between text-[9px] text-gray-400 font-medium font-mono px-0.5 opacity-80">
            <span>{weatherLayer === 'temp' ? '-10°C' : '0'}</span>
            <span>{weatherLayer === 'temp' ? '50°C' : '50+ mm/h'}</span>
          </div>
        </div>
      )}

      {/* ── Status badge ── */}
      {weatherStatus === 'loading' && (
        <div className="flex items-center gap-1.5 px-1.5 pt-1 border-t border-white/10">
          <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse flex-shrink-0" />
          <span className="text-yellow-400 text-[10px] font-medium">Loading layer…</span>
        </div>
      )}
      {weatherStatus === 'ok' && (
        <div className="flex items-center gap-1.5 px-1.5 pt-1 border-t border-white/10">
          <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
          <span className="text-emerald-400 text-[10px] font-medium">
            {graphicsTier === 'high' ? 'Animating ✓' : 'Loaded ✓'}
          </span>
        </div>
      )}
      {weatherStatus === 'error' && (
        <div className="flex items-center gap-1.5 px-1.5 pt-1 border-t border-red-500/30">
          <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
          <span className="text-red-400 text-[10px] font-bold">Layer error — check console</span>
        </div>
      )}
    </>
  );
}

```

## `src/components/MapContainer.tsx`

```tsx
import { useState, useRef, useCallback, useEffect, type CSSProperties } from 'react';
import Map, {
  Source,
  Layer,
  type MapRef,
  type MapEvent,
  type MapLayerMouseEvent,
  type LayerProps,
} from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import * as maptilersdk from '@maptiler/sdk';
import { config, Map as MaptilerMap } from '@maptiler/sdk';
import '@maptiler/sdk/style.css';
import { VIETNAM_DATA } from '../data/countryData';
import type { ViewMode } from '../types';
import EarthCrossSection from './EarthCrossSection';
import { useWeather, type GraphicsTier, type WeatherLayer } from '../hooks/useWeather';
import GraphicsToggle from './HUD/GraphicsToggle';
import WeatherPanel from './HUD/WeatherPanel';
import StyleSwitcher, { type MapVariant } from './HUD/StyleSwitcher';
import MapOverlays from './HUD/MapOverlays';

// ─── MapTiler API Key ──────────────────────────────────────────────────────────
// Must be set before any SDK map is instantiated.
config.apiKey = 'BlEfBgEJM1KTHsL8GhXf';

// ─── Constants ────────────────────────────────────────────────────────────────
const GRAPHICS_STORAGE_KEY = 'paws_path_graphics';

export const MAP_STYLES: Record<MapVariant, string> = {
  satellite: 'https://api.maptiler.com/maps/hybrid-v4/style.json',
  streets: 'https://api.maptiler.com/maps/streets-v4/style.json',
  dark: 'https://api.maptiler.com/maps/topo-v2-dark/style.json', // Updated to Topo Dark
};

const GLOBE_VIEW = { longitude: 105.8, latitude: 14.0, zoom: 2, pitch: 20, bearing: 0 };
const FLY_DURATION = 2000;
const CROSS_SECTION_ZOOM_THRESHOLD = 5;
const ZOOMED_IN_ZOOM = 6;

const INTERACTIVE_COUNTRIES: Record<string, { name: string; coordinates: [number, number] }> = {
  VN: { name: 'Vietnam', coordinates: VIETNAM_DATA.coordinates },
};

// ─── MapLibre Layer Style Definitions ─────────────────────────────────────────

const hoverFillLayer: LayerProps = {
  id: 'countries-hover-fill',
  type: 'fill',
  source: 'natural-earth',
  paint: {
    'fill-color': [
      'case',
      ['in', ['get', 'ISO_A2'], ['literal', Object.keys(INTERACTIVE_COUNTRIES)]],
      'rgba(52, 211, 153, 0.25)',
      'rgba(100, 160, 255, 0.12)',
    ],
    'fill-opacity': [
      'case',
      ['boolean', ['feature-state', 'hovered'], false],
      1,
      0,
    ],
  },
};

const hoverBorderLayer: LayerProps = {
  id: 'countries-hover-border',
  type: 'line',
  source: 'natural-earth',
  paint: {
    'line-color': [
      'case',
      ['in', ['get', 'ISO_A2'], ['literal', Object.keys(INTERACTIVE_COUNTRIES)]],
      '#34d399',
      '#60a5fa',
    ],
    'line-width': [
      'case',
      ['in', ['get', 'ISO_A2'], ['literal', Object.keys(INTERACTIVE_COUNTRIES)]],
      2.5,
      1.5,
    ],
    'line-opacity': [
      'case',
      ['boolean', ['feature-state', 'hovered'], false],
      1,
      0,
    ],
  },
};

const countryBorderLayer: LayerProps = {
  id: 'countries-border',
  type: 'line',
  source: 'natural-earth',
  paint: {
    'line-color': 'rgba(255,255,255,0.08)',
    'line-width': 0.5,
  },
};

// ─── City Weather Label Layer ─────────────────────────────────────────────────
// Renders the city name and temperature together as a single text block.
// This allows MapLibre's native collision detection to hide both gracefully
// when the map is too crowded, preventing "orphan" temperature numbers.
const cityWeatherLabelLayer: LayerProps = {
  id: 'city-weather-labels',
  type: 'symbol',
  source: 'city-weather-labels',
  minzoom: 4, // Completely hides the layer when zoomed out below level 4
  layout: {
    'text-field': [
      'format',
      ['get', 'name'], { 'font-scale': 0.85 },
      '\n', {},
      ['concat', ['to-string', ['get', 'temperature']], '°'], { 'font-scale': 1.15 }
    ],
    'text-font': ['Noto Sans Regular', 'Arial Unicode MS Regular'],
    'text-anchor': 'top',
    'text-justify': 'center',
    'text-allow-overlap': false,      // MUST be false to prevent orphan numbers
    'text-ignore-placement': false,   // MUST be false to prevent orphan numbers
    'symbol-spacing': 300,
  },
  paint: {
    'text-color': '#FFFFFF',
    'text-halo-color': '#000000',
    'text-halo-width': 1.5,
    'text-halo-blur': 0.5,
  },
};


// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Returns the persisted graphics tier from localStorage, falling back to an
 * auto-detected tier based on the number of logical CPU cores.
 */
function getOptimalGraphicsTier(): GraphicsTier {
  const saved = localStorage.getItem(GRAPHICS_STORAGE_KEY);
  if (saved === 'low' || saved === 'medium' || saved === 'high') return saved;
  const cores = navigator.hardwareConcurrency || 4;
  if (cores <= 4) return 'low';
  if (cores <= 6) return 'medium';
  return 'high';
}

// ─── MapContainer ──────────────────────────────────────────────────────────────

export default function MapContainer() {
  // ── High-level state ────────────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState<ViewMode>('GLOBE');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [mapVariant, setMapVariant] = useState<MapVariant>('satellite');
  const [weatherLayer, setWeatherLayer] = useState<WeatherLayer>('none');

  // Ref mirror so applyGlobe callbacks read the live weatherLayer value
  const weatherLayerRef = useRef<WeatherLayer>('none');
  weatherLayerRef.current = weatherLayer;

  const previousMapVariant = useRef<'satellite' | 'streets'>('satellite');

  // ── Graphics Tier: lazy init reads localStorage / hardware once ─────────────
  const [graphicsTier, setGraphicsTier] = useState<GraphicsTier>(getOptimalGraphicsTier);

  // Ref mirror so applyGlobe (closed inside handleMapLoad) always reads the
  // current tier without being part of the closure's capture list.
  const graphicsTierRef = useRef<GraphicsTier>(graphicsTier);
  graphicsTierRef.current = graphicsTier;

  const handleGraphicsChange = (tier: GraphicsTier) => {
    localStorage.setItem(GRAPHICS_STORAGE_KEY, tier);
    setGraphicsTier(tier);
  };

  // ── Map refs ────────────────────────────────────────────────────────────────
  // The react-map-gl MapRef — gives us access to the underlying maplibre-gl Map
  const mapRef = useRef<MapRef>(null);

  // Ref for the generated ColorRamp legend canvas (passed to useWeather)
  const legendCanvasRef = useRef<HTMLDivElement>(null);

  // Ref to the @maptiler/sdk Map instance — required by weather layer onAdd()
  // because TileLayer.onAdd(map: MapSDK, ...) calls SDK-specific methods that
  // don't exist on a plain maplibre-gl Map instance.
  const sdkMapRef = useRef<MaptilerMap | null>(null);

  // ── Country hover / selection state ────────────────────────────────────────
  const [hoveredCountry, setHoveredCountry] = useState<{
    featureId: number | string | undefined;
    iso: string;
    name: string;
  } | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [currentZoom, setCurrentZoom] = useState(GLOBE_VIEW.zoom);

  const hoveredFeatureId = useRef<number | string | undefined>(undefined);
  const zoomRef = useRef(GLOBE_VIEW.zoom);

  // ── Weather hook ────────────────────────────────────────────────────────────
  // Owns the entire MapTiler weather layer lifecycle + legend canvas rendering.
  const { weatherStatus, cityWeatherLabels } = useWeather(sdkMapRef, weatherLayer, graphicsTier, legendCanvasRef);


  // ── Map init ────────────────────────────────────────────────────────────────
  const handleMapLoad = (evt: MapEvent) => {
    const map = evt.target;

    // Re-use the maplibre-gl Map from react-map-gl and cast it to `MaptilerMap`
    // with `as unknown as MaptilerMap`. Because MaptilerMap extends
    // maplibre-gl.Map, all inherited methods are present. The only methods the
    // weather SDK's TileLayer actually uses at runtime (triggerRepaint,
    // getCanvas, on/off, isMoving, getZoom, getCenter, getBounds,
    // getProjection) are all inherited from maplibre-gl.Map, so the duck-type
    // cast works perfectly.
    const mlMap = mapRef.current!.getMap();
    console.log('[Map] Engine instantiated:', mlMap.constructor.name);
    sdkMapRef.current = mlMap as unknown as MaptilerMap;

    const applyGlobe = () => {
      const tier = graphicsTierRef.current;

      if (tier === 'low') {
        // Low tier: flat 2-D Mercator — skip globe WebGL, no atmosphere overhead.
        map.setProjection({ type: 'mercator' });
        // Mercator projection renders incorrectly (tiled / tilted) when pitch
        // is non-zero at low zoom levels. Force pitch to 0 immediately.
        if (map.getPitch() !== 0) {
          map.easeTo({ pitch: 0, duration: 300 });
        }
        // Remove sky so the atmosphere shader doesn't run.
        try { map.setSky({}); } catch { /* not all styles support setSky */ }
      } else {
        // Medium / High: full 3-D globe with atmospheric sky halo.
        map.setProjection({ type: 'globe' });
        map.setSky({
          'sky-color': '#88C6FC',
          'sky-horizon-blend': 0.5,
          'horizon-color': '#ffffff',
          'horizon-fog-blend': 0.1,
          'fog-color': '#0a0a1a',
          'fog-ground-blend': 0.9,
        });
      }
    };

    applyGlobe(); // first load
    map.on('styledata', applyGlobe);
  };

  // ── Zoom tracking ───────────────────────────────────────────────────────────
  const handleZoom = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const zoom = map.getZoom();
    zoomRef.current = zoom;
    setCurrentZoom(zoom);

    if (zoom >= CROSS_SECTION_ZOOM_THRESHOLD && hoveredFeatureId.current !== undefined) {
      map.setFeatureState(
        { source: 'natural-earth', id: hoveredFeatureId.current },
        { hovered: false }
      );
      hoveredFeatureId.current = undefined;
      setHoveredCountry(null);
      map.getCanvas().style.cursor = '';
    }

    if (zoom < GLOBE_VIEW.zoom + 1) {
      setSelectedCountry(null);
    }
  }, []);

  // ── Country hover ───────────────────────────────────────────────────────────
  const handleMouseMove = useCallback((evt: MapLayerMouseEvent) => {
    if (isTransitioning || viewMode !== 'GLOBE' || zoomRef.current >= CROSS_SECTION_ZOOM_THRESHOLD) return;
    const map = mapRef.current;
    if (!map) return;

    let features: maplibregl.MapGeoJSONFeature[] = [];
    try {
      if (map.getLayer('countries-hover-fill')) {
        features = map.queryRenderedFeatures(evt.point, {
          layers: ['countries-hover-fill'],
        });
      }
    } catch {
      // Layer temporarily absent during style swap
    }

    if (hoveredFeatureId.current !== undefined) {
      map.setFeatureState(
        { source: 'natural-earth', id: hoveredFeatureId.current },
        { hovered: false }
      );
      hoveredFeatureId.current = undefined;
      setHoveredCountry(null);
    }

    if (features.length > 0) {
      const feature = features[0];
      const id = feature.id;
      const iso = (feature.properties?.ISO_A2 as string) ?? '';
      const name = (feature.properties?.NAME as string) ?? '';

      hoveredFeatureId.current = id;
      map.setFeatureState(
        { source: 'natural-earth', id },
        { hovered: true }
      );
      setHoveredCountry({ featureId: id, iso, name });
      map.getCanvas().style.cursor = INTERACTIVE_COUNTRIES[iso] ? 'pointer' : 'crosshair';
    } else {
      map.getCanvas().style.cursor = '';
    }
  }, [isTransitioning, viewMode]);

  // ── Mouse leave ─────────────────────────────────────────────────────────────
  const handleMouseLeave = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    if (hoveredFeatureId.current !== undefined) {
      map.setFeatureState(
        { source: 'natural-earth', id: hoveredFeatureId.current },
        { hovered: false }
      );
      hoveredFeatureId.current = undefined;
    }
    setHoveredCountry(null);
    map.getCanvas().style.cursor = '';
  }, []);

  // ── Country click ───────────────────────────────────────────────────────────
  const handleMapClick = useCallback((evt: MapLayerMouseEvent) => {
    if (isTransitioning || viewMode !== 'GLOBE') return;
    const map = mapRef.current;
    if (!map) return;

    let features: maplibregl.MapGeoJSONFeature[] = [];
    try {
      if (map.getLayer('countries-hover-fill')) {
        features = map.queryRenderedFeatures(evt.point, {
          layers: ['countries-hover-fill'],
        });
      }
    } catch {
      // Layer temporarily absent during style swap
    }

    if (features.length === 0) return;
    const iso = (features[0].properties?.ISO_A2 as string) ?? '';
    const country = INTERACTIVE_COUNTRIES[iso];
    if (!country) return;

    setIsTransitioning(true);
    setSelectedCountry(iso);

    map.flyTo({
      center: country.coordinates,
      zoom: ZOOMED_IN_ZOOM,
      pitch: 0,
      bearing: 0,
      duration: FLY_DURATION,
      essential: true,
    });

    setTimeout(() => {
      setIsTransitioning(false);
    }, FLY_DURATION + 200);
  }, [isTransitioning, viewMode]);

  // ── Drill into Earth ─────────────────────────────────────────────────────────
  const handleDrillIn = useCallback(() => {
    setViewMode('CROSS_SECTION');
  }, []);

  // ── Back to Globe ────────────────────────────────────────────────────────────
  const handleBackToGlobe = () => {
    setViewMode('GLOBE');
    setSelectedCountry(null);
    setTimeout(() => {
      mapRef.current?.flyTo({
        center: [GLOBE_VIEW.longitude, GLOBE_VIEW.latitude],
        zoom: GLOBE_VIEW.zoom,
        pitch: GLOBE_VIEW.pitch,
        bearing: GLOBE_VIEW.bearing,
        duration: 1800,
        essential: true,
      });
    }, 50);
  };

  // ── Auto-switch basemap for weather contrast ─────────────────────────────────
  useEffect(() => {
    if (weatherLayer === 'temp' || weatherLayer === 'precipitation') {
      if (mapVariant === 'satellite' || mapVariant === 'streets') {
        previousMapVariant.current = mapVariant;
      }
      setMapVariant('dark');
    } else {
      setMapVariant(previousMapVariant.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weatherLayer]);

  // ── Re-apply projection when tier changes (map already loaded) ───────────────
  // The applyGlobe inside handleMapLoad fires on styledata, but when the user
  // toggles the tier at runtime we need to push the projection change immediately.
  //
  // IMPORTANT: use sdkMapRef.current (the raw maplibre-gl Map stored in
  // handleMapLoad) — NOT mapRef.current, which is the react-map-gl MapRef
  // wrapper and does NOT expose setProjection / setSky directly.
  useEffect(() => {
    const mlMap = sdkMapRef.current as unknown as {
      isStyleLoaded(): boolean;
      setProjection(p: { type: string }): void;
      setSky(sky: Record<string, unknown>): void;
    } | null;
    if (!mlMap || !mlMap.isStyleLoaded()) return;

    if (graphicsTier === 'low') {
      mlMap.setProjection({ type: 'mercator' });
      try { mlMap.setSky({}); } catch { /* not all styles support setSky */ }
    } else {
      mlMap.setProjection({ type: 'globe' });
      mlMap.setSky({
        'sky-color': '#88C6FC',
        'sky-horizon-blend': 0.5,
        'horizon-color': '#ffffff',
        'horizon-fog-blend': 0.1,
        'fog-color': '#0a0a1a',
        'fog-ground-blend': 0.9,
      });
    }
  }, [graphicsTier]);

  // ── Derived UI state ─────────────────────────────────────────────────────────
  const mapHidden = viewMode === 'CROSS_SECTION';
  const isInteractiveHover = hoveredCountry ? !!INTERACTIVE_COUNTRIES[hoveredCountry.iso] : false;
  const canDrillIn =
    selectedCountry !== null &&
    currentZoom >= CROSS_SECTION_ZOOM_THRESHOLD &&
    !isTransitioning &&
    viewMode === 'GLOBE';

  // Handler that also keeps `previousMapVariant` ref in sync before switching
  const handleVariantChange = (variant: MapVariant) => {
    if (variant === 'satellite' || variant === 'streets') {
      previousMapVariant.current = variant;
    }
    setMapVariant(variant);
  };

  const wrapperStyle: CSSProperties =
    mapVariant === 'satellite'
      ? {
        backgroundColor: '#000000',
        backgroundImage: "url('/images/space-bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        transition: 'background 0.6s ease',
      }
      : mapVariant === 'dark'
        ? {
          backgroundColor: '#050510',
          transition: 'background 0.6s ease',
        }
        : {
          background: 'radial-gradient(circle at center, #c5e1eb 0%, #4a729c 40%, #243b55 100%)',
          transition: 'background 0.6s ease',
        };

  return (
    <div className="w-screen h-screen relative overflow-hidden" style={wrapperStyle}>

      {/* ── MapLibre Globe ── */}
      <div
        className={[
          'absolute inset-0 transition-opacity',
          mapHidden
            ? 'opacity-0 pointer-events-none duration-700'
            : 'opacity-100 duration-500',
        ].join(' ')}
      >
        <Map
          mapLib={maptilersdk as any}
          ref={mapRef}
          id="globe-map"
          initialViewState={{
            longitude: GLOBE_VIEW.longitude,
            latitude: GLOBE_VIEW.latitude,
            zoom: GLOBE_VIEW.zoom,
            pitch: GLOBE_VIEW.pitch,
            bearing: GLOBE_VIEW.bearing,
          }}
          mapStyle={MAP_STYLES[mapVariant]}
          style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
          onLoad={handleMapLoad}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={handleMapClick}
          onZoom={handleZoom}
          attributionControl={false}
          interactiveLayerIds={['countries-hover-fill']}
          minZoom={2.5}
          maxPitch={85}
        >
          {/* Natural Earth GeoJSON: country borders + hover layers */}
          <Source
            id="natural-earth"
            type="geojson"
            data="/data/ne_50m_admin_0_countries.json"
            promoteId="ISO_A2"
          >
            <Layer {...countryBorderLayer} />
            <Layer {...hoverFillLayer} />
            <Layer {...hoverBorderLayer} />
          </Source>

          {/* City weather labels — Windy-style stacked name + temperature */}
          {weatherLayer === 'temp' && cityWeatherLabels.features.length > 0 && (
            <Source
              id="city-weather-labels"
              type="geojson"
              data={cityWeatherLabels}
            >
              <Layer {...cityWeatherLabelLayer} />
            </Source>
          )}
        </Map>
      </div>

      {/* ── EarthCrossSection ── */}
      {viewMode === 'CROSS_SECTION' && (
        <EarthCrossSection
          data={VIETNAM_DATA}
          onBackToGlobe={handleBackToGlobe}
        />
      )}

      {/* ── HUD: Top-centre Branding + Style Switcher ── */}
      {viewMode === 'GLOBE' && (
        <StyleSwitcher mapVariant={mapVariant} onVariantChange={handleVariantChange} />
      )}

      {/* ── HUD: Bottom overlays (tooltips, hints, drill button) ── */}
      <MapOverlays
        viewMode={viewMode}
        hoveredCountry={hoveredCountry}
        selectedCountry={selectedCountry}
        isTransitioning={isTransitioning}
        canDrillIn={canDrillIn}
        isInteractiveHover={isInteractiveHover}
        interactiveCountries={INTERACTIVE_COUNTRIES}
        onDrillIn={handleDrillIn}
      />

      {/* ── HUD: Right-side panel (Graphics + Weather) ── */}
      <div className="absolute top-5 right-5 z-30 flex flex-col items-end gap-2">

        {/* w-48 + overflow-hidden stop the imperatively-injected canvas strip
            (which carries a hard pixel `width` attribute) from blowing out
            the flex container width. */}
        {viewMode === 'GLOBE' && (
          <div className="flex flex-col gap-1.5 bg-gray-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-2.5 shadow-xl w-48 overflow-hidden">
            <GraphicsToggle
              graphicsTier={graphicsTier}
              onGraphicsChange={handleGraphicsChange}
            />
            <WeatherPanel
              weatherLayer={weatherLayer}
              setWeatherLayer={setWeatherLayer}
              graphicsTier={graphicsTier}
              weatherStatus={weatherStatus}
              legendCanvasRef={legendCanvasRef}
            />
          </div>
        )}

        {/* DEV viewMode badge */}
        <div className={[
          'flex items-center gap-2 backdrop-blur-sm rounded-full px-3 py-1.5 border',
          viewMode === 'GLOBE'
            ? 'bg-gray-900/80 border-gray-700'
            : 'bg-violet-900/80 border-violet-600/50',
        ].join(' ')}>
          <span className={[
            'w-2 h-2 rounded-full animate-pulse',
            viewMode === 'GLOBE' ? 'bg-emerald-400' : 'bg-violet-400',
          ].join(' ')} />
          <span className={[
            'text-xs font-mono',
            viewMode === 'GLOBE' ? 'text-gray-400' : 'text-violet-300',
          ].join(' ')}>
            {viewMode}
          </span>
        </div>
      </div>
    </div>
  );
}
```

## `src/data/countryData.ts`

```ts
// ─── Type Definitions ──────────────────────────────────────────────────────────

export interface LayerItem {
  name: string;
  type: string;
  icon: string;
  description: string;
}

export interface CountryData {
  id: string;
  name: string;
  coordinates: [number, number]; // [longitude, latitude]
  flag: string;
  layers: {
    surface: LayerItem[];
    soil: LayerItem[];
    bedrock: LayerItem[];
  };
}


// ─── Mock Data: Vietnam ────────────────────────────────────────────────────────

export const VIETNAM_DATA: CountryData = {
  id: 'VN',
  name: 'Vietnam',
  coordinates: [108.2022, 14.0583],
  flag: '🇻🇳',
  layers: {
    // 🌿 SURFACE — Delicacies & Flora visible at ground level
    surface: [
      {
        name: 'Phở',
        type: 'delicacy',
        icon: '🍜',
        description: 'Iconic Vietnamese noodle soup with fragrant broth, rice noodles, and herbs.',
      },
      {
        name: 'Bánh Mì',
        type: 'delicacy',
        icon: '🥖',
        description: 'Crispy French baguette filled with pork, pickled vegetables, and fresh chili.',
      },
      {
        name: 'Gỏi Cuốn',
        type: 'delicacy',
        icon: '🫔',
        description: 'Fresh spring rolls wrapped in rice paper with shrimp, pork, and vermicelli.',
      },
      {
        name: 'Bún Bò Huế',
        type: 'delicacy',
        icon: '🥣',
        description: 'Spicy lemongrass beef noodle soup originating from Huế city.',
      },
      {
        name: 'Lotus',
        type: 'flora',
        icon: '🌸',
        description: "Vietnam's national flower, blooming in ponds and lakes across the country.",
      },
      {
        name: 'Bamboo',
        type: 'flora',
        icon: '🎋',
        description: 'Ubiquitous in Vietnamese culture — used for construction, food, and crafts.',
      },
      {
        name: 'Dragon Fruit',
        type: 'flora',
        icon: '🐉',
        description: "Vietnam is one of the world's top exporters of this vivid tropical fruit.",
      },
    ],

    // 🌱 SOIL — Agricultural crops and farming heritage
    soil: [
      {
        name: 'Coffee',
        type: 'crop',
        icon: '☕',
        description: "Vietnam is the world's 2nd largest coffee producer, famous for Robusta beans.",
      },
      {
        name: 'Rice',
        type: 'crop',
        icon: '🌾',
        description: 'The Mekong Delta is one of the most productive rice-growing regions on Earth.',
      },
      {
        name: 'Pepper',
        type: 'crop',
        icon: '🌶️',
        description: 'Phú Quốc Island and Đắk Lắk produce some of the finest pepper in the world.',
      },
      {
        name: 'Cashew',
        type: 'crop',
        icon: '🥜',
        description: "Vietnam is the world's leading cashew exporter, grown in the southeast.",
      },
      {
        name: 'Red Clay Soil',
        type: 'soil_type',
        icon: '🟤',
        description: 'Laterite soil in the Central Highlands is ideal for coffee and rubber cultivation.',
      },
      {
        name: 'Alluvial Soil',
        type: 'soil_type',
        icon: '🪣',
        description: 'Rich river delta sediment from the Mekong and Red River feeds millions.',
      },
    ],

    // 🪨 BEDROCK — Minerals, ores, and geological features
    bedrock: [
      {
        name: 'Bauxite',
        type: 'ore',
        icon: '🪨',
        description: "Vietnam holds the world's 3rd largest bauxite reserves, mainly in the Central Highlands.",
      },
      {
        name: 'Coal',
        type: 'ore',
        icon: '⚫',
        description: "Quảng Ninh province is the heart of Vietnam's coal mining industry.",
      },
      {
        name: 'Crude Oil',
        type: 'resource',
        icon: '🛢️',
        description: 'Offshore oil fields in the South China Sea, including Bạch Hổ, are major producers.',
      },
      {
        name: 'Titanium',
        type: 'ore',
        icon: '⚙️',
        description: 'Coastal sand dunes contain rich titanium-iron ore deposits along the central coast.',
      },
      {
        name: 'Limestone Karst',
        type: 'geology',
        icon: '🏔️',
        description: 'Ha Long Bay and Phong Nha feature dramatic limestone formations millions of years old.',
      },
      {
        name: 'Tin & Tungsten',
        type: 'ore',
        icon: '🔩',
        description: 'Found in the northern highlands, historically mined since the French colonial era.',
      },
    ],
  },
};

```

## `src/hooks/useWeather.ts`

```ts
import { useRef, useState, useEffect } from 'react';
import { type Map as MaptilerMap } from '@maptiler/sdk';
import {
  TemperatureLayer,
  PrecipitationLayer,
  RadarLayer,
  ColorRamp,
  type TemperaturePickAt,
} from '@maptiler/weather';

import type { FeatureCollection, Point } from 'geojson';

// ─── GeoJSON type alias for city weather labels ────────────────────────────────
type CityLabelCollection = FeatureCollection<Point, { name: string; temperature: number }>;

// ─── Shared types (re-exported so HUD components can import from here) ─────────
export type GraphicsTier = 'low' | 'medium' | 'high';
export type WeatherLayer = 'none' | 'clouds' | 'precipitation' | 'temp';
export type WeatherStatus = 'idle' | 'loading' | 'ok' | 'error';

// Stable ID used for every MapTiler weather layer instance
const MT_LAYER_ID = 'mt-weather';

const windyStyleRamp = new ColorRamp({
  stops: [
    { value: -20, color: [49, 54, 149, 255] },   // Deep purple
    { value: -10, color: [69, 117, 180, 255] },  // Blue
    { value: 0, color: [116, 173, 209, 255] }, // Light blue/Cyan
    { value: 10, color: [171, 217, 233, 255] }, // Pale green-blue
    { value: 20, color: [253, 174, 97, 255] },  // Yellow/Orange
    { value: 28, color: [244, 109, 67, 255] },  // Bright Orange
    { value: 35, color: [215, 48, 39, 255] },   // Strong Red
    { value: 45, color: [165, 0, 38, 255] }     // Dark Crimson
  ]
});

/**
 * useWeather
 *
 * Manages the full lifecycle of a MapTiler Weather SDK layer on top of a
 * react-map-gl / maplibre-gl map:
 *
 *  • Attaches a `styledata` listener so the layer is automatically re-injected
 *    after every basemap style swap (satellite → dark, etc.).
 *  • Tears down the previous layer whenever `weatherLayer` or `graphicsTier`
 *    changes before injecting the new one.
 *  • Renders the ColorRamp legend canvas into `legendCanvasRef` for temp /
 *    precipitation layers.
 *  • Returns `weatherStatus` so the parent can display a HUD status badge.
 *
 * @param sdkMapRef       Ref to the raw maplibre-gl Map (set inside handleMapLoad)
 * @param weatherLayer    Currently selected weather layer
 * @param graphicsTier    Current graphics quality tier
 * @param legendCanvasRef Ref to the <div> that hosts the generated canvas strip
 */
// Empty FeatureCollection re-used as a stable initial value and reset value.
const EMPTY_LABELS: CityLabelCollection = { type: 'FeatureCollection', features: [] };

export function useWeather(
  sdkMapRef: React.RefObject<MaptilerMap | null>,
  weatherLayer: WeatherLayer,
  graphicsTier: GraphicsTier,
  legendCanvasRef: React.RefObject<HTMLDivElement | null>,
): { weatherStatus: WeatherStatus; cityWeatherLabels: CityLabelCollection } {
  const [weatherStatus, setWeatherStatus] = useState<WeatherStatus>('idle');

  // GeoJSON fed into the city-label <Source> in MapContainer.
  const [cityWeatherLabels, setCityWeatherLabels] = useState<CityLabelCollection>(EMPTY_LABELS);

  // Tracks the currently active MapTiler WebGL layer ID so we can remove it
  const activeWeatherLayerId = useRef<string | null>(null);

  // Tracks any pending attach timeout to prevent concurrent layer injection races
  const attachTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce timer for GPU pixel reads — cleared on every pan/zoom event.
  const sampleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Stores the active moveend listener so it can be removed during cleanup.
  const onMoveEndRef = useRef<(() => void) | null>(null);

  // ── Imperative MapTiler Weather Layer management ────────────────────────────
  //
  // Architecture: event-driven styledata listener
  // ─────────────────────────────────────────────
  // MapLibre wipes its entire WebGL layer stack every time a new basemap style
  // URL is loaded (satellite → dark, etc.). A one-shot addLayer() call made
  // *before* that style settles is silently discarded.
  //
  // Fix: define renderWeather locally, attach it as a `styledata` listener so
  // it fires automatically after every style swap as well as on the initial
  // load. The listener itself guards with isStyleLoaded() so only the final
  // "style fully ready" event actually adds the layer.
  //
  // Graphics-tier rules:
  //   Low    → clouds layer completely skipped; temp/rain added but NOT animated.
  //   Medium → all layers added, NOT animated (static snapshot).
  //   High   → all layers added AND animated at 3600× real-time (60 FPS).
  useEffect(() => {
    const sdkMap = sdkMapRef.current;
    if (!sdkMap) return;

    // Typed helper casts — sdkMap is the raw maplibre-gl Map (set in handleMapLoad).
    // `fn: (e?: any) => void` is intentionally wider than `() => void` so both
    // parameterless listeners (applyGlobe) and parameterised ones (onSourceData,
    // onError) can be registered without type errors.
    const mlMap = sdkMap as unknown as {
      isStyleLoaded(): boolean;
      getLayer(id: string): unknown;
      addLayer(layer: unknown, beforeId?: string): void;
      removeLayer(id: string): void;
      getStyle(): { layers: Array<{ id: string; type: string; layout?: Record<string, unknown> }> };
      setPaintProperty(layerId: string, name: string, value: unknown): void;
      getZoom(): number;
      queryRenderedFeatures(geometry?: unknown, options?: { layers?: string[] }): Array<{
        geometry: { type: string; coordinates: number[] };
        properties: Record<string, unknown> | null;
      }>;
      on(event: string, fn: (e?: any) => void): void;
      off(event: string, fn: (e?: any) => void): void;
    };

    // ── renderWeather: the single function that owns layer lifecycle ──────────
    // Called both by the styledata listener and once immediately below.
    const renderWeather = () => {
      // Guard: only act when the style JSON + all resources are fully parsed.
      // styledata fires many times per load; isStyleLoaded() is true only once.
      //
      // Race-condition fix for Bug 2 (precipitation direct-click):
      // When `weatherLayer` switches to precipitation the auto-dark-basemap swap
      // fires a styledata event. That event can arrive BEFORE this effect has
      // registered its listener, and when the listener fires during the swap
      // isStyleLoaded() is still false — so we bailed and never re-tried.
      //
      // Solution: if the style isn't loaded yet, schedule a short poll so we
      // catch the "style fully ready" moment even when no further styledata
      // event fires after the final paint.
      if (!mlMap.isStyleLoaded()) {
        if (attachTimeoutRef.current) return; // poll already running
        let pollAttempts = 0;
        const poll = () => {
          pollAttempts++;
          if (mlMap.isStyleLoaded()) {
            attachTimeoutRef.current = null;
            renderWeather(); // style now ready — run the full logic
          } else if (pollAttempts < 30) {
            attachTimeoutRef.current = setTimeout(poll, 100);
          } else {
            // Give up after 3 s to avoid memory leaks
            attachTimeoutRef.current = null;
            console.warn('[Weather] Timed out waiting for style to load.');
          }
        };
        attachTimeoutRef.current = setTimeout(poll, 100);
        return;
      }

      // ── Toggle Water Transparency & Enhance Text Labels ───────────────────
      // When a dark basemap is active, country / city labels are too dim to
      // read through colourful weather tiles.  Override every symbol layer that
      // carries text to pure white with a black halo so they always pop.
      const styleLayers = mlMap.getStyle()?.layers ?? [];
      const isWeatherActive = weatherLayer !== 'none';

      for (const layer of styleLayers) {
        if (layer.id.toLowerCase().includes('water') || layer.id.toLowerCase().includes('ocean')) {
          try {
            mlMap.setPaintProperty(layer.id, 'fill-opacity', isWeatherActive ? 0 : 1);
          } catch (e) {
            console.warn('[Weather] Could not toggle water transparency', e);
          }
        }

        const lowerId = layer.id.toLowerCase();
        const isMacro = lowerId.includes('country') || lowerId.includes('continent') ||
          lowerId.includes('state') || lowerId.includes('province');
        const isCity = lowerId.includes('city') || lowerId.includes('town') ||
          lowerId.includes('village') || lowerId.includes('suburb');

        if (layer.type === 'symbol' && layer.id !== 'city-weather-labels') {
          if (isMacro) {
            // Keep countries/continents/states fully visible at all times
            try {
              mlMap.setLayoutProperty(layer.id, 'visibility', 'visible');
              mlMap.setPaintProperty(layer.id, 'text-opacity', 1);
            } catch (e) { }
          } else if (isCity) {
            // Hide native text ONLY on the temperature layer so our custom label takes over.
            // On Rain/Clouds, the native city text stays visible.
            try {
              mlMap.setLayoutProperty(layer.id, 'visibility', 'visible');
              mlMap.setPaintProperty(layer.id, 'text-opacity', weatherLayer === 'temp' ? 0 : 1);
            } catch (e) { }
          } else {
            // Hide minor POIs, parks, and road names when any weather is active
            try {
              mlMap.setLayoutProperty(layer.id, 'visibility', isWeatherActive ? 'none' : 'visible');
            } catch (e) { }
          }
        }
      }

      if (attachTimeoutRef.current) {
        clearTimeout(attachTimeoutRef.current);
        attachTimeoutRef.current = null;
      }

      const attemptAttach = () => {
        // ── Infinite-loop guard ───────────────────────────────────────────────
        // mlMap.addLayer() / removeLayer() themselves fire a `styledata` event,
        // which would re-invoke renderWeather and loop forever. If the weather
        // layer is already present we have nothing to do — bail immediately.
        // The useEffect cleanup removes the old layer before the next effect run,
        // so switching weather types still gets a fresh attach.
        if (mlMap.getLayer(MT_LAYER_ID)) return;

        // ── 1. Tear down the previous weather layer (if any) ──────────────────
        if (activeWeatherLayerId.current) {
          try {
            if (mlMap.getLayer(activeWeatherLayerId.current)) {
              mlMap.removeLayer(activeWeatherLayerId.current);
            }
          } catch (e) {
            console.warn('[Weather] removeLayer failed:', e);
          }
          activeWeatherLayerId.current = null;
        }

        // ── 2. Bail conditions ─────────────────────────────────────────────────
        if (weatherLayer === 'none') {
          setWeatherStatus('idle');
          return;
        }
        // Low tier: skip cloud layer entirely to save GPU bandwidth.
        if (graphicsTier === 'low' && weatherLayer === 'clouds') {
          setWeatherStatus('idle');
          return;
        }

        setWeatherStatus('loading');

        // ── 3. Instantiate the MapTiler Weather SDK layer ──────────────────────
        try {
          let layerInstance: TemperatureLayer | PrecipitationLayer | RadarLayer;

          if (weatherLayer === 'temp') {
            layerInstance = new TemperatureLayer({
              id: MT_LAYER_ID,
              colorramp: windyStyleRamp,
              opacity: 0.95,
            });
          } else if (weatherLayer === 'precipitation') {
            layerInstance = new PrecipitationLayer({
              id: MT_LAYER_ID,
              opacity: 0.8,
            });
          } else {
            // 'clouds' (medium / high) → RadarLayer with cloud colour ramp
            layerInstance = new RadarLayer({
              id: MT_LAYER_ID,
              colorramp: ColorRamp.builtin.RADAR_CLOUD,
              opacity: 0.7,
            });
          }

          // ── Locate the first symbol layer to inject the weather layer below ──
          // Querying the live style at call-time means this works correctly
          // across style swaps (satellite → dark, etc.) without any polling.
          // Inserting *before* the first symbol layer ensures all text labels
          // (cities, provinces, countries) always render on top of the weather
          // gradient tiles.
          const styleLayers = mlMap.getStyle()?.layers ?? [];
          // STRICTLY target the first symbol layer to ensure weather sits above the ocean fill
          const firstSymbolLayer = styleLayers.find((l: any) => l.type === 'symbol');
          const beforeId = firstSymbolLayer ? firstSymbolLayer.id : undefined;

          mlMap.addLayer(layerInstance, beforeId);
          activeWeatherLayerId.current = MT_LAYER_ID;

          const hillshadeLayer = styleLayers.find((l: any) => l.type === 'hillshade');
          if (hillshadeLayer && beforeId) {
            try {
              // Force the mountain shadows to render ON TOP of the weather gradient
              mlMap.moveLayer(hillshadeLayer.id, beforeId);
            } catch (e) {
              console.warn('[Weather] Could not promote hillshade layer', e);
            }
          }

          // ── 4. Listen for tile errors/loading ─────────────────────────────
          // sampleCityTemperatures: queries every visible place label currently
          // rendered in the viewport via queryRenderedFeatures, then calls
          // pickAt() at each coordinate to get the live temperature value.
          // Runs on initial tile load, moveend, and zoomend so labels stay
          // perfectly in sync as the user pans or zooms into provinces.
          const sampleCityTemperatures = () => {
            if (weatherLayer !== 'temp') return;

            // Debounce: cancel any in-flight sampling and wait 300ms after the
            // user completely stops moving before hitting the GPU with pickAt.
            if (sampleTimeoutRef.current) {
              clearTimeout(sampleTimeoutRef.current);
            }

            sampleTimeoutRef.current = setTimeout(() => {
              sampleTimeoutRef.current = null;

              const currentZoom = mlMap.getZoom();

              const styleLayers = mlMap.getStyle()?.layers ?? [];
              const placeLayerIds = styleLayers
                .filter((l: any) => {
                  const id = l.id.toLowerCase();
                  return l.type === 'symbol' &&
                    (id.includes('city') || id.includes('town') || id.includes('village') || id.includes('suburb'));
                })
                .map((l: any) => l.id);

              // DEBUG: confirm which symbol layers we're even querying at this
              // zoom. If this list changes between zoom levels (e.g. 'place-city'
              // disappears and 'place-town' appears), the two layers may expose
              // different property schemas — that alone can explain "temp shows,
              // name doesn't" if only one of them carries a 'name' field.
              console.debug('[Weather Labels][debug] zoom=', currentZoom, 'placeLayerIds=', placeLayerIds);

              // STRICT GUARD: Abort if no major places are found to prevent querying everything
              if (placeLayerIds.length === 0) {
                console.debug('[Weather Labels][debug] no place layers matched at this zoom — aborting sample');
                return;
              }

              const visibleLabels = mlMap.queryRenderedFeatures(undefined, {
                layers: placeLayerIds,
              });

              console.debug('[Weather Labels][debug] queryRenderedFeatures returned', visibleLabels.length, 'raw features');

              // Performance limit
              const labelsToProcess = visibleLabels.slice(0, 40);

              // De-duplicate by coordinate string to avoid sampling the same
              // point multiple times when a label spans several render tiles.
              const seen = new Set<string>();

              let skippedDuplicate = 0;
              let skippedNoName = 0;
              let skippedBadTemp = 0;

              const features: CityLabelCollection['features'] = labelsToProcess
                .map((label) => {
                  if (label.geometry.type !== 'Point') return null;

                  const [lng, lat] = label.geometry.coordinates as [number, number];
                  const key = `${lng.toFixed(4)},${lat.toFixed(4)}`;
                  if (seen.has(key)) {
                    skippedDuplicate++;
                    return null;
                  }
                  seen.add(key);

                  // Look for English or Latin names first to avoid non-Latin script rendering failures (e.g., Khmer in Cambodia)
                  const cityName =
                    (label.properties?.['name:en'] as string) ||
                    (label.properties?.['name:latin'] as string) ||
                    (label.properties?.['name'] as string) ||
                    (label.properties?.['NAME'] as string) ||
                    '';

                  // Bail early if there's no valid city name, preventing "orphan" numbers
                  if (!cityName || cityName.trim() === '') {
                    skippedNoName++;
                    return null;
                  }

                  try {
                    // pickAt() returns { value: number } for the raw data value
                    // at that pixel (e.g. temperature in °C for TemperatureLayer).
                    const result: TemperaturePickAt = (layerInstance as TemperatureLayer).pickAt(lng, lat);
                    const temp = result ? Math.round(result.value) : null;

                    if (temp === null || isNaN(temp)) {
                      skippedBadTemp++;
                      return null;
                    }

                    return {
                      type: 'Feature' as const,
                      geometry: label.geometry as { type: 'Point'; coordinates: [number, number] },
                      properties: { name: cityName, temperature: temp },
                    };
                  } catch (pickErr) {
                    console.warn(`[Weather Labels] pickAt failed for "${cityName}":`, pickErr);
                    return null;
                  }
                })
                .filter((f): f is NonNullable<typeof f> => f !== null);

              console.debug(
                '[Weather Labels][debug] summary — raw=', visibleLabels.length,
                'skippedDuplicate=', skippedDuplicate,
                'skippedNoName=', skippedNoName,
                'skippedBadTemp=', skippedBadTemp,
                'kept=', features.length,
              );
              console.log('[Weather Labels]', features.length, 'visible labels sampled');
              setCityWeatherLabels({ type: 'FeatureCollection', features });
            }, 300);
          };

          const onSourceData = (e: any) => {
            if (e.sourceId === MT_LAYER_ID && e.isSourceLoaded) {
              console.log('[Weather] Tiles fully loaded from MapTiler SDK.');
              mlMap.off('sourcedata', onSourceData);
              // Initial sample — tiles are now in GPU memory for the current viewport
              sampleCityTemperatures();
            }
          };
          const onError = (e: any) => {
            if (e.sourceId === MT_LAYER_ID || (e.source && e.source.id === MT_LAYER_ID)) {
              console.error('[Weather] Source/Tile network error:', e.error || e);
            }
          };

          // Re-sample after pan AND zoom so labels that appear when the user
          // zooms into a province are immediately given their temperature.
          mlMap.on('moveend', sampleCityTemperatures);
          mlMap.on('zoomend', sampleCityTemperatures);
          onMoveEndRef.current = sampleCityTemperatures;

          mlMap.on('sourcedata', onSourceData);
          mlMap.on('error', onError);

          // ── 5. Animate only on High tier ──────────────────────────────────
          if (graphicsTier === 'high') {
            layerInstance.animateByFactor(3600);
          }

          setWeatherStatus('ok');
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          console.error('[Weather] addLayer failed to attach:', msg);
          setWeatherStatus('error');
          activeWeatherLayerId.current = null;
        }
      };

      attemptAttach();
    };

    // ── Attach as a styledata listener so every style swap auto-reinjects ──
    mlMap.on('styledata', renderWeather);

    // ── Trigger immediately for the current / already-loaded style ─────────
    renderWeather();

    // ── Cleanup: detach listener + remove layer when deps change or unmount ─
    return () => {
      mlMap.off('styledata', renderWeather);
      if (onMoveEndRef.current) {
        mlMap.off('moveend', onMoveEndRef.current);
        mlMap.off('zoomend', onMoveEndRef.current);
        onMoveEndRef.current = null;
      }
      if (attachTimeoutRef.current) {
        clearTimeout(attachTimeoutRef.current);
        attachTimeoutRef.current = null;
      }
      if (activeWeatherLayerId.current) {
        try {
          if (mlMap.getLayer(activeWeatherLayerId.current)) {
            mlMap.removeLayer(activeWeatherLayerId.current);
          }
        } catch { /* map may already be destroyed */ }
        activeWeatherLayerId.current = null;
      }
      // Also clear labels on teardown so stale data never bleeds into the
      // next layer type (e.g. switching from temp → precipitation).
      setCityWeatherLabels(EMPTY_LABELS);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weatherLayer, graphicsTier]);

  // ── Render dynamic color ramp legend ────────────────────────────────────────
  useEffect(() => {
    if (!legendCanvasRef.current) return;
    legendCanvasRef.current.innerHTML = ''; // Clear previous canvas

    if (weatherLayer === 'temp') {
      const canvas = windyStyleRamp.getCanvasStrip();
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.borderRadius = '4px';
      legendCanvasRef.current.appendChild(canvas);
    } else if (weatherLayer === 'precipitation') {
      const canvas = ColorRamp.builtin.PRECIPITATION.getCanvasStrip();
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.borderRadius = '4px';
      legendCanvasRef.current.appendChild(canvas);
    }
  }, [weatherLayer, legendCanvasRef]);

  // Clear city labels when the weather layer is turned off.
  useEffect(() => {
    if (weatherLayer !== 'temp') {
      setCityWeatherLabels(EMPTY_LABELS);
    }
  }, [weatherLayer]);

  return { weatherStatus, cityWeatherLabels };
}
```

## `src/index.css`

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  * {
    box-sizing: border-box;
  }

  html, body, #root {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    font-family: 'Inter', system-ui, sans-serif;
  }
}

@layer utilities {
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
}

```

## `src/main.tsx`

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

```

## `src/types.ts`

```ts
export type ViewMode = 'GLOBE' | 'CROSS_SECTION';

```

