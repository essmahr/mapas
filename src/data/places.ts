import { sortPlaces } from '../lib/sortPlaces';
import type { Place } from '../types';
import raw from './tapas.json';

export const places: Place[] = sortPlaces(raw);
