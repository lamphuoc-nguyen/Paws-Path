import type { MapQuestion } from '../config/lessons';
import { distanceKm } from '../services/wondersApi';

/** Whether a tap on the globe answers a map question: near enough a target, or inside the latitude band. */
export function isMapAnswer(q: MapQuestion, lng: number, lat: number): boolean {
  if (q.latBand) {
    const [min, max] = q.latBand;
    if (lat >= min && lat <= max) return true;
  }
  const radius = q.radiusKm ?? 300;
  return (q.targets ?? []).some((t) => distanceKm(lat, lng, t.lat, t.lng) <= radius);
}
