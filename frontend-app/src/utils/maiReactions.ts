import type { LivingCritterKind } from '../components/MapLayers/LivingGlobeLayer';
import type { MapVariant } from '../components/HUD/StyleSwitcher';
import type { WeatherLayer } from '../hooks/useWeather';

export type SpaceReactionTarget =
  | 'moon'
  | 'moonSuper'
  | 'saturn'
  | 'saturnParty'
  | 'wish'
  | 'rocket'
  | 'paw';

export type MaiEvent =
  | { type: 'country'; iso: string; name: string }
  | { type: 'province'; name: string }
  | { type: 'landmark'; name: string }
  | { type: 'wonder'; name: string; newlyFound?: boolean }
  | { type: 'critter'; kind: LivingCritterKind }
  | { type: 'space'; target: SpaceReactionTarget }
  | { type: 'weatherLayer'; layer: WeatherLayer }
  | { type: 'weatherProbe'; tempC?: number | null; windKmh?: number | null; rainMm?: number | null; place?: string }
  | { type: 'mapStyle'; variant: MapVariant }
  | { type: 'stamp'; name: string }
  | { type: 'shopBuy'; itemName?: string }
  | { type: 'levelUp'; level: number }
  | { type: 'globeIdle' }
  | { type: 'guessCountry'; iso: string; name: string; lng: number; lat: number };

type MaiEventListener = (event: MaiEvent) => void;

const listeners = new Set<MaiEventListener>();

/** True while Mai's "Find This Country!" globe mini-game is waiting for a country click. */
let countryGameActive = false;

export function setMaiCountryGameActive(active: boolean): void {
  countryGameActive = active;
}

export function isMaiCountryGameActive(): boolean {
  return countryGameActive;
}

export function emitMaiEvent(event: MaiEvent): void {
  if (listeners.size === 0) return;
  for (const fn of listeners) {
    fn(event);
  }
}

export function subscribeMaiEvents(listener: MaiEventListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
