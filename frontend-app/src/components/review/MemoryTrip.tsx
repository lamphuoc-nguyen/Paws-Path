import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import Map, { AttributionControl, Layer, Marker, Source, type MapLayerMouseEvent, type MapRef } from 'react-map-gl/maplibre';
import type { FeatureCollection } from 'geojson';
import type { LngLatBoundsLike, PaddingOptions, StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useTranslation } from 'react-i18next';

import GamePanel, { GameWell } from '../HUD/skin/GamePanel';
import GameButton from '../HUD/skin/GameButton';
import GameIcon from '../HUD/skin/GameIcon';
import GameIconButton from '../HUD/skin/GameIconButton';
import SkinFrame from '../HUD/skin/SkinFrame';
import MemoryMeter from './MemoryMeter';
import { ResultMedal, ResultRibbon } from './ResultRibbons';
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
import { playSfx } from '../../utils/uiSound';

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
    ? { top: 90, left: 400, right: 40, bottom: 40 }
    : { top: 80, left: 20, right: 20, bottom: Math.round(window.innerHeight * 0.45) };
}

function Stars({ count, size = 28, label }: { count: number; size?: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="inline-flex items-center gap-0.5">
      {[0, 1, 2].map((i) => (
        <GameIcon key={i} name="star" size={size} className={i < count ? 'motion-safe:animate-pop-in' : 'opacity-25 grayscale'} />
      ))}
    </span>
  );
}

/**
 * Memory Trip: a "where was it?" map game for kids. Each round shows a place the player already
 * found (a landmark photo, a wonder, or an explored province) and they drop a pin where they
 * think it is. The server picks places that need reviewing and scores every guess.
 */
