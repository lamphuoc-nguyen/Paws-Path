import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { Marker, Popup, useMap } from 'react-map-gl/maplibre';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import GameIcon from '../../HUD/skin/GameIcon';
import { LESSON_PINS } from '../../../config/lessons';
import { localized } from '../../../services/landmarkApi';
import type { Wonder } from '../../../services/wondersApi';
import { SPARKLE_MIN_ZOOM } from '../../MapLayers/WondersLayer';
import { textureUrl } from '../visuals/textures';
import type { TextureId } from '../visuals/textures';

/** Pins only appear once the globe is zoomed in a little, so the whole-world view stays clean. */
export const LESSON_PIN_MIN_ZOOM = 2.6;

/** Each module's pins wear its material. */
const MODULE_TEXTURE: Record<string, TextureId> = {
  'earth-basics': 'rock',
  'restless-earth': 'lava',
  'rocks-minerals': 'crust',
  'weather-climate': 'sea',
  'world-nature': 'tundra',
  'vietnam-nature': 'grass',
  'deltas-sea': 'sand',
  'map-earth': 'ice',
  'shaping-land': 'sandstone',
  'water-life': 'soil',
};

type Pin = (typeof LESSON_PINS)[number];
type Placed = { pin: Pin; x: number; y: number; label: string };
type Box = { x: number; y: number; w: number; h: number };

/** Pins closer than this on screen (px) are drawn as one group badge. */
const CLUSTER_PX = 44;
/** From this zoom on, a group that still overlaps opens a list instead of zooming further. */
const LIST_ZOOM = 9;

const pinKey = (p: Pin) => `${p.lesson.id}:${p.stop.id}`;
const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const badge = (module: string): CSSProperties => ({ backgroundImage: `url(${textureUrl(MODULE_TEXTURE[module] ?? 'rock')})`, backgroundSize: '48px' });

/**
 * The screen space each wonder marker takes (see WondersLayer): a found wonder is a gold badge with
 * its name below, standing on the point; a hidden one is a 56 px sparkle centred on it.
 */
function wonderBoxes(wonders: Wonder[], project: (lng: number, lat: number) => { x: number; y: number }, zoom: number, lang: string): Box[] {
  return wonders.flatMap((w) => {
    const { x, y } = project(w.longitude, w.latitude);
    if (!w.foundAt) return zoom >= SPARKLE_MIN_ZOOM ? [{ x: x - 28, y: y - 28, w: 56, h: 56 }] : [];
    const name = zoom >= 3 ? localized(lang, w.nameVi, w.nameEn) : '';
    const width = Math.max(40, name ? Math.min(140, name.length * 6.2 + 12) : 40);
    return [{ x: x - width / 2, y: y - (name ? 60 : 40), w: width, h: name ? 60 : 40 }];
  });
}

/** How far to slide a badge at (x, y) sideways so it clears every wonder (0 when it already does). */
function clearOf(x: number, y: number, blocked: Box[]) {
  const at = (dx: number) => ({ x: x + dx - 17, y: y - 42, w: 34, h: 42 });
  const hit = blocked.filter((b) => overlaps(b, at(0)));
  if (!hit.length) return 0;
  const right = Math.max(...hit.map((b) => b.x + b.w + 4 - (x - 17)));
  const left = Math.min(...hit.map((b) => b.x - 4 - (x + 17)));
  const tries = [right, left].sort((a, b) => Math.abs(a) - Math.abs(b));
  return tries.find((dx) => !blocked.some((b) => overlaps(b, at(dx)))) ?? tries[0];
}

/**
 * Group pins that would overlap on screen, then give labels only to single pins whose label fits
 * without covering another pin, a label or a wonder (the others show their name when tapped). Pins
 * that land on a wonder slide sideways just clear of it.
 */
