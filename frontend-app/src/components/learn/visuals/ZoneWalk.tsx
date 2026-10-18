import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import SvgTextures, { TreeSprite } from './SvgTextures';
import type { TextureId } from './textures';
import { motionCss } from './motion';

type Tree = [cell: number, x: number, y: number, size: number];

/**
 * The zones from the North Pole to the equator, with typical numbers (latitude in degrees north,
 * yearly average °C, yearly rain in mm) and how each scene is drawn.
 */
const ZONES: {
  id: string;
  lat: number;
  temp: number;
  rain: number;
  sky: [string, string];
  hills: string;
  ground: TextureId;
  tint: [string, number];
  weather?: 'snow' | 'rain' | 'heat';
  grass?: string;
  trees: Tree[];
}[] = [
  {
    id: 'tundra', lat: 70, temp: -12, rain: 300, sky: ['#9fb6cf', '#e8eef5'], hills: '#e9f0f7', ground: 'tundra', tint: ['#dbeafe', 0.15], weather: 'snow',
    // No real trees on the tundra: two dwarf birches far off; mosses and shrubs are drawn as tufts.
    trees: [[59, 92, 166, 15], [60, 262, 168, 17]],
  },
  {
    id: 'taiga', lat: 60, temp: -2, rain: 500, sky: ['#7fa7c9', '#e3edf5'], hills: '#5d7f74', ground: 'tundra', tint: ['#14532d', 0.25], weather: 'snow',
    // a far row of small pines first (drawn behind), then the near rows
    trees: [[67, 10, 158, 15], [68, 39, 159, 17], [68, 56, 160, 19], [67, 85, 158, 15], [68, 102, 159, 17], [68, 131, 160, 19], [67, 148, 158, 15], [68, 177, 159, 17], [68, 194, 160, 19], [67, 223, 158, 15], [68, 240, 159, 17], [68, 269, 160, 19], [67, 286, 158, 15], [68, 315, 159, 17], [68, 332, 160, 19], [68, 20, 168, 34], [67, 52, 164, 28], [68, 84, 170, 38], [68, 118, 163, 26], [67, 150, 168, 32], [68, 186, 165, 30], [68, 220, 170, 38], [67, 254, 163, 26], [68, 286, 168, 34], [68, 320, 165, 30], [68, 40, 204, 44], [68, 132, 208, 46], [67, 236, 206, 44], [68, 310, 210, 46]],
  },
  {
    id: 'broadleaf', lat: 50, temp: 10, rain: 800, sky: ['#6cb8f0', '#e6f5ff'], hills: '#7aa36a', ground: 'grass', tint: ['#000000', 0],
    trees: [[2, 24, 168, 30], [22, 62, 166, 34], [9, 102, 169, 30], [37, 140, 166, 32], [5, 182, 168, 30], [17, 222, 166, 34], [12, 262, 169, 30], [44, 302, 166, 32], [0, 56, 206, 42], [39, 160, 208, 44], [4, 268, 207, 42]],
  },
  {
    id: 'steppe', lat: 47, temp: 8, rain: 400, sky: ['#7cc4f5', '#f3f7e6'], hills: '#b6b874', ground: 'grass', tint: ['#eab308', 0.45], grass: '#b5b44a',
    trees: [[55, 262, 160, 14], [55, 286, 161, 11]],
  },
  {
    id: 'mediterranean', lat: 38, temp: 17, rain: 600, sky: ['#5fb4f3', '#f4f8ee'], hills: '#9aa47a', ground: 'soil', tint: ['#fbbf24', 0.35], grass: '#8f9a4c',
    trees: [[23, 40, 178, 26], [20, 96, 172, 22], [29, 168, 180, 28], [23, 240, 174, 22], [20, 300, 178, 26], [29, 128, 208, 36], [20, 270, 210, 36]],
  },
  {
    id: 'desert', lat: 25, temp: 26, rain: 50, sky: ['#5aa9e6', '#fdf3d7'], hills: '#e7b56d', ground: 'sand', tint: ['#f59e0b', 0.1], weather: 'heat',
    trees: [[58, 238, 186, 20], [57, 262, 190, 24]],
  },
  {
    id: 'savanna', lat: 10, temp: 26, rain: 900, sky: ['#5fb0ee', '#fbf1d2'], hills: '#b59a55', ground: 'grass', tint: ['#d97706', 0.35], grass: '#c9a640',
    trees: [[32, 60, 170, 30], [57, 168, 168, 26], [32, 268, 171, 34], [58, 120, 206, 40], [32, 300, 208, 44]],
  },
  {
    id: 'rainforest', lat: 0, temp: 27, rain: 2500, sky: ['#7d9fb0', '#d9e8e2'], hills: '#2f6b45', ground: 'grass', tint: ['#052e16', 0.35], weather: 'rain',
    // layers: a packed far canopy, two tall emergents, then the near trees and the understory
    trees: [[21, 0, 154, 28], [38, 31, 155, 32], [46, 46, 156, 36], [47, 77, 154, 28], [33, 92, 155, 32], [48, 123, 156, 36], [17, 138, 154, 28], [21, 169, 155, 32], [38, 184, 156, 36], [46, 215, 154, 28], [47, 230, 155, 32], [33, 261, 156, 36], [48, 276, 154, 28], [17, 307, 155, 32], [21, 322, 156, 36], [38, 353, 154, 28], [46, 104, 160, 74], [38, 252, 158, 78], [46, 20, 170, 52], [38, 70, 166, 58], [21, 122, 170, 54], [33, 172, 166, 60], [46, 224, 170, 54], [38, 276, 166, 58], [21, 326, 170, 52], [47, 42, 210, 46], [48, 104, 212, 42], [17, 160, 210, 46], [47, 218, 212, 42], [48, 280, 210, 46], [33, 334, 212, 40]],
  },
];

