/** The shape of a lesson: its visual, questions, globe tour and map link. */

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type LessonVisual =
  | 'geology-around'
  | 'earth-layers'
  | 'plate-boundaries'
  | 'volcano-lab'
  | 'quake-lab'
  | 'rock-types'
  | 'rock-cycle'
  | 'wind-lab'
  | 'water-cycle'
  | 'temperature-lab'
  | 'zone-walk'
  | 'mountain-climb'
  | 'ice-lab'
  | 'landform-steps'
  | 'mineral-lab'
  | 'climate-chart'
  | 'delta-warming'
  | 'mekong-seasons'
  | 'sea-zones'
  | 'map-grid'
  | 'earth-spin'
  | 'orbit-seasons'
  | 'weathering-lab'
  | 'landform-types'
  | 'fossil-dig'
  | 'river-system'
  | 'ocean-motion'
  | 'soil-profile'
  | 'rainforest-layers'
  | 'desert-day'
  | 'forest-kinds'
  | 'power-mix';

/** Multiple choice, true/false and scenario questions: pick one option. */
export interface ChoiceQuestion {
  id: string;
  kind: 'choice';
  options: string[];
  answer: string;
}

/** Match each item to one of the choices. */
export interface MatchQuestion {
  id: string;
  kind: 'match';
  pairs: { item: string; answer: string }[];
  choices: string[];
}

/** Put the steps in order (listed here in the right order; shown shuffled). */
export interface OrderQuestion {
  id: string;
  kind: 'order';
  steps: string[];
}

/**
 * Answer by tapping the 3D globe: right if the tap is within `radiusKm` of any target, or (for a
 * line like the equator) between the `latBand` latitudes. `view` is where the globe flies first.
 */
export interface MapQuestion {
  id: string;
  kind: 'map';
  view: { lng: number; lat: number; zoom: number };
  targets?: { lng: number; lat: number }[];
  radiusKm?: number;
  latBand?: [number, number];
  layer?: GlobeLayer;
}

/** A data layer the globe shows during a tour stop or map question (credit shown with it). */
export type GlobeLayer = 'plates';

export type Question = ChoiceQuestion | MatchQuestion | OrderQuestion | MapQuestion;

/**
 * One stop on a lesson's globe tour ("Take the tour"). Its title and story are in learn.json under
 * lessons.<lesson id>.tour.<stop id>; every stop is also a lesson pin on the globe.
 */
export interface TourStop {
  id: string;
  lng: number;
  lat: number;
  zoom: number;
  /** Camera tilt and turn for a 3D look at mountains and coasts. */
  pitch?: number;
  bearing?: number;
  /** A globe weather layer to show at this stop. */
  weather?: 'wind' | 'precipitation' | 'temp';
  layer?: GlobeLayer;
}

/** A place on the globe the lesson points to ("Explore on the map"). */
export interface MapTarget {
  /** A hidden wonder there (it sparkles from zoom 6), if any. */
  wonder?: string;
  lng: number;
  lat: number;
  zoom: number;
  /** A globe weather layer to switch on there (the player can then tap the map for a weather card). */
  weather?: 'wind' | 'precipitation' | 'temp';
}

/** The Learn panel's chapters, in order. */
export const LESSON_MODULES = [
  'earth-basics',
  'map-earth',
  'restless-earth',
  'shaping-land',
  'rocks-minerals',
  'weather-climate',
  'water-life',
  'world-nature',
  'vietnam-nature',
  'deltas-sea',
] as const;

export type LessonModule = (typeof LESSON_MODULES)[number];

export interface Lesson {
  id: string;
  module: LessonModule;
  icon: string;
  grade: string;
  difficulty: Difficulty;
  minutes: number;
  xp: number;
  concepts: string[];
  /** Has an optional "Go deeper" box in the explore step. */
  deeper: boolean;
  visual: LessonVisual;
  terms: string[];
  questions: Question[];
  /** The last, harder question (counted like the others). */
  challenge: Question;
  map: MapTarget;
  /** The globe tour (and lesson pins). */
  tour: TourStop[];
}

/** Options of a true-or-false question. */
export const TF = ['true', 'false'];