export default function MemoryTrip({ open, onClose, onExplore, onProgress }: Props) {
  const { t, i18n } = useTranslation('review');
  const lang = i18n.language;
  const toast = useToast();
  const mapRef = useRef<MapRef>(null);
  const { style, fallback: freeMap } = useTripMapStyle(open);

  const [phase, setPhase] = useState<Phase>('loading');
  const [deck, setDeck] = useState<ReviewDeck | null>(null);
  const [round, setRound] = useState(0);
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reveal, setReveal] = useState<ReviewReveal | null>(null);
  const [guesses, setGuesses] = useState<ReviewGuess[]>([]);
  const [result, setResult] = useState<ReviewFinishResult | null>(null);
  // Province outlines (no names) by country slug, for the province rounds.
  const [outlines, setOutlines] = useState<Record<string, FeatureCollection>>({});
  const [easy, setEasy] = useState(readEasy);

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
    const next = !easy;
    setEasy(next); // loadDeck changes with it, so the deck reloads with (or without) pins
    try {
      localStorage.setItem(EASY_KEY, next ? '1' : '0');
    } catch {
      // preference only
    }
  };
  const choices = easy && card ? card.choices : [];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) void loadDeck();
  }, [open, loadDeck]);

  // Load each country's outlines once, for every country the deck's province cards are in.
  const outlineCountries = [...new Set((deck?.cards ?? []).filter((c) => c.scope !== 'WORLD').map((c) => c.country ?? VIETNAM_SLUG))].join(',');
  // Slugs already asked for, so a country arriving doesn't re-request the ones still loading.
  const requestedOutlines = useRef(new Set<string>());
  useEffect(() => {
    if (!open || !outlineCountries) return;
    for (const slug of outlineCountries.split(',')) {
      if (requestedOutlines.current.has(slug)) continue;
      requestedOutlines.current.add(slug);
      earthService.getProvincesGeoJson(slug)
        .then((data: FeatureCollection) => setOutlines((all) => ({ ...all, [slug]: data })))
        .catch((err) => {
          requestedOutlines.current.delete(slug); // the next deck tries again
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
      // Extra room so pins near the edge stay easy to tap.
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
    // Easy mode: the kid picks one of the pins instead of tapping anywhere.
    if (phase !== 'guess' || easy) return;
    const p = e.lngLat.wrap();
    setPin({ lat: p.lat, lng: p.lng });
    playSfx('pop', 0.35);
  }, [phase, easy]);

  const pickChoice = (i: number) => {
    const c = choices[i];
    if (!c || phase !== 'guess') return;
    setPin({ lat: c.latitude, lng: c.longitude });
    playSfx('pop', 0.35);
  };
  const chosenIndex = pin ? choices.findIndex((c) => c.latitude === pin.lat && c.longitude === pin.lng) : -1;

  const takeHint = () => {
    if (!card) return;
    setHintUsed(true);
    playSfx('whoosh', 0.4);
    // fitBounds (unlike flyTo) doesn't keep its padding on the map, which would break later fits.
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

  return (
    <div role="dialog" aria-modal="true" aria-label={t('title')} className="fixed inset-0 z-50 flex flex-col bg-[#4cc3ff] font-sans text-[#2b2f45]">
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
            {/* MapTiler's credit is on by default; the free fallback needs its own (OpenFreeMap / OSM). */}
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
                <Layer id="trip-province-lines" type="line" paint={{ 'line-color': '#3f6b2a', 'line-width': 1, 'line-opacity': 0.6 }} />
              </Source>
            )}
            {answerLine && (
              <Source id="trip-answer-line" type="geojson" data={answerLine}>
                <Layer id="trip-answer-line" type="line" paint={{ 'line-color': '#1b2440', 'line-width': 3, 'line-dasharray': [2, 1.5] }} />
              </Source>
            )}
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
                  className={`flex h-11 w-11 items-center justify-center rounded-full border-4 text-lg font-black shadow-lg transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                    chosenIndex === i ? 'scale-110 border-white bg-[#ef4444] text-white' : 'border-[#ef4444] bg-white text-[#ef4444]'
                  }`}
                >
                  {i + 1}
                </button>
              </Marker>
            ))}
            {playing && pin && !(phase === 'guess' && choices.length > 0) && (
              <Marker longitude={pin.lng} latitude={pin.lat} anchor="bottom">
                <GameIcon name="pin" size={44} className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.4)]" />
              </Marker>
            )}
            {playing && reveal && (
              <Marker longitude={reveal.longitude} latitude={reveal.latitude} anchor="center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/80 ring-4 ring-[#facc15] motion-safe:animate-pop-in">
                  <GameIcon name="star" size={36} className="motion-safe:animate-twinkle" />
                </span>
              </Marker>
            )}
          </Map>
        )}
      </div>

      {/* ── Top bar ── */}
      <div className="pointer-events-none relative z-10 flex items-start justify-between gap-2 p-2 sm:p-4">
        <SkinFrame skin="field" className="pointer-events-auto flex items-center gap-2 px-3 py-1.5">
          <GameIcon name="planet" size={26} />
          <span className="text-sm font-black uppercase tracking-wide sm:text-base">{t('title')}</span>
          {playing && (
            <span className="ml-1 rounded-full bg-[#2b2f45] px-2 py-0.5 text-xs font-black text-white tabular-nums">
              {t('round.label', { n: round + 1, total })}
            </span>
          )}
        </SkinFrame>
        <GameIconButton label={t('close')} sprite="close" onClick={onClose} className="pointer-events-auto" />
      </div>

      {/* ── Centre screens: loading / error / locked / intro / summary ── */}
      {(phase === 'loading' || phase === 'error' || !style) && (
        <div className="relative z-10 m-auto">
          <GameWell className="px-4 py-3 text-sm font-bold">
            {phase === 'error' ? (
              <span className="flex flex-col items-center gap-2">
                {t('loadError')}
                <GameButton size="sm" color="blue" onClick={() => void loadDeck()}>{t('retry')}</GameButton>
              </span>
            ) : (
              <span role="status">{t('loading')}</span>
            )}
          </GameWell>
        </div>
      )}

      {style && phase === 'locked' && deck && (
        <CentrePanel title={t('locked.title')}>
          <p className="text-sm leading-snug">
            {t('locked.body', { min: deck.overview.minPlaces, count: deck.overview.learned })}
          </p>
          <MemoryMeter value={deck.overview.learned} max={deck.overview.minPlaces} label={t('locked.progress', { count: deck.overview.learned, min: deck.overview.minPlaces })} />
          <GameButton color="green" size="lg" className="w-full" onClick={onExplore}>{t('locked.explore')}</GameButton>
        </CentrePanel>
      )}

      {style && phase === 'intro' && deck && (
        <CentrePanel title={t('intro.title')}>
          <p className="text-sm leading-snug">{t('intro.lead')}</p>
          <GameWell className="flex flex-col gap-1 px-3 py-2 text-sm">
            <span className="font-black">{t('intro.found', { count: deck.overview.learned })}</span>
            <span className="text-xs text-[#4a4f68]">
              {[
                t('intro.landmarks', { count: deck.overview.landmarks }),
                t('intro.wonders', { count: deck.overview.wonders }),
                t('intro.provinces', { count: deck.overview.provinces }),
              ].join(' · ')}
            </span>
          </GameWell>
          <MemoryMeter
            value={deck.overview.remembered}
            max={deck.overview.learned}
            label={t('memory', { remembered: deck.overview.remembered, learned: deck.overview.learned })}
          />
          <p className="text-xs font-semibold text-[#4a4f68]">
            {deck.overview.rewardedTripsLeft > 0
              ? t('intro.rewardsLeft', { count: deck.overview.rewardedTripsLeft })
              : t('intro.practice')}
          </p>
          <GameButton
            color={easy ? 'green' : 'grey'}
            aria-pressed={easy}
            onClick={toggleEasy}
            className="w-full !normal-case !tracking-normal"
          >
            {t('easy.toggle')}: {easy ? t('easy.on') : t('easy.off')}
          </GameButton>
          <p className="-mt-1 text-[11px] text-[#4a4f68]">{t('easy.help')}</p>
          <GameButton color="green" size="lg" className="w-full" onClick={() => { playSfx('mapOpen', 0.4); setPhase('guess'); }}>
            {t('intro.start', { count: total })}
          </GameButton>
        </CentrePanel>
      )}

      {style && phase === 'summary' && result && (
        <CentrePanel banner={<ResultRibbon title={t('summary.title')} color="blue" />}>
          <ResultMedal
            score={result.stars}
            max={result.maxStars}
            label={t('summary.stars', { stars: result.stars, max: result.maxStars })}
          />
          <ul className="flex flex-col gap-1">
            {result.rounds.map((r) => (
              <GameWell as="li" key={`${r.kind}:${r.ref}`} className="flex items-center justify-between gap-2 px-3 py-1.5 text-sm">
                <span className="min-w-0 truncate font-bold">{name(r)}</span>
                <Stars count={r.stars} size={18} label={t('stars', { count: r.stars })} />
              </GameWell>
            ))}
          </ul>
          {result.xpAwarded > 0 ? (
            <p role="status" className="flex items-center justify-center gap-3 rounded-lg bg-gradient-to-r from-[#fde047] to-[#f59e0b] px-3 py-2 text-sm font-black text-[#4a2c00]">
              <span>+{result.xpAwarded} XP</span>
              {result.coinsAwarded > 0 && (
                <span className="inline-flex items-center gap-1"><GameIcon name="pawCoin" size={20} />+{result.coinsAwarded}</span>
              )}
            </p>
          ) : (
            <p className="text-center text-xs font-semibold text-[#4a4f68]">
              {result.rewardCapped ? t('summary.capped') : t('summary.noStars')}
            </p>
          )}
          <MemoryMeter
            value={result.overview.remembered}
            max={result.overview.learned}
            label={t('memory', { remembered: result.overview.remembered, learned: result.overview.learned })}
          />
          <div className="grid grid-cols-2 gap-2">
            <GameButton color="grey" onClick={onClose}>{t('summary.back')}</GameButton>
            <GameButton color="green" onClick={() => void loadDeck()}>{t('summary.again')}</GameButton>
          </div>
        </CentrePanel>
      )}

      {/* ── Question / answer card ── */}
      {style && playing && card && (
        <GamePanel
          key={round /* a new round starts scrolled to the top */}
          as="aside"
          title={t(`kind.${card.kind}`)}
          headerColor={phase === 'guess' ? 'blue' : reveal && reveal.stars >= 2 ? 'green' : 'yellow'}
          headerExtra={card.lastStars === null
            ? <span className="rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-black normal-case text-[#1f6fd1]">{t('round.new')}</span>
            : <Stars count={card.lastStars} size={16} label={t('round.last', { count: card.lastStars })} />}
          className="pointer-events-auto absolute inset-x-2 bottom-2 z-10 max-h-[45vh] overflow-y-auto overflow-x-hidden md:inset-x-auto md:bottom-auto md:left-4 md:top-20 md:max-h-[calc(100vh-6rem)] md:w-[360px]"
          bodyClassName="flex flex-col gap-2"
        >
          {card.imageUrl && (
            <figure>
              <SkinFrame skin="portrait" className="h-24 w-full overflow-hidden bg-[#2b2f45] md:h-40">
                <img src={card.imageUrl} alt={name(card)} className="h-full w-full object-cover" />
              </SkinFrame>
              {card.imageLicense && (
                <figcaption className="mt-0.5 px-1 text-[11px] leading-snug text-[#4a4f68]">
                  <a href={card.imagePageUrl ?? undefined} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                    {card.imageArtist
                      ? t('photoCredit', { artist: card.imageArtist, license: card.imageLicense })
                      : t('photoCreditNoArtist', { license: card.imageLicense })}
                  </a>
                </figcaption>
              )}
            </figure>
          )}

          <div className="px-1">
            {phase === 'guess' && <p className="text-xs font-black uppercase tracking-widest text-[#4a4f68]">{t('round.find')}</p>}
            <h2 className="text-xl font-black leading-tight">{name(card)}</h2>
            {card.kind === 'PROVINCE' && card.finds !== null && (
              <p className="text-xs font-semibold text-[#4a4f68]">{t('round.finds', { count: card.finds })}</p>
            )}
          </div>

          {phase === 'guess' && (
            <>
              <p className="flex items-center gap-1.5 px-1 text-sm font-bold" role="status">
                <GameIcon name="pin" size={20} />
                {choices.length > 0
                  ? (chosenIndex >= 0 ? t('round.pinChosen', { n: chosenIndex + 1 }) : t('round.pickPin'))
                  : pin ? t('round.pinDropped') : t('round.tapMap')}
              </p>
              {choices.length > 0 && (
                // The same three pins as buttons: big targets that also work with a keyboard.
                <div className="grid grid-cols-3 gap-2" role="group" aria-label={t('round.pickPin')}>
                  {choices.map((_, i) => (
                    <GameButton key={i} color={chosenIndex === i ? 'yellow' : 'blue'} aria-pressed={chosenIndex === i} onClick={() => pickChoice(i)}>
                      {t('round.pinN', { n: i + 1 })}
                    </GameButton>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <GameButton color="yellow" disabled={hintUsed || busy} onClick={takeHint} title={t('round.hintCost')}>
                  {t('round.hint')}
                </GameButton>
                <GameButton color="green" disabled={!pin} loading={busy} onClick={() => void submitGuess()}>
                  {t('round.guess')}
                </GameButton>
              </div>
              {hintUsed ? (
                <GameWell className="px-3 py-2 text-sm leading-snug motion-safe:animate-pop-in">
                  <span className="font-black">{t('round.hintLabel')} </span>
                  {clue ?? t('round.hintLookHere')}
                </GameWell>
              ) : (
                <p className="px-1 text-[11px] text-[#4a4f68]">{t('round.hintCost')}</p>
              )}
            </>
          )}

          {(phase === 'reveal' || phase === 'saving') && reveal && (
            <>
              <div className="flex flex-col items-center gap-1 text-center" role="status">
                <Stars count={reveal.stars} size={34} label={t('stars', { count: reveal.stars })} />
                <p className="text-lg font-black">{t(`reveal.msg${reveal.stars}`)}</p>
                <p className="text-sm font-bold text-[#4a4f68]">
                  {reveal.inside ? t('reveal.inside') : t('reveal.km', { km: km(reveal.distanceKm) })}
                </p>
              </div>
              {(fact || (reveal.kind === 'PROVINCE' && card.finds)) && (
                <GameWell className="px-3 py-2 text-sm leading-snug">
                  <span className="font-black">{t('reveal.remember')} </span>
                  {fact ?? t('round.finds', { count: card.finds ?? 0 })}
                </GameWell>
              )}
              <GameButton color="green" size="lg" className="w-full" loading={phase === 'saving'} onClick={() => void next()}>
                {round + 1 < total ? t('reveal.next') : t('reveal.results')}
              </GameButton>
            </>
          )}
        </GamePanel>
      )}
    </div>
  );
}

/** A centred panel with a title bar, or with a ribbon banner over its top edge instead. */
function CentrePanel({ title, banner, children }: { title?: string; banner?: ReactNode; children: ReactNode }) {
  return (
    <div className="relative z-10 m-auto w-full max-w-md overflow-y-auto px-4 pb-4">
      {banner}
      <GamePanel title={title} headerColor="yellow" bodyClassName={`flex flex-col gap-3 ${banner ? 'pt-6' : ''}`} className="motion-safe:animate-pop-in">
        {children}
      </GamePanel>
    </div>
  );
}