function layout(pins: Placed[], wonders: Box[]) {
  const groups: { members: Placed[]; x: number; y: number }[] = [];
  for (const p of pins) {
    const near = groups.find((g) => Math.hypot(g.x - p.x, g.y - p.y) < CLUSTER_PX);
    if (near) {
      near.members.push(p);
      near.x = near.members.reduce((s, m) => s + m.x, 0) / near.members.length;
      near.y = near.members.reduce((s, m) => s + m.y, 0) / near.members.length;
    } else groups.push({ members: [p], x: p.x, y: p.y });
  }
  // slide any badge that sits on a wonder; then every badge and wonder blocks labels
  const shifted = groups.map((g) => {
    const dx = clearOf(g.x, g.y, wonders);
    // the leader runs from the slid tip back toward the place, but stops at the first wonder in
    // the way: that wonder's badge already marks the spot, and its name stays uncrossed
    const tip = g.x + dx;
    const edges = wonders
      .filter((b) => g.y >= b.y && g.y <= b.y + b.h + 3)
      .map((b) => (dx > 0 ? b.x + b.w : b.x))
      .filter((e) => (dx > 0 ? e > g.x && e < tip : e < g.x && e > tip));
    const stop = edges.length ? (dx > 0 ? Math.max(...edges) : Math.min(...edges)) : g.x;
    return { ...g, dx, lead: Math.abs(tip - stop) };
  });
  const taken: Box[] = [...wonders, ...shifted.map((g) => ({ x: g.x + g.dx - 17, y: g.y - 42, w: 34, h: 42 }))];
  const labelled = new Set<string>();
  for (const g of shifted) {
    if (g.members.length !== 1) continue;
    const m = g.members[0];
    const w = Math.min(140, m.label.length * 6.2 + 12);
    const box = { x: m.x + g.dx - w / 2, y: m.y + 2, w, h: 18 };
    if (taken.some((b) => overlaps(b, box))) continue;
    taken.push(box);
    labelled.add(pinKey(m.pin));
  }
  return { groups: shifted, labelled };
}

/**
 * A dashed leader from a slid badge's tip back toward its true place, `dx` px away. It is `lead` px
 * long; when that reaches the place (nothing in between) a dot marks the exact spot.
 */
function Leader({ dx, lead }: { dx: number; lead: number }) {
  if (!dx || lead < 3) return null;
  return (
    <span aria-hidden="true" className="pointer-events-none absolute bottom-0" style={{ left: dx > 0 ? `calc(50% - ${lead}px)` : '50%', width: lead }}>
      <span className="block border-t-2 border-dashed border-white/90" />
      {lead >= Math.abs(dx) - 1 && <span className="absolute -top-[3px] block h-2 w-2 rounded-full border border-[#2b2f45] bg-white" style={dx > 0 ? { left: -4 } : { right: -4 }} />}
    </span>
  );
}

const centre = (members: Placed[]) => ({
  lng: members.reduce((s, m) => s + m.pin.stop.lng, 0) / members.length,
  lat: members.reduce((s, m) => s + m.pin.stop.lat, 0) / members.length,
});

type Props = {
  zoom: number;
  onOpenLesson: (lessonId: string) => void;
  onStartTour: (lessonId: string, index: number) => void;
  /** The wonders on the globe, so pins and labels stay clear of their markers. */
  wonders?: Wonder[];
};

/**
 * Lesson pins: every stop of every lesson's globe tour, as a small book badge on the globe. Tap one
 * to read what the place shows, then open its lesson or take the tour from there. Only pins in
 * view are rendered (like the wonders), so keyboard users aren't sent through the whole world.
 * Pins that would overlap on screen are grouped into one numbered badge (tap to zoom in, or to
 * list them when they share a spot), and a label shows only where it fits.
 */
