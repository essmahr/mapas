import type { Place } from '../types';

export type LngLat = { lng: number; lat: number };

export type CameraState = { activeIndex: number | null; zoomed: boolean };

export type Bounds = [[number, number], [number, number]];

/** Returns `[[west, south], [east, north]]` around the places in one city. */
export function boundsFor(places: Place[], where: string): Bounds {
  const inCity = places.filter((place) => place.where === where);
  const lngs = inCity.map((place) => place.longitude);
  const lats = inCity.map((place) => place.latitude);

  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}

const EARTH_RADIUS_KM = 6371;

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

export function distanceKm(a: LngLat, b: LngLat) {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

function coordsOf(place: Place | undefined): LngLat | null {
  if (!place) return null;

  return { lat: place.latitude, lng: place.longitude };
}

/**
 * Decides where the map should center after a selection or zoom change, or `null` to stay put.
 *
 * Ported from the 2016 TapasMap's getUpdatedBounds: the map keeps its center while the first
 * place opens and once the zoom-out after closing ends, and otherwise follows the open place.
 */
export function nextCenter(prev: CameraState, next: CameraState, places: Place[]): LngLat | null {
  const zoomChanged = prev.zoomed !== next.zoomed;
  const zoomInStart = !zoomChanged && prev.activeIndex === null && next.activeIndex !== null;
  const zoomOutEnd = zoomChanged && prev.activeIndex === null;

  if (zoomInStart || zoomOutEnd) return null;

  return coordsOf(places[next.activeIndex ?? -1]) ?? coordsOf(places[prev.activeIndex ?? -1]);
}
