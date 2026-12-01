import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import Map, { AttributionControl, Layer, Marker, Source, type MapLayerMouseEvent, type MapRef } from 'react-map-gl/maplibre';
import type { FeatureCollection } from 'geojson';
import type { LngLatBoundsLike, PaddingOptions, StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ChevronRight, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import GameIcon from '../HUD/skin/GameIcon';
import { MAI_CHIBI } from '../HUD/skin/uiSkin';
import type { MaiExpression } from '../HUD/skin/uiSkin';
import { useToast } from '../ui/Toast';
import { MAP_STYLES, INTERACTIVE_COUNTRIES } from '../../config/mapConfig';
import { loadKidStyle } from '../../config/kidStyles';
import { loadFallbackStyle, transformMapRequest } from '../../config/fallbackStyles';
import { reportMapError, useMapTilerHealth } from '../../utils/mapTilerHealth';
import { MAPTILER_KEY } from '../../config/maptiler';
import { earthService } from '../../services/earthService';
import { localized } from '../../services/landmarkApi';
import { reviewTripApi } from '../../services/reviewTripApi';
import type { ReviewCard, ReviewDeck, ReviewFinishResult, ReviewGuess, ReviewReveal, ReviewScope } from '../../services/reviewTripApi';
import type { ProgressResponse } from '../../services/progressApi';
import { useGamePrefs } from '../../utils/gamePrefs';
import { playSfx, playUiSound } from '../../utils/uiSound';
import {
  BrassLockSvg,
  BrassMapPinSvg,
  BrassMemoryTube,
  CategoryEmblemSvg,
  CompassHintSvg,
  MiniCompassGlobeSvg,
  RevealStarBeaconSvg,
  TripCabinetFrame,
  TripCloseStud,
  TripIntroPanorama,
  TripStarSvg,
  TripWaxSealSvg,
} from './trip/MemoryTripArt';
import './trip/memoryTrip.css';

type Props = {
  open: boolean;
  onClose: () => void;
  /** Leaves the trip for the globe (from the "explore more first" screen). */
  onExplore: () => void;
  /** New XP/level after a trip that paid a reward. */
  onProgress?: (progress: ProgressResponse) => void;
};

type Phase = 'loading' | 'error' | 'locked' | 'intro' | 'guess' | 'reveal' | 'saving' | 'summary';

const ROUNDS = 5;
/** Easy mode (pick one of three pins) is remembered on this device. */
const EASY_KEY = 'pawpaths_trip_easy';

const MAI_MOODS: readonly MaiExpression[] = ['amazed', 'starry', 'cheer', 'smile', 'cozy'];
const PANORAMA_SPARKS: ReadonlyArray<{ dx: string; dy: string }> = [
  { dx: '-34px', dy: '-22px' },
  { dx: '34px', dy: '-20px' },
  { dx: '-40px', dy: '6px' },
  { dx: '40px', dy: '8px' },
  { dx: '-18px', dy: '-32px' },
  { dx: '20px', dy: '-30px' },
];

const KIND_ACCENT: Record<'LANDMARK' | 'WONDER' | 'PROVINCE', string> = {
  LANDMARK: '#d97706',
  WONDER: '#059669',
  PROVINCE: '#0284c7',
};

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function readEasy(): boolean {
  try {
    return localStorage.getItem(EASY_KEY) === '1';
  } catch {
    return false;
  }
}

const SCOPE_BOUNDS: Record<ReviewScope, LngLatBoundsLike> = {
  WORLD: [[-170, -55], [180, 75]],
  VIETNAM: [[102.1, 8.3], [109.6, 23.4]],
  // Any other country: framed on its province outlines once they load (the whole world until then).
  COUNTRY: [[-170, -55], [180, 75]],
};

/** Bounding box of a FeatureCollection's outlines, to start a province round on its whole country. */
function boundsOf(fc: FeatureCollection): LngLatBoundsLike | null {
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
  const walk = (c: unknown): void => {
    if (Array.isArray(c) && typeof c[0] === 'number') {
      w = Math.min(w, c[0] as number); e = Math.max(e, c[0] as number);
      s = Math.min(s, c[1] as number); n = Math.max(n, c[1] as number);
    } else if (Array.isArray(c)) c.forEach(walk);
  };
  fc.features.forEach((f) => walk((f.geometry as { coordinates?: unknown } | null)?.coordinates));
  return Number.isFinite(w) ? [[w, s], [e, n]] : null;
}

/** Labels that would give the answer away (the cartoon style already drops roads, POIs and provinces). */
const HIDDEN_LAYERS = new Set(['City labels']);
const VIETNAM_SLUG = INTERACTIVE_COUNTRIES.VN.slug;

/** Fallback (OpenFreeMap) label layers that may stay: country and sea names, nothing that gives places away. */
const FALLBACK_KEEP_LABEL = /country|water_name/;

/**
 * Cartoon basemap with only continent and country names, so the map helps without telling.
 * When MapTiler stops serving tiles (utils/mapTilerHealth.ts) the free OpenFreeMap style stands in,
 * with the same idea: only country and sea labels.
 */
function useTripMapStyle(enabled: boolean): { style: StyleSpecification | string | null; fallback: boolean } {
  const down = useMapTilerHealth() === 'down';
  const [cartoon, setCartoon] = useState<StyleSpecification | string | null>(null);
  const [free, setFree] = useState<StyleSpecification | null>(null);

  useEffect(() => {
    if (!enabled || cartoon || down) return;
    let cancelled = false;
    const url = `${MAP_STYLES.cartoon}?key=${MAPTILER_KEY}`;
    loadKidStyle('cartoon', url)
      .then((s) => {
        if (!cancelled) setCartoon({ ...s, projection: { type: 'mercator' }, layers: s.layers.filter((l) => !HIDDEN_LAYERS.has(l.id)) });
      })
      .catch((err) => {
        console.error('Memory Trip: falling back to the plain map style', err);
        if (!cancelled) setCartoon(url);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, cartoon, down]);

  useEffect(() => {
    if (!enabled || !down || free) return;
    let cancelled = false;
    loadFallbackStyle('streets')
      .then((s) => {
        if (cancelled) return;
        setFree({
          ...s,
          projection: { type: 'mercator' },
          layers: s.layers.filter((l) => l.type !== 'symbol' || FALLBACK_KEEP_LABEL.test(l.id)),
        });
      })
      .catch((err) => console.error('Memory Trip: the fallback map style failed too', err));
    return () => {
      cancelled = true;
    };
  }, [enabled, down, free]);

  return down ? { style: free, fallback: true } : { style: cartoon, fallback: false };
}

/** Room left for the question card: beside it on wide screens, above it on phones. */
function mapPadding(): PaddingOptions {
  const wide = window.innerWidth >= 768;
  return wide
    ? { top: 90, left: 408, right: 40, bottom: 40 }
    : { top: 80, left: 20, right: 20, bottom: Math.round(window.innerHeight * 0.46) };
}

function Stars({ count, size = 26, label }: { count: number; size?: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="inline-flex items-center gap-0.5">
      {[0, 1, 2].map((i) => (
        <span key={i} style={{ animationDelay: `${i * 0.09}s` }}>
          <TripStarSvg lit={i < count} size={size} />
        </span>
      ))}
    </span>
  );
}

/**
 * Memory Trip — Cartographer's Vintage Explorer Dispatch Case.
 *
 * A "where was it?" map game where kids drop sculpted brass pins on places they've discovered
 * (landmarks, wonders, provinces), with animated map markers, tactile Easy Mode brass switch,
 * expressive brass-locket Mai reactions, and wax-sealed trip summaries.
 */
export default function MemoryTrip({ open, onClose, onExplore, onProgress }: Props) {
  const { t, i18n } = useTranslation('review');
  const lang = i18n.language;
  const toast = useToast();
  const { lessonMotion } = useGamePrefs();
  const motion = lessonMotion || !reducedMotion();

  const mapRef = useRef<MapRef>(null);
  const { style, fallback: freeMap } = useTripMapStyle(open);

  const [phase, setPhase] = useState<Phase>('loading');
  const [deck, setDeck] = useState<ReviewDeck | null>(null);
  const [round, setRound] = useState(0);
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null);
  const [pinKey, setPinKey] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reveal, setReveal] = useState<ReviewReveal | null>(null);
  const [guesses, setGuesses] = useState<ReviewGuess[]>([]);
  const [result, setResult] = useState<ReviewFinishResult | null>(null);
  const [outlines, setOutlines] = useState<Record<string, FeatureCollection>>({});
  const [easy, setEasy] = useState(readEasy);

  // Playful interactive toy states
  const [maiMoodIdx, setMaiMoodIdx] = useState(0);
  const [maiJump, setMaiJump] = useState(0);
  const [sparkKey, setSparkKey] = useState(0);

  const card: ReviewCard | undefined = deck?.cards[round];
  const total = deck?.cards.length ?? 0;

  const loadDeck = useCallback(async () => {
    setPhase('loading');
    setRound(0);
    setPin(null);
    setReveal(null);
    setGuesses([]);
    setResult(null);
    setHintUsed(false);
    try {
      const d = await reviewTripApi.deck(ROUNDS, easy);
      setDeck(d);
      setPhase(d.cards.length === 0 ? 'locked' : 'intro');
    } catch {
      setPhase('error');
    }
  }, [easy]);

  const toggleEasy = () => {
    playUiSound('click');
    const next = !easy;
    setEasy(next); // loadDeck changes with it, so the deck reloads with (or without) pins
    try {
      localStorage.setItem(EASY_KEY, next ? '1' : '0');
    } catch {
      // preference only
    }
  };

  const triggerMaiCheer = () => {
    playUiSound('click');
    setMaiMoodIdx((m) => (m + 1) % MAI_MOODS.length);
    setMaiJump((j) => j + 1);
  };

  const triggerPanoramaSpark = () => {
    playSfx('swipe', 0.25);
    setSparkKey((k) => k + 1);
    setMaiJump((j) => j + 1);
  };

  const choices = easy && card ? card.choices : [];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) void loadDeck();
  }, [open, loadDeck]);

  // Load each country's outlines once, for every country the deck's province cards are in.
  const outlineCountries = [...new Set((deck?.cards ?? []).filter((c) => c.scope !== 'WORLD').map((c) => c.country ?? VIETNAM_SLUG))].join(',');
  const requestedOutlines = useRef(new Set<string>());
  useEffect(() => {
    if (!open || !outlineCountries) return;
    for (const slug of outlineCountries.split(',')) {
      if (requestedOutlines.current.has(slug)) continue;
      requestedOutlines.current.add(slug);
      earthService.getProvincesGeoJson(slug)
        .then((data: FeatureCollection) => setOutlines((all) => ({ ...all, [slug]: data })))
        .catch((err) => {
          requestedOutlines.current.delete(slug);
          console.error('Memory Trip: province outlines unavailable', slug, err);
        });
    }
  }, [open, outlineCountries]);
  const provinces = card && card.scope !== 'WORLD' ? outlines[card.country ?? VIETNAM_SLUG] ?? null : null;
  const countryBounds = useMemo(() => (provinces ? boundsOf(provinces) : null), [provinces]);

  // Each new round starts from the whole world (or the province's country); in easy mode, from the three pins.
  const frameScope = useCallback((scope: ReviewScope, pins: { latitude: number; longitude: number }[], start: LngLatBoundsLike | null) => {
    if (pins.length > 0) {
      const lats = pins.map((c) => c.latitude);
      const lngs = pins.map((c) => c.longitude);
      const pad = mapPadding();
      mapRef.current?.fitBounds(
        [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]],
        { padding: { top: (pad.top ?? 0) + 40, bottom: (pad.bottom ?? 0) + 20, left: (pad.left ?? 0) + 40, right: (pad.right ?? 0) + 40 }, maxZoom: scope !== 'WORLD' ? 7 : 4, duration: 900 },
      );
      return;
    }
    mapRef.current?.fitBounds(scope === 'COUNTRY' && start ? start : SCOPE_BOUNDS[scope], { padding: mapPadding(), duration: 900 });
  }, []);

  useEffect(() => {
    if (phase === 'guess' && card) frameScope(card.scope, easy ? card.choices : [], countryBounds);
  }, [phase, card, easy, frameScope, countryBounds]);

  // Esc closes the trip.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleMapClick = useCallback((e: MapLayerMouseEvent) => {
    if (phase !== 'guess' || easy) return;
    const p = e.lngLat.wrap();
    setPin({ lat: p.lat, lng: p.lng });
    setPinKey((k) => k + 1);
    playSfx('pop', 0.35);
  }, [phase, easy]);

  const pickChoice = (i: number) => {
    const c = choices[i];
    if (!c || phase !== 'guess') return;
    setPin({ lat: c.latitude, lng: c.longitude });
    setPinKey((k) => k + 1);
    playSfx('pop', 0.35);
  };
  const chosenIndex = pin ? choices.findIndex((c) => c.latitude === pin.lat && c.longitude === pin.lng) : -1;

  const takeHint = () => {
    if (!card) return;
    setHintUsed(true);
    playSfx('whoosh', 0.4);
    const span = card.scope !== 'WORLD' ? 0.3 : 2;
    mapRef.current?.fitBounds(
      [[card.hintLng - span, card.hintLat - span], [card.hintLng + span, card.hintLat + span]],
      { padding: mapPadding(), maxZoom: card.hintZoom, duration: 1400 },
    );
  };

  const submitGuess = async () => {
    if (!card || !pin) return;
    const guess: ReviewGuess = { kind: card.kind, ref: card.ref, latitude: pin.lat, longitude: pin.lng, hintUsed };
    setBusy(true);
    try {
      const r = await reviewTripApi.guess(guess);
      setReveal(r);
      setGuesses((g) => [...g, guess]);
      setPhase('reveal');
      playSfx(r.stars >= 2 ? 'correct' : 'pop', 0.5);
      mapRef.current?.fitBounds(
        [[Math.min(pin.lng, r.longitude), Math.min(pin.lat, r.latitude)], [Math.max(pin.lng, r.longitude), Math.max(pin.lat, r.latitude)]],
        { padding: mapPadding(), maxZoom: card.scope !== 'WORLD' ? 7.5 : 5, duration: 1200 },
      );
    } catch {
      playSfx('error', 0.4);
      toast.error(t('errors.guess'));
    } finally {
      setBusy(false);
    }
  };

  const next = async () => {
    if (round + 1 < total) {
      playSfx('swipe', 0.35);
      setRound(round + 1);
      setPin(null);
      setReveal(null);
      setHintUsed(false);
      setPhase('guess');
      return;
    }
    setPhase('saving');
    try {
      const res = await reviewTripApi.finish(guesses);
      setResult(res);
      setPhase('summary');
      playSfx(res.xpAwarded > 0 ? 'reward' : 'pop', 0.5);
      if (res.xpAwarded > 0) onProgress?.(res.progress);
    } catch {
      playSfx('error', 0.4);
      toast.error(t('errors.finish'));
      setPhase('reveal');
    }
  };

  if (!open) return null;

  const name = (c: { nameEn: string; nameVi: string | null }) => localized(lang, c.nameVi, c.nameEn);
  const clue = card ? (card.clueEn ? localized(lang, card.clueVi, card.clueEn) : null) : null;
  const fact = reveal ? (lang.startsWith('vi') ? reveal.factVi : reveal.factEn) : null;
  const playing = phase === 'guess' || phase === 'reveal' || phase === 'saving';
  const answerLine: FeatureCollection | null = playing && reveal && pin
    ? { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[pin.lng, pin.lat], [reveal.longitude, reveal.latitude]] } }] }
    : null;
  const showProvinces = !!provinces && playing;
  const km = (value: number) => value.toLocaleString(lang, { maximumFractionDigits: value < 10 ? 1 : 0 });

  const revealMaiMood: MaiExpression =
    reveal && reveal.stars >= 3 ? 'starry' : reveal && reveal.stars === 2 ? 'cheer' : reveal && reveal.stars === 1 ? 'smile' : 'cozy';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('title')}
      className={`mt-root fixed inset-0 z-50 flex flex-col bg-[#4cc3ff] font-sans text-[#2c1706] ${motion ? 'mt-motion' : ''}`}
    >
      {/* ── Map (the game board) ── */}
      <div className="absolute inset-0">
        {style && (
          <Map
            ref={mapRef}
            initialViewState={{ bounds: SCOPE_BOUNDS.WORLD, fitBoundsOptions: { padding: 20 } }}
            mapStyle={style}
            renderWorldCopies={false}
            dragRotate={false}
            touchPitch={false}
            pitchWithRotate={false}
            minZoom={0.5}
            maxZoom={9}
            cursor={phase === 'guess' ? 'crosshair' : 'grab'}
            onClick={handleMapClick}
            onError={(e) => reportMapError((e.error as { url?: string } | undefined)?.url)}
            transformRequest={transformMapRequest}
            attributionControl={false}
            style={{ width: '100%', height: '100%' }}
          >
            <AttributionControl compact position="bottom-right" key={freeMap ? 'free' : 'maptiler'} />

            {showProvinces && (
              <Source id="trip-provinces" type="geojson" data={provinces}>
                {reveal?.kind === 'PROVINCE' && (
                  <Layer
                    id="trip-province-answer"
                    type="fill"
                    filter={['==', ['get', 'slug'], reveal.ref]}
                    paint={{ 'fill-color': '#facc15', 'fill-opacity': 0.65 }}
                  />
                )}
                <Layer id="trip-province-lines" type="line" paint={{ 'line-color': '#3f6b2a', 'line-width': 1.2, 'line-opacity': 0.65 }} />
              </Source>
            )}

            {/* Dual-cased Cartographer's Dashed Route Line between Pin & True Location */}
            {answerLine && (
              <Source id="trip-answer-line" type="geojson" data={answerLine}>
                <Layer id="trip-answer-line-casing" type="line" paint={{ 'line-color': '#451a03', 'line-width': 5.5, 'line-dasharray': [2, 1.5] }} />
                <Layer id="trip-answer-line" type="line" paint={{ 'line-color': '#fde047', 'line-width': 3, 'line-dasharray': [2, 1.5] }} />
              </Source>
            )}

            {/* Easy Mode: 3 Sculpted Brass Numbered Choice Medallions */}
            {phase === 'guess' && choices.map((c, i) => (
              <Marker key={i} longitude={c.longitude} latitude={c.latitude} anchor="bottom">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    pickChoice(i);
                  }}
                  aria-label={t('round.pinN', { n: i + 1 })}
                  aria-pressed={chosenIndex === i}
                  className="mt-choice-pin"
                >
                  {i + 1}
                </button>
              </Marker>
            ))}

            {/* Player's Dropped Sculpted Brass Push-Pin */}
            {playing && pin && !(phase === 'guess' && choices.length > 0) && (
              <Marker key={pinKey} longitude={pin.lng} latitude={pin.lat} anchor="bottom">
                <BrassMapPinSvg size={48} />
              </Marker>
            )}

            {/* True Location Orbiting Golden Star Beacon */}
            {playing && reveal && (
              <Marker longitude={reveal.longitude} latitude={reveal.latitude} anchor="center">
                <RevealStarBeaconSvg size={56} />
              </Marker>
            )}
          </Map>
        )}
      </div>

      {/* ── Top Cartographer Expedition HUD Bar ── */}
      <div className="pointer-events-none relative z-10 flex items-start justify-between gap-2 p-2.5 sm:p-4">
        <div className="mt-topbar-pill pointer-events-auto">
          <MiniCompassGlobeSvg size={28} />
          <span className="font-display text-sm font-extrabold uppercase tracking-wider sm:text-base">
            {t('title')}
          </span>
          {playing && (
            <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-amber-300/70 bg-[#2b1505] px-2.5 py-0.5 font-display text-xs font-extrabold text-amber-200 tabular-nums">
              {t('round.label', { n: round + 1, total })}
            </span>
          )}
        </div>

        <button
          type="button"
          aria-label={t('close')}
          title={t('close')}
          onClick={() => {
            playSfx('popupClose', 0.38);
            onClose();
          }}
          className="mt-stud-btn pointer-events-auto border-0 bg-transparent p-0"
        >
          <TripCloseStud size={42} />
        </button>
      </div>

      {/* ── Centre Screens: Loading / Error ── */}
      {(phase === 'loading' || phase === 'error' || !style) && (
        <div className="relative z-10 m-auto w-full max-w-sm px-4">
          <div className="mt-cabinet mt-cabinet-enter">
            <TripCabinetFrame />
            <div className="relative z-[2] flex flex-col items-center gap-3 py-3 text-center">
              {phase === 'error' ? (
                <>
                  <img src={MAI_CHIBI.cozy} alt="" aria-hidden="true" className="h-16 w-16 object-contain" />
                  <p className="font-display text-base font-extrabold text-[#2c1706]">{t('loadError')}</p>
                  <button
                    type="button"
                    onClick={() => void loadDeck()}
                    className="mt-btn mt-btn-cobalt"
                  >
                    <RotateCcw size={16} aria-hidden="true" />
                    <span>{t('retry')}</span>
                  </button>
                </>
              ) : (
                <div role="status" className="flex flex-col items-center gap-2.5">
                  <div className="relative flex items-center justify-center">
                    <MiniCompassGlobeSvg size={48} />
                  </div>
                  <p className="flex items-center gap-2 font-display text-sm font-extrabold text-[#341b04]">
                    <Loader2 size={16} aria-hidden="true" className="animate-spin text-[#b45309]" />
                    <span>{t('loading')}</span>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Locked Screen (Explore More First) ── */}
      {style && phase === 'locked' && deck && (
        <CentreCabinet title={t('locked.title')}>
          <div className="mt-parchment flex items-center gap-3">
            <BrassLockSvg size={50} />
            <p className="text-sm font-semibold leading-snug text-[#341b04]">
              {t('locked.body', { min: deck.overview.minPlaces, count: deck.overview.learned })}
            </p>
          </div>
          <BrassMemoryTube
            value={deck.overview.learned}
            max={deck.overview.minPlaces}
            label={t('locked.progress', { count: deck.overview.learned, min: deck.overview.minPlaces })}
          />
          <button
            type="button"
            onClick={() => {
              playUiSound('click');
              onExplore();
            }}
            className="mt-btn mt-btn-emerald w-full py-2.5 font-display text-base uppercase tracking-wide"
          >
            <span>{t('locked.explore')}</span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </CentreCabinet>
      )}

      {/* ── Intro Dispatch Case ("Nó ở đâu nhỉ?") ── */}
      {style && phase === 'intro' && deck && (
        <CentreCabinet>
          {/* Animated Airship & Flight-Path Panorama (click for golden sparkles!) */}
          <div
            role="button"
            tabIndex={0}
            onClick={triggerPanoramaSpark}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerPanoramaSpark();
              }
            }}
            aria-label={t('intro.title')}
            className="relative cursor-pointer overflow-hidden rounded-2xl border-2 border-[#c9912c] shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <TripIntroPanorama />
            <div className="pointer-events-none absolute inset-x-2.5 top-2 flex items-center justify-between gap-2">
              <span className="mt-nameplate text-xs font-black uppercase tracking-wider">
                <Sparkles size={13} aria-hidden="true" className="text-[#92400e]" />
                <span>{t('intro.title')}</span>
              </span>
              <span className="rounded-full border border-amber-300/70 bg-[#1c0f06]/85 px-2.5 py-0.5 font-display text-xs font-extrabold text-amber-200 shadow">
                {t('intro.found', { count: deck.overview.learned })}
              </span>
            </div>

            {sparkKey > 0 && (
              <span key={sparkKey} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-20">
                {PANORAMA_SPARKS.map((v, idx) => (
                  <span
                    key={idx}
                    className="mt-splash-dot"
                    style={{ '--dx': v.dx, '--dy': v.dy, background: idx % 2 === 0 ? '#fde047' : '#38bdf8' } as CSSProperties}
                  />
                ))}
              </span>
            )}
          </div>

          {/* Ruled Parchment Mai Briefing */}
          <div className="mt-parchment flex items-center gap-2.5">
            <button
              type="button"
              onClick={triggerMaiCheer}
              aria-label={t('intro.title')}
              className="mt-mai-locket"
            >
              <img
                key={maiJump}
                src={MAI_CHIBI[MAI_MOODS[maiMoodIdx]]}
                alt=""
                aria-hidden="true"
                className={`h-12 w-12 object-contain ${maiJump > 0 ? 'mt-mai-hop' : 'mt-mai-bob'}`}
              />
            </button>
            <p className="min-w-0 flex-1 text-sm font-semibold leading-snug text-[#2c1706]">
              {t('intro.lead')}
            </p>
          </div>

          {/* 3 Bespoke Specimen Category Chips (Landmarks / Wonders / Provinces) */}
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { kind: 'LANDMARK', label: t('intro.landmarks', { count: deck.overview.landmarks }) },
                { kind: 'WONDER', label: t('intro.wonders', { count: deck.overview.wonders }) },
                { kind: 'PROVINCE', label: t('intro.provinces', { count: deck.overview.provinces }) },
              ] as const
            ).map((item) => (
              <div
                key={item.kind}
                className="flex flex-col items-center gap-1 rounded-xl border border-[#cfa766] bg-[#fffef8] px-1.5 py-2 text-center shadow-sm"
              >
                <CategoryEmblemSvg kind={item.kind} size={24} />
                <span className="text-[11px] font-extrabold leading-tight text-[#3d2107]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          {/* Bubbling Brass Memory Tube */}
          <BrassMemoryTube
            value={deck.overview.remembered}
            max={deck.overview.learned}
            label={t('memory', { remembered: deck.overview.remembered, learned: deck.overview.learned })}
          />

          {/* Daily Reward Status Badge */}
          <p className="rounded-xl border border-amber-400/70 bg-amber-50/95 px-3 py-1.5 text-center text-xs font-extrabold text-[#78350f]">
            {deck.overview.rewardedTripsLeft > 0
              ? t('intro.rewardsLeft', { count: deck.overview.rewardedTripsLeft })
              : t('intro.practice')}
          </p>

          {/* Mechanical Brass Lever Switch for Easy Mode */}
          <div className="flex flex-col gap-1">
            <button
              type="button"
              aria-pressed={easy}
              onClick={toggleEasy}
              className="mt-switch-card"
            >
              <div className="min-w-0 flex-1">
                <span className="block font-display text-sm font-extrabold text-[#2c1706]">
                  {t('easy.toggle')}
                </span>
                <span className="block text-xs font-semibold leading-snug text-[#653e14]">
                  {t('easy.help')}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={`font-display text-xs font-black uppercase ${
                    easy ? 'text-emerald-800' : 'text-[#653e14]'
                  }`}
                >
                  {easy ? t('easy.on') : t('easy.off')}
                </span>
                <span aria-hidden="true" className="mt-switch-track">
                  <span className="mt-switch-knob" />
                </span>
              </div>
            </button>
          </div>

          {/* Hero Start Trip Button */}
          <button
            type="button"
            onClick={() => {
              playSfx('mapOpen', 0.4);
              setPhase('guess');
            }}
            className="mt-btn mt-btn-emerald w-full py-3 font-display text-base uppercase tracking-wide"
          >
            <span>{t('intro.start', { count: total })}</span>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </CentreCabinet>
      )}

      {/* ── Summary Celebration Case ── */}
      {style && phase === 'summary' && result && (
        <CentreCabinet>
          <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-[#d9a036] bg-gradient-to-b from-[#172540] via-[#1f3b5c] to-[#0f3432] px-4 py-4 text-center text-white shadow-md">
            <div className="flex items-center justify-center gap-3">
              <img src={MAI_CHIBI.cheer} alt="" aria-hidden="true" className="mt-mai-bob h-16 w-16 object-contain" />
              <TripWaxSealSvg size={58} />
            </div>
            <h2 className="font-display text-xl font-black tracking-wide text-amber-200">
              {t('summary.title')}
            </h2>
            <p className="rounded-full border border-amber-300/60 bg-black/35 px-3.5 py-1 font-display text-sm font-extrabold text-amber-100">
              ★ {t('summary.stars', { stars: result.stars, max: result.maxStars })}
            </p>
          </div>

          <ul className="flex flex-col gap-1.5">
            {result.rounds.map((r) => (
              <li
                key={`${r.kind}:${r.ref}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#cfa766] bg-[#fffef8] px-3 py-1.5 text-sm shadow-sm"
              >
                <span className="flex min-w-0 items-center gap-2 font-extrabold text-[#2c1706]">
                  <CategoryEmblemSvg kind={r.kind} size={20} />
                  <span className="truncate">{name(r)}</span>
                </span>
                <Stars count={r.stars} size={18} label={t('stars', { count: r.stars })} />
              </li>
            ))}
          </ul>

          {result.xpAwarded > 0 ? (
            <p
              role="status"
              className="mt-star-pop flex items-center justify-center gap-4 rounded-xl border-2 border-[#78350f] bg-gradient-to-r from-[#fef08a] via-[#facc15] to-[#f59e0b] px-3 py-2 font-display text-sm font-black text-[#451a03] shadow"
            >
              <span>★ +{result.xpAwarded} XP</span>
              {result.coinsAwarded > 0 && (
                <span className="inline-flex items-center gap-1">
                  <GameIcon name="pawCoin" size={20} />+{result.coinsAwarded}
                </span>
              )}
            </p>
          ) : (
            <p className="text-center text-xs font-bold text-[#653e14]">
              {result.rewardCapped ? t('summary.capped') : t('summary.noStars')}
            </p>
          )}

          <BrassMemoryTube
            value={result.overview.remembered}
            max={result.overview.learned}
            label={t('memory', { remembered: result.overview.remembered, learned: result.overview.learned })}
          />

          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={onClose} className="mt-btn mt-btn-parchment">
              {t('summary.back')}
            </button>
            <button type="button" onClick={() => void loadDeck()} className="mt-btn mt-btn-emerald">
              <span>{t('summary.again')}</span>
              <ChevronRight size={17} aria-hidden="true" />
            </button>
          </div>
        </CentreCabinet>
      )}

      {/* ── In-Game Field Dispatch Card (Guess & Reveal Phases) ── */}
      {style && playing && card && (
        <aside
          key={round}
          className="pointer-events-auto absolute inset-x-2 bottom-2 z-10 max-h-[47vh] md:inset-x-auto md:bottom-auto md:left-4 md:top-20 md:max-h-[calc(100vh-6rem)] md:w-[372px]"
        >
          <div className="mt-cabinet mt-cabinet-enter flex max-h-[47vh] flex-col md:max-h-[calc(100vh-6rem)]">
            <TripCabinetFrame accent={KIND_ACCENT[card.kind]} />

            {/* Card Header Nameplate */}
            <div className="relative z-[2] mb-2 flex items-center justify-between gap-2">
              <div className="mt-nameplate">
                <CategoryEmblemSvg kind={card.kind} size={22} />
                <span className="font-display text-xs font-black uppercase tracking-wider">
                  {t(`kind.${card.kind}`)}
                </span>
              </div>
              {card.lastStars === null ? (
                <span className="rounded-full border border-sky-700 bg-sky-600 px-2.5 py-0.5 font-display text-xs font-extrabold text-white shadow-sm">
                  {t('round.new')}
                </span>
              ) : (
                <Stars count={card.lastStars} size={18} label={t('round.last', { count: card.lastStars })} />
              )}
            </div>

            {/* Scrollable Inner Card Body */}
            <div className="relative z-[2] flex flex-col gap-2.5 overflow-y-auto overflow-x-hidden pr-0.5">
              {card.imageUrl && (
                <figure>
                  <div className="relative h-24 w-full overflow-hidden rounded-xl border-2 border-[#a8742a] bg-[#1e120a] shadow-inner md:h-40">
                    <img src={card.imageUrl} alt={name(card)} className="h-full w-full object-cover" />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/25"
                    />
                  </div>
                  {card.imageLicense && (
                    <figcaption className="mt-0.5 px-1 text-[11px] font-medium leading-snug text-[#653e14]">
                      <a
                        href={card.imagePageUrl ?? undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-2 hover:underline"
                      >
                        {card.imageArtist
                          ? t('photoCredit', { artist: card.imageArtist, license: card.imageLicense })
                          : t('photoCreditNoArtist', { license: card.imageLicense })}
                      </a>
                    </figcaption>
                  )}
                </figure>
              )}

              <div className="px-0.5">
                {phase === 'guess' && (
                  <p className="font-display text-xs font-black uppercase tracking-widest text-[#8a4d0e]">
                    {t('round.find')}
                  </p>
                )}
                <h2 className="font-display text-xl font-extrabold leading-tight text-[#2c1706]">
                  {name(card)}
                </h2>
                {card.kind === 'PROVINCE' && card.finds !== null && (
                  <p className="mt-0.5 text-xs font-bold text-[#653e14]">
                    {t('round.finds', { count: card.finds })}
                  </p>
                )}
              </div>

              {phase === 'guess' && (
                <>
                  {/* Pin Status Strip */}
                  <p
                    role="status"
                    className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-sm font-extrabold transition ${
                      pin
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                        : 'border-[#c49752] bg-[#fffef8] text-[#451a03]'
                    }`}
                  >
                    <CompassHintSvg size={20} />
                    <span>
                      {choices.length > 0
                        ? chosenIndex >= 0
                          ? t('round.pinChosen', { n: chosenIndex + 1 })
                          : t('round.pickPin')
                        : pin
                          ? t('round.pinDropped')
                          : t('round.tapMap')}
                    </span>
                  </p>

                  {/* Easy Mode 3-Pin Keyboard/Tap Controls */}
                  {choices.length > 0 && (
                    <div className="grid grid-cols-3 gap-2" role="group" aria-label={t('round.pickPin')}>
                      {choices.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          aria-pressed={chosenIndex === i}
                          onClick={() => pickChoice(i)}
                          className={`mt-btn !min-h-[42px] !px-2 text-xs ${
                            chosenIndex === i ? 'mt-btn-amber' : 'mt-btn-cobalt'
                          }`}
                        >
                          {t('round.pinN', { n: i + 1 })}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Hint + Guess Primary Action Row */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={hintUsed || busy}
                      onClick={takeHint}
                      title={t('round.hintCost')}
                      className="mt-btn mt-btn-amber"
                    >
                      <CompassHintSvg size={18} />
                      <span>{t('round.hint')}</span>
                    </button>
                    <button
                      type="button"
                      disabled={!pin || busy}
                      onClick={() => void submitGuess()}
                      className="mt-btn mt-btn-emerald"
                    >
                      {busy && <Loader2 size={16} aria-hidden="true" className="animate-spin" />}
                      <span>{t('round.guess')}</span>
                    </button>
                  </div>

                  {hintUsed ? (
                    <div className="mt-parchment flex items-start gap-2 text-sm leading-snug text-[#2c1706]">
                      <img src={MAI_CHIBI.amazed} alt="" aria-hidden="true" className="h-9 w-9 shrink-0 object-contain" />
                      <p>
                        <span className="font-black text-[#92400e]">{t('round.hintLabel')} </span>
                        {clue ?? t('round.hintLookHere')}
                      </p>
                    </div>
                  ) : (
                    <p className="px-0.5 text-xs font-semibold text-[#653e14]">{t('round.hintCost')}</p>
                  )}
                </>
              )}

              {(phase === 'reveal' || phase === 'saving') && reveal && (
                <>
                  {/* Reactive Mai & Star Reveal Box */}
                  <div
                    role="status"
                    className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-[#c9912c] bg-gradient-to-b from-[#172540] to-[#11363a] px-3 py-3 text-center text-white shadow-inner"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={MAI_CHIBI[revealMaiMood]}
                        alt=""
                        aria-hidden="true"
                        className="mt-mai-hop h-12 w-12 shrink-0 object-contain"
                      />
                      <Stars count={reveal.stars} size={30} label={t('stars', { count: reveal.stars })} />
                    </div>
                    <p className="font-display text-base font-black text-amber-200">
                      {t(`reveal.msg${reveal.stars}`)}
                    </p>
                    <span className="rounded-full border border-amber-300/60 bg-black/40 px-3 py-0.5 text-xs font-extrabold text-amber-100">
                      {reveal.inside ? t('reveal.inside') : t('reveal.km', { km: km(reveal.distanceKm) })}
                    </span>
                  </div>

                  {(fact || (reveal.kind === 'PROVINCE' && card.finds)) && (
                    <div className="mt-parchment text-sm leading-snug text-[#2c1706]">
                      <span className="font-black text-[#92400e]">{t('reveal.remember')} </span>
                      {fact ?? t('round.finds', { count: card.finds ?? 0 })}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={phase === 'saving'}
                    onClick={() => void next()}
                    className="mt-btn mt-btn-emerald w-full py-2.5 font-display text-base uppercase tracking-wide"
                  >
                    {phase === 'saving' && <Loader2 size={17} aria-hidden="true" className="animate-spin" />}
                    <span>{round + 1 < total ? t('reveal.next') : t('reveal.results')}</span>
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}

/** Centred Mahogany & Riveted Brass Explorer Dispatch Case modal. */
function CentreCabinet({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="relative z-10 m-auto max-h-[calc(100vh-5rem)] w-full max-w-[448px] overflow-y-auto px-3 pb-4">
      <div className="mt-cabinet mt-cabinet-enter">
        <TripCabinetFrame />
        <div className="relative z-[2] flex flex-col gap-2.5">
          {title && (
            <div className="mt-nameplate self-start">
              <MiniCompassGlobeSvg size={22} />
              <h2 className="font-display text-sm font-black uppercase tracking-wider">{title}</h2>
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
