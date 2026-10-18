/**
 * The plate boundaries globe layer: Bird's PB2002 model (public/data/plate-boundaries.json, built by
 * a slimming script and licensed ODC-BY 1.0, so its credit line must show whenever the layer does).
 * Lines are grouped into the four kinds the lessons teach; labels name the seven big plates the
 * textbook lists plus a few small ones, at hand-placed points checked against PB2002's plate shapes.
 */

export const PLATE_DATA_URL = `${import.meta.env.BASE_URL}data/plate-boundaries.json`;

export type PlateKind = 'collide' | 'subduct' | 'apart' | 'slide';
export const PLATE_KINDS: PlateKind[] = ['collide', 'subduct', 'apart', 'slide'];

/** Bright on the dark and satellite globes, told apart by hue and (for slide) by dashes. */
export const PLATE_COLORS: Record<PlateKind, string> = {
  collide: '#ef4444',
  subduct: '#c084fc',
  apart: '#facc15',
  slide: '#22d3ee',
};

/** Label points (each sits inside that plate in PB2002). `small` plates get a smaller label. */
export const PLATE_LABELS: { id: string; lng: number; lat: number; small?: boolean }[] = [
  { id: 'pacific', lng: -145, lat: 5 },
  { id: 'pacific', lng: 168, lat: 22 },
  { id: 'northAmerican', lng: -100, lat: 52 },
  { id: 'southAmerican', lng: -52, lat: -12 },
  { id: 'eurasian', lng: 75, lat: 55 },
  { id: 'african', lng: 18, lat: 5 },
  { id: 'antarctic', lng: 40, lat: -76 },
  { id: 'indoAustralian', lng: 100, lat: -25 },
  { id: 'nazca', lng: -90, lat: -18, small: true },
  { id: 'cocos', lng: -98, lat: 9, small: true },
  { id: 'caribbean', lng: -73, lat: 15, small: true },
  { id: 'arabian', lng: 46, lat: 22, small: true },
  { id: 'philippine', lng: 133, lat: 18, small: true },
];
