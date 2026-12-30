import type { GeoPoint } from '@/types';

export function distanceKm(a: GeoPoint, b: GeoPoint) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2
    + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** Straight-line distance stretched for city roads, at a typical city speed. */
export const roadKm = (a: GeoPoint, b: GeoPoint) => Math.max(1.4, distanceKm(a, b) * 1.35);
export const driveMinutes = (a: GeoPoint, b: GeoPoint) => Math.max(6, Math.round((roadKm(a, b) / 22) * 60));
