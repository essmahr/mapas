import type { Place } from '../types';

/**
 * Orders places for the map and the prev/next navigation.
 *
 * Each place's tapas go newest first, and places go oldest first by their newest tapa,
 * matching the 2016 site's processTapas.
 */
export function sortPlaces(places: Place[]): Place[] {
  const withTapas = places
    .filter((place) => place.tapas.length > 0)
    .map((place) => ({ ...place, tapas: [...place.tapas].sort((a, b) => b.date.localeCompare(a.date)) }));

  return withTapas.sort((a, b) => a.tapas[0].date.localeCompare(b.tapas[0].date));
}
