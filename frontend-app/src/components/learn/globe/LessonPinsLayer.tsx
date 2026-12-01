import { useEffect, useMemo, useState, type CSSProperties, type MutableRefObject } from 'react';
import { BookOpen, Compass } from 'lucide-react';
import { Layer, Popup, Source, useMap } from 'react-map-gl/maplibre';
import type { GeoJSONSource, MapGeoJSONFeature, MapStyleImageMissingEvent } from 'maplibre-gl';
import { useTranslation } from 'react-i18next';

import GameIcon from '../../HUD/skin/GameIcon';
import { LESSON_PINS } from '../../../config/lessons';
import type { Wonder } from '../../../services/wondersApi';
import { playSfx } from '../../../utils/uiSound';
import { textureUrl } from '../visuals/textures';
import type { TextureId } from '../visuals/textures';
import {
  ClusterCompassIcon,
  DEFAULT_PALETTE,
  FieldCardPaper,
  MODULE_PALETTE,
  ModuleEmblem,
} from './LessonPinArt';
import {
  CLUSTER_SPRITE_PREFIX,
  PIN_SPRITE_PREFIX,
  registerLessonPinSprites,
} from './lessonPinSprites';
import './lessonPins.css';

/** Pins only appear once the globe is zoomed in a little, so the whole-world view stays clean. */
export const LESSON_PIN_MIN_ZOOM = 2.6;

export const LESSON_PIN_SOURCE_ID = 'lesson-pins';
export const LESSON_PIN_LAYER_ID = 'lesson-pins-unclustered';
export const LESSON_CLUSTER_LAYER_ID = 'lesson-pins-clusters';

/** Each module's pins wear its geological material texture inside the brass bezel. */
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
type ClusterList = { lng: number; lat: number; pins: Pin[] };

/** From this zoom on, tapping a cluster opens the stop list instead of zooming further. */
const LIST_ZOOM = 9;
/** Supercluster merge radius in px — generously clears the ~46px cluster medallion + wax seal. */
const CLUSTER_RADIUS_PX = 72;

const pinKey = (p: Pin) => `${p.lesson.id}:${p.stop.id}`;
const PIN_BY_KEY = new Map<string, Pin>(LESSON_PINS.map((p) => [pinKey(p), p]));

const badgeTexture = (module: string): CSSProperties => ({
  backgroundImage: `url(${textureUrl(MODULE_TEXTURE[module] ?? 'rock')})`,
  backgroundSize: '48px',
});
const paletteOf = (module: string) => MODULE_PALETTE[module] ?? DEFAULT_PALETTE;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const centre = (pins: Pin[]) => ({
  lng: pins.reduce((s, p) => s + p.stop.lng, 0) / pins.length,
  lat: pins.reduce((s, p) => s + p.stop.lat, 0) / pins.length,
});

export type LessonPinClickHandler = (feature: MapGeoJSONFeature) => void;

type Props = {
  onOpenLesson: (lessonId: string) => void;
  onStartTour: (lessonId: string, index: number) => void;
  /** The wonders on the globe, so pins sharing a wonder's coordinates step neatly aside. */
  wonders?: Wonder[];
  /** Pin names under icons (off for the pixel globe, where small text is unreadable). */
  showNames?: boolean;
  /** Ref populated with this layer's click handler so MapContainer routes prioritized hits cleanly. */
  clickHandlerRef?: MutableRefObject<LessonPinClickHandler | null>;
};

/**
 * Lesson pins: every stop of every lesson's globe tour rendered on the GPU via MapLibre's
 * native Supercluster GeoJSON source and 2x Retina Explorer's Brass Compass Medallion sprites.
 *
 * Moving pins and clusters out of DOM <Marker> elements eliminates 60fps layout/project loops,
 * adds true 3D globe far-side occlusion, and uses unified WebGL collision detection with
 * Wonders and Landmarks so dense regions (such as Vietnam) stay clean and responsive.
 */