export default function LessonPinsLayer({ zoom, onOpenLesson, onStartTour, wonders = [] }: Props) {
  const { t, i18n } = useTranslation('learn');
  const { current: mapRef } = useMap();
  const [, setViewVersion] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  // the group whose list is open, named by its first pin's key
  const [listFor, setListFor] = useState<string | null>(null);

  useEffect(() => {
    const map = mapRef?.getMap();
    if (!map) return;
    const onMoveEnd = () => setViewVersion((v) => v + 1);
    map.on('moveend', onMoveEnd);
    return () => {
      map.off('moveend', onMoveEnd);
    };
  }, [mapRef]);

  if (zoom < LESSON_PIN_MIN_ZOOM) return null;
  const map = mapRef?.getMap();
  const bounds = map?.getBounds();
  const visible = LESSON_PINS.filter(({ stop }) => bounds?.contains([stop.lng, stop.lat]));
  const open = LESSON_PINS.find((p) => pinKey(p) === selected);
  const placed = visible.map((pin) => {
    const pt = map?.project([pin.stop.lng, pin.stop.lat]);
    return { pin, x: pt?.x ?? 0, y: pt?.y ?? 0, label: t(`lessons.${pin.lesson.id}.tour.${pin.stop.id}.title`) };
  });
  const project = (lng: number, lat: number) => map?.project([lng, lat]) ?? { x: -9999, y: -9999 };
  const { groups, labelled } = layout(placed, wonderBoxes(wonders, project, zoom, i18n.language));
  const list = groups.find((g) => g.members.length > 1 && g.members.some((m) => pinKey(m.pin) === listFor));

  /** Zoom in until the group's pins spread apart, or list them if they still sit on top of each other. */
  const openGroup = (members: Placed[]) => {
    if (!map) return;
    const lngs = members.map((m) => m.pin.stop.lng);
    const lats = members.map((m) => m.pin.stop.lat);
    const tiny = Math.max(...lngs) - Math.min(...lngs) < 0.02 && Math.max(...lats) - Math.min(...lats) < 0.02;
    setSelected(null);
    if (tiny || map.getZoom() >= LIST_ZOOM) {
      setListFor(pinKey(members[0].pin));
      // bring the group just below the middle, so the list above it clears the corner panels
      const at = centre(members);
      map.easeTo({ center: [at.lng, at.lat], offset: [0, 110], duration: 500 });
      return;
    }
    setListFor(null);
    map.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding: 90, maxZoom: Math.min(LIST_ZOOM + 1, map.getZoom() + 4), duration: 900 },
    );
  };

  return (
    <>
      {groups.map((g) => {
        if (g.members.length > 1) {
          const first = g.members[0].pin;
          const at = centre(g.members);
          const modules = [...new Set(g.members.map((m) => m.pin.lesson.module))];
          return (
            <Marker key={`group:${pinKey(first)}`} longitude={at.lng} latitude={at.lat} anchor="bottom" offset={[g.dx, 0]}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openGroup(g.members);
                }}
                aria-label={t('globe.groupLabel', { count: g.members.length })}
                className="group relative flex flex-col items-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80"
              >
                {/* a little stack: badges of up to two other modules peek out behind */}
                {modules.slice(1, 3).map((m, i) => (
                  <span key={m} aria-hidden="true" className="absolute top-0 h-8 w-8 rounded-full border-[3px] border-white shadow" style={{ ...badge(m), transform: `translateX(${(i + 1) * 7}px) scale(0.9)` }} />
                ))}
                <span className="relative flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-white shadow-[0_2px_8px_rgba(0,0,0,0.55)] transition-transform group-hover:scale-110" style={badge(first.lesson.module)}>
                  <GameIcon name="book" size={18} />
                </span>
                <span aria-hidden="true" className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-[#dc2626] px-1 text-[10px] font-black text-white">
                  {g.members.length}
                </span>
                <span aria-hidden="true" className="-mt-0.5 h-2 w-2 rotate-45 bg-white" />
                <Leader dx={g.dx} lead={g.lead} />
              </button>
            </Marker>
          );
        }
        const { pin, label } = g.members[0];
        const key = pinKey(pin);
        return (
          <Marker key={key} longitude={pin.stop.lng} latitude={pin.stop.lat} anchor="bottom" offset={[g.dx, 0]}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setListFor(null);
                setSelected(key);
              }}
              aria-label={t('globe.pinLabel', { place: label, lesson: t(`lessons.${pin.lesson.id}.title`) })}
              className="group relative flex flex-col items-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-white shadow-[0_2px_8px_rgba(0,0,0,0.55)] transition-transform group-hover:scale-110" style={badge(pin.lesson.module)}>
                <GameIcon name="book" size={18} />
              </span>
              <span aria-hidden="true" className="-mt-0.5 h-2 w-2 rotate-45 bg-white" />
              <Leader dx={g.dx} lead={g.lead} />
              {/* below the point (outside the anchor box, so the tip stays on the place), and only where it fits */}
              {zoom >= 4 && labelled.has(key) && (
                <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-full mt-0.5 max-w-[140px] -translate-x-1/2 truncate whitespace-nowrap rounded bg-[#2b2f45]/90 px-1.5 py-0.5 text-[11px] font-extrabold text-white">
                  {label}
                </span>
              )}
            </button>
          </Marker>
        );
      })}

      {list && (
        <Popup
          longitude={centre(list.members).lng}
          latitude={centre(list.members).lat}
          // above the badge: the map's bottom corners hold the map-style panel and the guide
          anchor="bottom"
          offset={46}
          closeButton={false}
          closeOnClick={false}
          onClose={() => setListFor(null)}
          maxWidth="280px"
          className="[&_.maplibregl-popup-content]:!rounded-xl [&_.maplibregl-popup-content]:!p-0"
        >
          <div className="flex flex-col gap-1.5 p-3 font-sans text-[#2b2f45]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-black uppercase tracking-wide text-[#4a4f68]">{t('globe.groupTitle', { count: list.members.length })}</p>
              <button
                type="button"
                onClick={() => setListFor(null)}
                aria-label={t('globe.close')}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-lg font-black text-[#4a4f68] hover:bg-[#2b2f45]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a]"
              >
                ×
              </button>
            </div>
            <ul className="flex max-h-56 flex-col gap-1 overflow-y-auto">
              {list.members.map((m) => (
                <li key={pinKey(m.pin)}>
                  <button
                    type="button"
                    onClick={() => {
                      setListFor(null);
                      setSelected(pinKey(m.pin));
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-[#2b2f45]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a]"
                  >
                    <span aria-hidden="true" className="h-6 w-6 shrink-0 rounded-full border-2 border-white shadow" style={badge(m.pin.lesson.module)} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-extrabold">{m.label}</span>
                      <span className="block truncate text-[11px] font-bold text-[#4a4f68]">{t(`lessons.${m.pin.lesson.id}.title`)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Popup>
      )}

      {open && (
        <Popup
          longitude={open.stop.lng}
          latitude={open.stop.lat}
          anchor="top"
          offset={8}
          closeButton={false}
          closeOnClick={false}
          onClose={() => setSelected(null)}
          maxWidth="280px"
          className="[&_.maplibregl-popup-content]:!rounded-xl [&_.maplibregl-popup-content]:!p-0"
        >
          <div className="flex flex-col gap-2 p-3 font-sans text-[#2b2f45]">
            <div className="flex items-start gap-2">
              <span aria-hidden="true" className="text-2xl leading-none">{open.lesson.icon}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-black uppercase tracking-wide text-[#4a4f68]">{t(`lessons.${open.lesson.id}.title`)}</p>
                <p className="font-display text-base font-extrabold leading-tight">{t(`lessons.${open.lesson.id}.tour.${open.stop.id}.title`)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={t('globe.close')}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-lg font-black text-[#4a4f68] hover:bg-[#2b2f45]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a]"
              >
                ×
              </button>
            </div>
            <p className="text-sm leading-snug">{t(`lessons.${open.lesson.id}.tour.${open.stop.id}.body`)}</p>
            <div className="grid grid-cols-2 gap-1.5">
              <GameButton size="sm" color="blue" sound={false} onClick={() => onOpenLesson(open.lesson.id)}>
                {t('globe.openLesson')}
              </GameButton>
              <GameButton size="sm" color="green" sound={false} onClick={() => onStartTour(open.lesson.id, open.index)}>
                {t('globe.takeTour')}
              </GameButton>
            </div>
          </div>
        </Popup>
      )}
    </>
  );
}
