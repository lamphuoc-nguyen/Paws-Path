/**
 * Earth-science lessons in the Learn panel (grades 6-9): geology, then weather and climate. This file holds each lesson's structure and
 * answer keys; every word the player reads is in i18n/locales/{en,vi}/learn.json under
 * `lessons.<id>`. Lesson ids are stored by the server (user_lessons, LessonService.LESSONS), so
 * keep them stable and add new ones on both sides.
 *
 * Lesson flow (one step per screen): start (hook + what you'll learn) → explore (short concept
 * cards, optional "go deeper") → see (an interactive visual) → real world (a place, a fact, a map
 * link) → check (quick questions and a challenge) → reward.
 *
 * Text can mark glossary words as [[term-id]] or [[term-id|shown words]]; see `terms` in learn.json.
 */

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type LessonVisual = 'geology-around' | 'earth-layers' | 'rock-types' | 'rock-cycle' | 'wind-lab' | 'water-cycle' | 'temperature-lab';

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

export type Question = ChoiceQuestion | MatchQuestion | OrderQuestion;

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

export interface Lesson {
  id: string;
  module: string;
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
}

const TF = ['true', 'false'];

export const LESSONS: Lesson[] = [
  {
    id: 'what-is-geology',
    module: 'earth-basics',
    icon: '🔎',
    grade: '6',
    difficulty: 'beginner',
    minutes: 6,
    xp: 40,
    concepts: ['meaning', 'jobs', 'everyday'],
    deeper: true,
    visual: 'geology-around',
    terms: ['geology', 'geologist', 'rock', 'mineral'],
    questions: [
      { id: 'meaning', kind: 'choice', options: ['earth', 'life', 'stars', 'weather'], answer: 'earth' },
      { id: 'onlyRocks', kind: 'choice', options: TF, answer: 'false' },
      { id: 'building', kind: 'choice', options: ['ground', 'paint', 'birds', 'forecast'], answer: 'ground' },
      {
        id: 'madeFrom',
        kind: 'match',
        pairs: [
          { item: 'glass', answer: 'sand' },
          { item: 'cement', answer: 'limestone' },
          { item: 'pencil', answer: 'graphite' },
        ],
        choices: ['sand', 'limestone', 'graphite'],
      },
    ],
    challenge: { id: 'oldest', kind: 'choice', options: ['bottom', 'top', 'middle', 'same'], answer: 'bottom' },
    map: { wonder: 'GRAND_CANYON', lng: -112.1129, lat: 36.1069, zoom: 7 },
  },
  {
    id: 'earth-layers',
    module: 'earth-basics',
    icon: '🌍',
    grade: '6',
    difficulty: 'beginner',
    minutes: 8,
    xp: 40,
    concepts: ['four', 'deeper', 'plates'],
    deeper: true,
    visual: 'earth-layers',
    terms: ['crust', 'mantle', 'outer-core', 'inner-core', 'lithosphere', 'asthenosphere', 'tectonic-plate', 'seismic-wave'],
    questions: [
      { id: 'thinnest', kind: 'choice', options: ['crust', 'mantle', 'outer', 'inner'], answer: 'crust' },
      { id: 'liquid', kind: 'choice', options: ['outer', 'inner', 'crust', 'mantle'], answer: 'outer' },
      { id: 'mantleLava', kind: 'choice', options: TF, answer: 'false' },
      { id: 'order', kind: 'order', steps: ['crust', 'mantle', 'outer', 'inner'] },
    ],
    challenge: { id: 'solidCore', kind: 'choice', options: ['pressure', 'ice', 'cooler', 'rock'], answer: 'pressure' },
    map: { wonder: 'EVEREST', lng: 86.925, lat: 27.9881, zoom: 7 },
  },
  {
    id: 'rock-types',
    module: 'rocks-minerals',
    icon: '🪨',
    grade: '6-7',
    difficulty: 'intermediate',
    minutes: 10,
    xp: 40,
    concepts: ['igneous', 'sedimentary', 'metamorphic'],
    deeper: true,
    visual: 'rock-types',
    terms: ['igneous', 'sedimentary', 'metamorphic', 'magma', 'lava', 'sediment', 'crystal', 'fossil'],
    questions: [
      { id: 'magmaCools', kind: 'choice', options: ['sedimentary', 'metamorphic', 'igneous', 'fossil'], answer: 'igneous' },
      {
        id: 'matchRocks',
        kind: 'match',
        pairs: [
          { item: 'granite', answer: 'igneous' },
          { item: 'sandstone', answer: 'sedimentary' },
          { item: 'marble', answer: 'metamorphic' },
        ],
        choices: ['igneous', 'sedimentary', 'metamorphic'],
      },
      { id: 'layers', kind: 'choice', options: ['igneous', 'sedimentary', 'metamorphic', 'mineral'], answer: 'sedimentary' },
      { id: 'marble', kind: 'choice', options: TF, answer: 'true' },
    ],
    challenge: { id: 'crystals', kind: 'choice', options: ['cooling', 'younger', 'squeezed', 'sea'], answer: 'cooling' },
    map: { wonder: 'HA_LONG_BAY', lng: 107.1839, lat: 20.9101, zoom: 7 },
  },
  {
    id: 'rock-cycle',
    module: 'rocks-minerals',
    icon: '♻️',
    grade: '7-8',
    difficulty: 'advanced',
    minutes: 10,
    xp: 40,
    concepts: ['recycle', 'processes', 'paths'],
    deeper: true,
    visual: 'rock-cycle',
    terms: ['rock-cycle', 'weathering', 'erosion', 'deposition', 'compaction', 'cementation', 'magma', 'sediment'],
    questions: [
      { id: 'sameOrder', kind: 'choice', options: TF, answer: 'false' },
      { id: 'sedimentToRock', kind: 'choice', options: ['compaction', 'melting', 'lava', 'erosion'], answer: 'compaction' },
      { id: 'journey', kind: 'order', steps: ['cool', 'weather', 'compact', 'heat'] },
      { id: 'uplift', kind: 'choice', options: ['sediment', 'magma', 'igneous', 'lava'], answer: 'sediment' },
    ],
    challenge: { id: 'energy', kind: 'choice', options: ['heatSun', 'moon', 'planes', 'lightning'], answer: 'heatSun' },
    map: { wonder: 'SON_DOONG', lng: 106.288, lat: 17.457, zoom: 7 },
  },
  {
    id: 'wind',
    module: 'weather-climate',
    icon: '🌬️',
    grade: '6',
    difficulty: 'intermediate',
    minutes: 10,
    xp: 40,
    concepts: ['what', 'types', 'measure'],
    deeper: true,
    visual: 'wind-lab',
    terms: ['wind', 'air-pressure', 'sea-breeze', 'land-breeze', 'monsoon', 'trade-winds', 'foehn', 'typhoon', 'anemometer', 'beaufort'],
    questions: [
      { id: 'direction', kind: 'choice', options: ['highLow', 'lowHigh', 'northSouth', 'seaMountain'], answer: 'highLow' },
      { id: 'northWind', kind: 'choice', options: TF, answer: 'false' },
      { id: 'beach', kind: 'choice', options: ['seaToLand', 'landToSea', 'up', 'none'], answer: 'seaToLand' },
      {
        id: 'tools',
        kind: 'match',
        pairs: [
          { item: 'anemometer', answer: 'speed' },
          { item: 'vane', answer: 'direction' },
          { item: 'beaufort', answer: 'strength' },
        ],
        choices: ['speed', 'direction', 'strength'],
      },
    ],
    challenge: { id: 'gioLao', kind: 'choice', options: ['mountains', 'desert', 'volcano', 'sea'], answer: 'mountains' },
    map: { lng: 105.9, lat: 18.3, zoom: 5, weather: 'wind' },
  },
  {
    id: 'rain',
    module: 'weather-climate',
    icon: '🌧️',
    grade: '6',
    difficulty: 'beginner',
    minutes: 10,
    xp: 40,
    concepts: ['cycle', 'why', 'when'],
    deeper: true,
    visual: 'water-cycle',
    terms: ['water-cycle', 'water-vapour', 'evaporation', 'condensation', 'precipitation', 'convection', 'rain-shadow', 'rain-gauge', 'humidity'],
    questions: [
      { id: 'cycleOrder', kind: 'order', steps: ['evaporation', 'condensation', 'precipitation', 'collection'] },
      { id: 'clouds', kind: 'choice', options: ['droplets', 'vapour', 'smoke', 'cotton'], answer: 'droplets' },
      { id: 'millimetre', kind: 'choice', options: TF, answer: 'true' },
      { id: 'mountain', kind: 'choice', options: ['windward', 'leeward', 'top', 'nowhere'], answer: 'windward' },
    ],
    challenge: { id: 'afternoon', kind: 'choice', options: ['heating', 'moon', 'coldest', 'mountains'], answer: 'heating' },
    map: { lng: 107.59, lat: 16.46, zoom: 5, weather: 'precipitation' },
  },
  {
    id: 'temperature',
    module: 'weather-climate',
    icon: '🌡️',
    grade: '6-7',
    difficulty: 'intermediate',
    minutes: 10,
    xp: 40,
    concepts: ['measure', 'why', 'when'],
    deeper: true,
    visual: 'temperature-lab',
    terms: ['temperature', 'thermometer', 'weather', 'climate', 'latitude', 'altitude', 'season'],
    questions: [
      { id: 'mountainTop', kind: 'choice', options: ['cooler', 'closerSun', 'ice', 'northWind'], answer: 'cooler' },
      { id: 'thousand', kind: 'choice', options: ['t24', 't36', 't30', 't0'], answer: 't24' },
      { id: 'weatherClimate', kind: 'choice', options: TF, answer: 'false' },
      { id: 'equator', kind: 'choice', options: ['direct', 'closer', 'volcanoes', 'noSun'], answer: 'direct' },
    ],
    challenge: { id: 'inland', kind: 'choice', options: ['inland', 'coast', 'same', 'neither'], answer: 'inland' },
    map: { lng: 106.2, lat: 16.2, zoom: 4.3, weather: 'temp' },
  },
];

