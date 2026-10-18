/**
 * Earth-science lessons in the Learn panel (grades 6-9): geology, weather and climate, then nature
 * around the world (grade 7: natural zones, mountains, Antarctica), then Vietnam's own nature (grade 8:
 * landforms, minerals, climate), then its deltas and sea (grade 9: climate change in the deltas, the
 * Mekong Delta, the sea and islands). Grade 6 also brings maps, the moving Earth, weathering, landforms,
 * fossils, water, soil and life; grades 7-9 add deserts, Vietnam's forests and energy. This file holds
 * each lesson's structure and
 * answer keys; every word the player reads is in i18n/locales/{en,vi}/learn.json under
 * `lessons.<id>`. Lesson ids are stored by the server (user_lessons, LessonService.LESSONS), so
 * keep them stable and add new ones on both sides.
 *
 * Lesson flow (one step per screen): start (hook + what you'll learn) → explore (short concept
 * cards, optional "go deeper") → see (an interactive visual) → real world (a place, a fact, a map
 * link) → check (quick questions and a challenge) → reward.
 *
 * Text can mark glossary words as [[term-id]] or [[term-id|shown words]]; see `terms` in learn.json.
 *
 * Every lesson's visual (components/learn/visuals) shares one look: textured surfaces and pixel-art
 * trees from SvgTextures.tsx / textures.ts instead of flat colours or emoji, and purposeful motion
 * that turns off under prefers-reduced-motion. New lessons follow the same rules.
 */
import type { Lesson } from './types';
import { TOURS } from './tours';
import { MAP_QUESTIONS } from './mapQuestions';
import { EARTH_AND_ROCKS } from './content/earthAndRocks';
import { WEATHER_AND_WORLD } from './content/weatherAndWorld';
import { VIETNAM } from './content/vietnam';
import { LAND_WATER_LIFE } from './content/landWaterLife';

export * from './types';
export * from './glossary';

const LESSON_CONTENT: Omit<Lesson, 'tour'>[] = [...EARTH_AND_ROCKS, ...WEATHER_AND_WORLD, ...VIETNAM, ...LAND_WATER_LIFE];

/** Every lesson with its globe tour, and its "find it on the globe" question after the others. */
export const LESSONS: Lesson[] = LESSON_CONTENT.map((l) => ({
  ...l,
  questions: MAP_QUESTIONS[l.id] ? [...l.questions, MAP_QUESTIONS[l.id]] : l.questions,
  tour: TOURS[l.id] ?? [],
}));

/** Every tour stop on the globe, with its lesson (the lesson pins). */
export const LESSON_PINS = LESSONS.flatMap((l) => l.tour.map((stop, index) => ({ lesson: l, stop, index })));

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

/** Topics on the way (shown as "coming soon" so players see where the curriculum goes). Every one is built for now. */
export const UPCOMING_TOPICS: readonly string[] = [];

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