export default function LessonPinsLayer({
  onOpenLesson,
  onStartTour,
  wonders = [],
  showNames = true,
  clickHandlerRef,
}: Props) {
  const { t, i18n } = useTranslation('learn');
  const { current: mapRef } = useMap();
  const [selected, setSelected] = useState<string | null>(null);
  const [list, setList] = useState<ClusterList | null>(null);

  // Register 2x brass module sprites & handle on-demand cluster wax-seal sprites (and style switches).
  useEffect(() => {
    const map = mapRef?.getMap();
    if (!map) return;
    let cancelled = false;
    const isCancelled = () => cancelled;

    let handleMissing = registerLessonPinSprites(map, isCancelled);
    const onMissing = (e: MapStyleImageMissingEvent) => handleMissing(e.id);
    const onStyleLoad = () => {
      handleMissing = registerLessonPinSprites(map, isCancelled);
    };

    map.on('styleimagemissing', onMissing);
    map.on('style.load', onStyleLoad);
    return () => {
      cancelled = true;
      map.off('styleimagemissing', onMissing);
      map.off('style.load', onStyleLoad);
    };
  }, [mapRef]);

  // Build GeoJSON once per language / discovered-wonders change; Supercluster runs in a Web Worker.
  const geojson = useMemo<GeoJSON.FeatureCollection<GeoJSON.Point>>(() => {
    const foundWonders = wonders.filter((w) => w.foundAt);
    return {
      type: 'FeatureCollection',
      features: LESSON_PINS.map((pin) => {
        const key = pinKey(pin);
        // Step unclustered pins slightly to the right if they share coordinates with a discovered wonder.
        const nearWonder = foundWonders.some(
          (w) => Math.abs(w.longitude - pin.stop.lng) < 0.15 && Math.abs(w.latitude - pin.stop.lat) < 0.15,
        );
        return {
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [pin.stop.lng, pin.stop.lat] },
          properties: {
            key,
            module: pin.lesson.module,
            label: t(`lessons.${pin.lesson.id}.tour.${pin.stop.id}.title`),
            offsetX: nearWonder ? 28 : 0,
          },
        };
      }),
    };
    // i18n.language ensures labels rebuild cleanly on locale switch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wonders, t, i18n.language]);

  // Expose click handler to MapContainer's prioritized click router.
  useEffect(() => {
    if (!clickHandlerRef) return;
    clickHandlerRef.current = (feature: MapGeoJSONFeature) => {
      const map = mapRef?.getMap();
      if (!map) return;

      if (feature.layer?.id === LESSON_PIN_LAYER_ID) {
        const key = feature.properties?.key as string | undefined;
        if (!key) return;
        playSfx('popupOpen', 0.4);
        setList(null);
        setSelected(key);
        return;
      }

      if (feature.layer?.id === LESSON_CLUSTER_LAYER_ID) {
        const clusterId = Number(feature.properties?.cluster_id);
        const source = map.getSource(LESSON_PIN_SOURCE_ID) as GeoJSONSource | undefined;
        if (!source || !Number.isFinite(clusterId)) return;

        playSfx('select', 0.4);
        setSelected(null);

        void source
          .getClusterLeaves(clusterId, 100, 0)
          .then(async (leaves) => {
            const pins = leaves
              .map((leaf) => PIN_BY_KEY.get(String(leaf.properties?.key ?? '')))
              .filter((p): p is Pin => Boolean(p));
            if (pins.length === 0) return;

            const lngs = pins.map((p) => p.stop.lng);
            const lats = pins.map((p) => p.stop.lat);
            const tiny =
              Math.max(...lngs) - Math.min(...lngs) < 0.02 &&
              Math.max(...lats) - Math.min(...lats) < 0.02;
            const reduced = prefersReducedMotion();

            if (tiny || map.getZoom() >= LIST_ZOOM) {
              const at = centre(pins);
              setList({ lng: at.lng, lat: at.lat, pins });
              map.easeTo({
                center: [at.lng, at.lat],
                offset: [0, 110],
                duration: reduced ? 0 : 500,
              });
              return;
            }

            setList(null);
            let expansionZoom = map.getZoom() + 2;
            try {
              expansionZoom = await source.getClusterExpansionZoom(clusterId);
            } catch {
              // Fall back to fitBounds below if cluster changed mid-flight.
            }

            const targetMaxZoom = Math.min(LIST_ZOOM + 1, Math.max(expansionZoom + 0.5, map.getZoom() + 3));
            map.fitBounds(
              [
                [Math.min(...lngs), Math.min(...lats)],
                [Math.max(...lngs), Math.max(...lats)],
              ],
              { padding: 96, maxZoom: targetMaxZoom, duration: reduced ? 0 : 850 },
            );
          })
          .catch(() => {
            // Cluster may have expired during rapid zoom; ignore cleanly.
          });
      }
    };
    return () => {
      clickHandlerRef.current = null;
    };
  }, [clickHandlerRef, mapRef]);

  const open = selected ? PIN_BY_KEY.get(selected) ?? null : null;
  const openPalette = open ? paletteOf(open.lesson.module) : DEFAULT_PALETTE;

  return (
    <>
      <Source
        id={LESSON_PIN_SOURCE_ID}
        type="geojson"
        data={geojson}
        cluster={true}
        clusterRadius={CLUSTER_RADIUS_PX}
        clusterMaxZoom={14}
        clusterMinPoints={2}
      >
        {/* Unclustered single lesson medallions (yields cleanly to clusters, landmarks & wonders) */}
        <Layer
          id={LESSON_PIN_LAYER_ID}
          type="symbol"
          minzoom={LESSON_PIN_MIN_ZOOM}
          filter={['!', ['has', 'point_count']]}
          layout={{
            'icon-image': ['concat', PIN_SPRITE_PREFIX, ['get', 'module']],
            'icon-anchor': 'bottom',
            'icon-offset': ['case', ['>', ['get', 'offsetX'], 0], ['literal', [28, 0]], ['literal', [0, 0]]],
            'icon-size': ['interpolate', ['linear'], ['zoom'], 2.6, 0.72, 5, 0.86, 9, 1.0],
            'icon-allow-overlap': false,
            'icon-padding': 6,
            'text-field': showNames ? ['step', ['zoom'], '', 4.5, ['get', 'label']] : '',
            'text-font': ['Noto Sans Regular', 'Arial Unicode MS Regular'],
            'text-size': ['interpolate', ['linear'], ['zoom'], 4.5, 11.5, 9, 13],
            'text-anchor': 'top',
            'text-offset': [0, 0.3],
            'text-max-width': 10,
            'text-optional': true,
            'text-padding': 4,
          }}
          paint={{
            'text-color': '#fef3c7',
            'text-halo-color': '#221308',
            'text-halo-width': 1.8,
            'icon-opacity': ['interpolate', ['linear'], ['zoom'], 2.6, 0, 3.0, 1],
            'text-opacity': ['interpolate', ['linear'], ['zoom'], 4.5, 0, 5.0, 1],
          }}
        />

        {/* Supercluster compass medallions with stamped crimson wax count seals */}
        <Layer
          id={LESSON_CLUSTER_LAYER_ID}
          type="symbol"
          minzoom={LESSON_PIN_MIN_ZOOM}
          filter={['has', 'point_count']}
          layout={{
            'icon-image': ['concat', CLUSTER_SPRITE_PREFIX, ['get', 'point_count_abbreviated']],
            'icon-anchor': 'bottom',
            'icon-size': ['interpolate', ['linear'], ['zoom'], 2.6, 0.76, 5, 0.88, 9, 1.0],
            'icon-allow-overlap': false,
            'icon-padding': 4,
            'symbol-sort-key': ['-', ['get', 'point_count']],
          }}
          paint={{
            'icon-opacity': ['interpolate', ['linear'], ['zoom'], 2.6, 0, 3.0, 1],
          }}
        />
      </Source>

      {/* Cluster Stop List Card (Aged Parchment Field Index) */}
      {list && (
        <Popup
          longitude={list.lng}
          latitude={list.lat}
          anchor="bottom"
          offset={50}
          closeButton={false}
          closeOnClick={false}
          onClose={() => setList(null)}
          maxWidth="310px"
          className="lp-popup"
        >
          <div className="lp-card w-[290px] font-sans">
            <FieldCardPaper />
            <div className="lp-card-header" style={{ background: 'linear-gradient(135deg, #5c3112, #8c4d1f 65%, #b56f36)' }}>
              <span className="lp-medallion !h-9 !w-9 shrink-0">
                <span className="lp-medallion-inner">
                  <ClusterCompassIcon />
                </span>
              </span>
              <p className="min-w-0 flex-1 font-display text-sm font-extrabold uppercase tracking-wide leading-snug text-amber-100">
                {t('globe.groupTitle', { count: list.pins.length })}
              </p>
              <button
                type="button"
                onClick={() => {
                  playSfx('popupClose', 0.35);
                  setList(null);
                }}
                aria-label={t('globe.close')}
                className="lp-close-btn"
              >
                <span className="lp-close-stud">
                  <GameIcon name="close" size={14} />
                </span>
              </button>
            </div>
            <ul className="scroll-slim relative z-[1] flex max-h-56 flex-col gap-1 overflow-y-auto p-2.5">
              {list.pins.map((pin) => {
                const key = pinKey(pin);
                const label = t(`lessons.${pin.lesson.id}.tour.${pin.stop.id}.title`);
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('popupOpen', 0.4);
                        setList(null);
                        setSelected(key);
                      }}
                      className="lp-list-item"
                    >
                      <span aria-hidden="true" className="lp-medallion !h-8 !w-8 shrink-0">
                        <span className="lp-medallion-inner" style={badgeTexture(pin.lesson.module)}>
                          <ModuleEmblem module={pin.lesson.module} size={17} />
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-extrabold leading-snug">{label}</span>
                        <span className="block truncate text-xs font-bold leading-snug text-[#6b4820]">
                          {t(`lessons.${pin.lesson.id}.title`)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </Popup>
      )}

      {/* Selected Lesson Stop Field Specimen Card */}
      {open && (
        <Popup
          longitude={open.stop.lng}
          latitude={open.stop.lat}
          anchor="top"
          offset={10}
          closeButton={false}
          closeOnClick={false}
          onClose={() => setSelected(null)}
          maxWidth="332px"
          className="lp-popup"
        >
          <div className="lp-card w-[min(324px,calc(100vw-24px))] font-sans">
            <FieldCardPaper />

            {/* Module-Textured Header Banner with Brass Medallion Emblem & Wax Close Stud */}
            <div className="lp-card-header" style={{ background: openPalette.banner }}>
              <span aria-hidden="true" className="lp-card-header-tex" style={badgeTexture(open.lesson.module)} />
              <span aria-hidden="true" className="lp-medallion !h-11 !w-11 shrink-0">
                <span className="lp-medallion-inner" style={badgeTexture(open.lesson.module)}>
                  <ModuleEmblem module={open.lesson.module} size={24} />
                </span>
              </span>
              <div className="relative z-[1] min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold uppercase tracking-wider leading-normal text-amber-100/95">
                  {t(`lessons.${open.lesson.id}.title`)}
                </p>
                <p className="font-display text-base font-extrabold leading-snug text-white drop-shadow-sm">
                  {t(`lessons.${open.lesson.id}.tour.${open.stop.id}.title`)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSfx('popupClose', 0.35);
                  setSelected(null);
                }}
                aria-label={t('globe.close')}
                className="lp-close-btn"
              >
                <span className="lp-close-stud">
                  <GameIcon name="close" size={14} />
                </span>
              </button>
            </div>

            {/* Aged Parchment Description + Clean Tactile 3D Action Buttons */}
            <div className="relative z-[1] flex flex-col gap-3 p-3.5">
              <p className="text-sm font-semibold leading-relaxed text-[#3a2510]">
                {t(`lessons.${open.lesson.id}.tour.${open.stop.id}.body`)}
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('bookOpen', 0.45);
                    onOpenLesson(open.lesson.id);
                  }}
                  className="lp-btn-lesson w-full"
                >
                  <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('globe.openLesson')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('mapOpen', 0.45);
                    onStartTour(open.lesson.id, open.index);
                  }}
                  className="lp-btn-tour w-full"
                >
                  <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('globe.takeTour')}</span>
                </button>
              </div>
            </div>
          </div>
        </Popup>
      )}
    </>
  );
}