export const LESSON_MODULES = ['earth-basics', 'rocks-minerals', 'weather-climate'] as const;

/** Topics on the way (shown as "coming soon" so players see where the curriculum goes). */
export const UPCOMING_TOPICS = ['plates', 'volcanoes', 'earthquakes', 'minerals', 'fossils', 'weathering', 'vietnam'] as const;

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);

/** Wonders that have a lesson about them (the wonder card offers "Learn about this"). */
export const LESSON_FOR_WONDER: Record<string, string> = Object.fromEntries(
  LESSONS.filter((l) => l.map.wonder).map((l) => [l.map.wonder as string, l.id])
);

/** Globe weather layers that have a lesson explaining them (the weather card offers it). */
export const LESSON_FOR_WEATHER: Record<string, string> = {
  wind: 'wind',
  precipitation: 'rain',
  clouds: 'rain',
  temp: 'temperature',
  // Wind blows from high to low pressure: the wind lesson explains the pressure map.
  pressure: 'wind',
};

/** Rock samples in the rock-types explorer (sprites in /images/rocks; text in learn.json `rocks`). */
export const ROCKS = {
  igneous: ['granite', 'basalt', 'obsidian', 'pumice'],
  sedimentary: ['sandstone', 'limestone', 'shale', 'conglomerate'],
  metamorphic: ['marble', 'slate', 'gneiss', 'quartzite'],
} as const;