const LAST = ZONES.length - 1;
const STEP_MS = 2400;
const HORIZON = 156;
/** Temperature and rain scales for the bars. */
const T_MIN = -20;
const T_MAX = 30;
const RAIN_MAX = 2500;

const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .zw-snow { animation: zw-snow 4.5s linear infinite; }
  .zw-rain { animation: zw-rain 0.9s linear infinite; }
  .zw-heat { animation: zw-heat 2.4s ease-in-out infinite alternate; }
  .zw-grass { animation: zw-grass 2.6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center bottom; }
  .zw-mist { animation: zw-mist 9s ease-in-out infinite alternate; }
  .zw-sun { transition: transform 1.2s cubic-bezier(0.3, 1.2, 0.4, 1); }
}
@keyframes zw-snow { from { transform: translate(7px, -60px); opacity: 0; } 15% { opacity: 1; } to { transform: translate(-7px, 60px); opacity: 0.2; } }
@keyframes zw-rain { from { transform: translate(3px, -50px); } to { transform: translate(-3px, 50px); } }
@keyframes zw-heat { from { transform: translateY(0); opacity: 0.15; } to { transform: translateY(-6px); opacity: 0.55; } }
@keyframes zw-grass { from { transform: skewX(-6deg); } to { transform: skewX(6deg); } }
@keyframes zw-mist { from { transform: translateX(-16px); } to { transform: translateX(16px); } }
`;

/** Snowflakes / raindrops: x and delay, spread over the scene. */
const DROPS = Array.from({ length: 22 }, (_, i) => ({ x: (i * 47 + 13) % 350, y: 14 + ((i * 61) % 190), delay: ((i * 37) % 45) / 10 }));
const BLADES = Array.from({ length: 30 }, (_, i) => ({ x: (i * 23 + 7) % 340, y: 168 + ((i * 13) % 50), h: 7 + ((i * 5) % 7) }));
/** Low moss, lichen and dwarf-shrub tufts on the tundra, smaller toward the horizon (drawn far to near). */
const TUFTS = Array.from({ length: 34 }, (_, i) => ({ x: ((i * 101.7 + 13) % 330) + 5, y: 162 + ((i * 37.3) % 58) }))
  .sort((a, b) => a.y - b.y)
  .map((t, i) => ({ ...t, r: 2 + ((t.y - 162) / 58) * 3.5, colour: ['#5f7a32', '#6f8f3e', '#7b6a3a', '#4f6b2c', '#8b5a3c'][i % 5] }));

/** Walk from the North Pole to the equator, one natural zone at a time. */
export default function ZoneWalk() {
  const { t, i18n } = useTranslation('learn');
  // 2,500 in English, 2.500 in Vietnamese; a real minus sign for cold.
  const fmt = (n: number) => n.toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US').replace('-', '−');
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const running = playing && index < LAST;
  const zone = ZONES[index];
  const base = `visuals.zones.zones.${zone.id}`;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setIndex((i) => Math.min(LAST, i + 1)), STEP_MS);
    return () => window.clearInterval(id);
  }, [running]);

  const walk = () => {
    if (running) return setPlaying(false);
    if (index === LAST) setIndex(0);
    setPlaying(true);
  };
  const pick = (i: number) => {
    setPlaying(false);
    setIndex(i);
  };

  // The noon sun climbs from low over the pole to high over the equator.
  const sunY = HORIZON - ((90 - zone.lat) / 90) * (HORIZON - 24);
  const latY = 34 - 24 * Math.sin((zone.lat * Math.PI) / 180);
  const latHalf = 24 * Math.cos((zone.lat * Math.PI) / 180);
  const tempPct = (zone.temp - T_MIN) / (T_MAX - T_MIN);
  const rainPct = Math.min(1, zone.rain / RAIN_MAX);

  return (
    <section aria-labelledby="zw-title" className="flex flex-col gap-2">
      <style>{motionCss(STYLE)}</style>
      <h3 id="zw-title" className="font-display text-base font-extrabold">{t('visuals.zones.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.zones.lead')}</p>

      <svg viewBox="0 0 340 230" className="w-full rounded-xl" role="img" aria-label={`${t('visuals.zones.title')}: ${t(`${base}.name`)}`}>
        <defs>
          <linearGradient id="zw-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={zone.sky[0]} style={{ transition: 'stop-color 1s' }} />
            <stop offset="1" stopColor={zone.sky[1]} style={{ transition: 'stop-color 1s' }} />
          </linearGradient>
          <linearGradient id="zw-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.15" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.3" />
          </linearGradient>
          <filter id="zw-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <SvgTextures />
        </defs>

        <rect width="340" height="230" fill="url(#zw-sky)" />
        {/* the noon sun: low near the pole, high over the equator */}
        <g className="zw-sun" style={{ transform: `translateY(${sunY}px)` }}>
          <circle cx="250" cy="0" r="22" fill="#fde68a" opacity="0.55" filter="url(#zw-glow)" />
          <circle cx="250" cy="0" r="12" fill="#fde047" />
        </g>
        {zone.id === 'rainforest' && (
          <g fill="#ffffff" opacity="0.85" filter="url(#tx-fluffy)">
            <ellipse cx="80" cy="34" rx="70" ry="16" />
            <ellipse cx="250" cy="28" rx="90" ry="18" />
          </g>
        )}

        {/* far hills, and the Mediterranean Sea behind the olive groves */}
        <path d="M0 150 Q40 118 90 138 T190 128 T280 136 T340 122 L340 160 L0 160 Z" fill={zone.hills} opacity="0.85" style={{ transition: 'fill 1s' }} />
        {zone.id === 'tundra' && <path d="M150 140 L178 112 L196 128 L214 106 L246 140 Z" fill="url(#tex-snow)" opacity="0.9" />}
        {zone.id === 'mediterranean' && <rect x="0" y="146" width="340" height="12" fill="url(#tex-sea)" />}

        {/* the ground of this zone */}
        <rect x="0" y={HORIZON} width="340" height={230 - HORIZON} fill={`url(#tex-${zone.ground})`} />
        <rect x="0" y={HORIZON} width="340" height={230 - HORIZON} fill={zone.tint[0]} opacity={zone.tint[1]} />
        {zone.id === 'desert' && (
          <g>
            <path d="M0 176 Q60 150 120 174 T240 168 T340 172 L340 230 L0 230 Z" fill="url(#tex-sand)" />
            <path d="M0 176 Q60 150 120 174 T240 168 T340 172 L340 230 L0 230 Z" fill="url(#zw-shade)" opacity="0.6" />
            {/* an oasis, where water comes up from underground */}
            <ellipse cx="250" cy="196" rx="30" ry="7" fill="url(#tex-sea)" />
          </g>
        )}
        {zone.id === 'taiga' && <path d="M0 196 Q80 186 170 198 T340 192 L340 230 L0 230 Z" fill="url(#tex-snow)" opacity="0.8" />}
        <rect x="0" y={HORIZON} width="340" height={230 - HORIZON} fill="url(#zw-shade)" opacity="0.5" />

        {zone.id === 'tundra' && (
          <g>
            {TUFTS.map((tuft, i) => (
              <g key={i}>
                {/* a low bushy clump: three blobs over a dark base */}
                <ellipse cx={tuft.x} cy={tuft.y} rx={tuft.r * 1.5} ry={tuft.r * 0.45} fill="#3f3f2e" opacity="0.35" />
                <circle cx={tuft.x - tuft.r * 0.7} cy={tuft.y - tuft.r * 0.35} r={tuft.r * 0.6} fill={tuft.colour} />
                <circle cx={tuft.x + tuft.r * 0.7} cy={tuft.y - tuft.r * 0.3} r={tuft.r * 0.55} fill={tuft.colour} />
                <circle cx={tuft.x} cy={tuft.y - tuft.r * 0.7} r={tuft.r * 0.7} fill={tuft.colour} />
                <circle cx={tuft.x - tuft.r * 0.2} cy={tuft.y - tuft.r * 0.95} r={tuft.r * 0.3} fill="#ffffff" opacity="0.3" />
              </g>
            ))}
          </g>
        )}

        {/* grass blades on the steppe and the savanna */}
        {zone.grass && (
          <g stroke={zone.grass} strokeWidth="1.6" strokeLinecap="round" fill="none">
            {BLADES.map((b, i) => (
              <path key={i} d={`M${b.x} ${b.y} l-2 ${-b.h} M${b.x + 2} ${b.y} l1 ${-b.h - 2} M${b.x + 4} ${b.y} l3 ${-b.h + 1}`} className="zw-grass" style={{ animationDelay: `${-(i % 7) * 0.35}s` }} />
            ))}
          </g>
        )}

        {/* the plants: they sprout in as you arrive in each zone */}
        <g key={zone.id}>
          {zone.trees.map(([cell, x, y, size], i) => (
            <TreeSprite key={i} cell={cell} x={x} y={y} size={size} grow delay={0.05 * i} />
          ))}
        </g>

        {zone.id === 'rainforest' && <rect x="-20" y="150" width="380" height="26" fill="#ffffff" opacity="0.35" filter="url(#tx-fluffy)" className="zw-mist" />}

        {/* weather: snow in the cold zones, rain in the rainforest, shimmering heat in the desert */}
        {zone.weather === 'snow' && (
          <g fill="#ffffff">
            {DROPS.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={1.4 + (i % 3) * 0.5} className="zw-snow" style={{ animationDelay: `${-d.delay}s` }} />
            ))}
          </g>
        )}
        {zone.weather === 'rain' && (
          <g stroke="#dbeafe" strokeWidth="1.2" strokeLinecap="round" opacity="0.8">
            {DROPS.map((d, i) => (
              <line key={i} x1={d.x} y1={d.y} x2={d.x - 2} y2={d.y + 9} className="zw-rain" style={{ animationDelay: `${-d.delay / 5}s` }} />
            ))}
          </g>
        )}
        {zone.weather === 'heat' && (
          <g fill="none" stroke="#fff7ed" strokeWidth="1.5" strokeLinecap="round">
            {[60, 140, 200, 300].map((x, i) => (
              <path key={x} d={`M${x} 172 q4 -6 0 -12 q-4 -6 0 -12`} className="zw-heat" style={{ animationDelay: `${i * 0.6}s` }} />
            ))}
          </g>
        )}

        {/* a little globe with this zone's latitude */}
        <g transform="translate(8 8)">
          <circle cx="34" cy="34" r="27" fill="#0f172a" opacity="0.35" />
          <circle cx="34" cy="34" r="24" fill="url(#tex-sea)" />
          <g stroke="#ffffff" strokeOpacity="0.45" strokeWidth="0.8" fill="none">
            <ellipse cx="34" cy="34" rx="24" ry="24" />
            <line x1="10" y1="34" x2="58" y2="34" strokeDasharray="2 2" />
            <ellipse cx="34" cy="34" rx="10" ry="24" />
          </g>
          <line x1={34 - latHalf} y1={latY} x2={34 + latHalf} y2={latY} stroke="#facc15" strokeWidth="3" strokeLinecap="round" style={{ transition: 'all 1s' }} />
          <circle cx="34" cy={latY} r="3.2" fill="#ef4444" stroke="#ffffff" strokeWidth="1" style={{ transition: 'cy 1s' }} />
          <text x="34" y="72" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" paintOrder="stroke">
            {zone.lat}°{zone.lat ? t('visuals.zones.north') : ''}
          </text>
        </g>
      </svg>

      <div className="flex items-center gap-2">
        <span className="shrink-0 text-xs font-black text-[#4a4f68]">{t('visuals.zones.pole')}</span>
        <ol className="grid flex-1 grid-cols-8 gap-0.5 rounded-lg bg-[#2b2f45]/10 p-0.5" aria-label={t('visuals.zones.title')}>
          {ZONES.map((z, i) => (
            <li key={z.id}>
              <button
                type="button"
                aria-pressed={i === index}
                aria-label={t(`visuals.zones.zones.${z.id}.name`)}
                title={t(`visuals.zones.zones.${z.id}.name`)}
                onClick={() => pick(i)}
                className={`h-8 w-full rounded-md ring-2 focus-visible:outline-none focus-visible:ring-[#0b4f8a] ${i === index ? 'ring-[#2b2f45]' : 'ring-transparent'}`}
                style={{ background: `linear-gradient(${z.sky[0]}, ${z.sky[0]} 45%, ${z.hills} 46%)` }}
              />
            </li>
          ))}
        </ol>
        <span className="shrink-0 text-xs font-black text-[#4a4f68]">{t('visuals.zones.equator')}</span>
      </div>

      <GameWell className="flex flex-col gap-2 px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display text-base font-extrabold" aria-live="polite">{t(`${base}.name`)}</p>
          <GameButton color={running ? 'grey' : 'green'} size="sm" onClick={walk}>
            {running ? t('visuals.zones.stop') : t('visuals.zones.walk')}
          </GameButton>
        </div>
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs font-bold">
          <div>
            <dt className="text-[#4a4f68]">{t('visuals.zones.temp')}</dt>
            <dd className="flex items-center gap-1.5">
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#2b2f45]/15">
                <span className="block h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-red-500 transition-all duration-700" style={{ width: `${tempPct * 100}%` }} />
              </span>
              <span className="whitespace-nowrap text-right font-black">{fmt(zone.temp)} °C</span>
            </dd>
          </div>
          <div>
            <dt className="text-[#4a4f68]">{t('visuals.zones.rain')}</dt>
            <dd className="flex items-center gap-1.5">
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#2b2f45]/15">
                <span className="block h-full rounded-full bg-sky-500 transition-all duration-700" style={{ width: `${Math.max(3, rainPct * 100)}%` }} />
              </span>
              <span className="whitespace-nowrap text-right font-black">{fmt(zone.rain)} mm</span>
            </dd>
          </div>
        </dl>
        <p className="text-sm leading-snug"><span className="font-black">{t('visuals.zones.plants')}: </span>{t(`${base}.plants`)}</p>
        <p className="text-sm leading-snug"><span className="font-black">{t('visuals.zones.animals')}: </span>{t(`${base}.animals`)}</p>
        <p className="text-sm leading-snug"><span className="font-black">{t('visuals.zones.where')}: </span>{t(`${base}.where`)}</p>
        <p className="text-[11px] text-[#4a4f68]">{t('visuals.zones.typical')}</p>
      </GameWell>
    </section>
  );
}