export type RockFamily = keyof typeof ROCKS;

/** Every glossary word, in the order the word bank lists them. */
export const GLOSSARY = [
  'geology', 'geologist', 'rock', 'mineral', 'crystal', 'crust', 'mantle', 'outer-core', 'inner-core',
  'lithosphere', 'asthenosphere', 'tectonic-plate', 'seismic-wave', 'magma', 'lava', 'volcano',
  'igneous', 'sedimentary', 'metamorphic', 'sediment', 'fossil', 'rock-cycle', 'weathering', 'erosion',
  'deposition', 'compaction', 'cementation',
  'weather', 'climate', 'temperature', 'thermometer', 'latitude', 'altitude', 'season', 'wind', 'air-pressure',
  'sea-breeze', 'land-breeze', 'monsoon', 'trade-winds', 'foehn', 'typhoon', 'anemometer', 'beaufort',
  'water-cycle', 'water-vapour', 'evaporation', 'condensation', 'precipitation', 'humidity', 'convection',
  'rain-shadow', 'rain-gauge',
] as const;

/** "See also" links between glossary words. */
export const TERM_RELATED: Record<string, string[]> = {
  geology: ['geologist', 'rock', 'mineral'],
  geologist: ['geology'],
  rock: ['mineral', 'rock-cycle'],
  mineral: ['rock', 'crystal'],
  crystal: ['mineral', 'igneous'],
  crust: ['mantle', 'lithosphere'],
  mantle: ['crust', 'outer-core', 'asthenosphere'],
  'outer-core': ['inner-core', 'mantle'],
  'inner-core': ['outer-core'],
  lithosphere: ['crust', 'tectonic-plate', 'asthenosphere'],
  asthenosphere: ['lithosphere', 'mantle'],
  'tectonic-plate': ['lithosphere'],
  'seismic-wave': ['outer-core'],
  magma: ['lava', 'igneous', 'volcano'],
  lava: ['magma', 'volcano'],
  volcano: ['magma', 'lava'],
  igneous: ['magma', 'crystal'],
  sedimentary: ['sediment', 'compaction', 'fossil'],
  metamorphic: ['rock-cycle'],
  sediment: ['erosion', 'deposition'],
  fossil: ['sedimentary'],
  'rock-cycle': ['weathering', 'metamorphic'],
  weathering: ['erosion'],
  erosion: ['weathering', 'deposition'],
  deposition: ['sediment'],
  compaction: ['cementation'],
  cementation: ['compaction'],
  weather: ['climate', 'temperature'],
  climate: ['weather', 'monsoon'],
  temperature: ['thermometer', 'altitude', 'latitude'],
  thermometer: ['temperature'],
  latitude: ['season', 'temperature'],
  altitude: ['temperature'],
  season: ['latitude', 'monsoon'],
  wind: ['air-pressure', 'anemometer', 'beaufort'],
  'air-pressure': ['wind'],
  'sea-breeze': ['land-breeze', 'wind'],
  'land-breeze': ['sea-breeze'],
  monsoon: ['season', 'wind'],
  'trade-winds': ['wind'],
  foehn: ['rain-shadow', 'monsoon'],
  typhoon: ['wind', 'beaufort'],
  anemometer: ['wind', 'beaufort'],
  beaufort: ['wind', 'typhoon'],
  'water-cycle': ['evaporation', 'condensation', 'precipitation'],
  'water-vapour': ['evaporation', 'humidity'],
  evaporation: ['water-vapour', 'water-cycle'],
  condensation: ['water-cycle', 'precipitation'],
  precipitation: ['rain-gauge', 'water-cycle'],
  humidity: ['water-vapour'],
  convection: ['precipitation'],
  'rain-shadow': ['foehn', 'precipitation'],
  'rain-gauge': ['precipitation'],
};
