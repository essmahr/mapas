import { describe, expect, it } from 'vitest';

import { place } from '../test/fixtures';
import { boundsFor, distanceKm, nextCenter } from './mapCamera';

const places = [
  place({ title: 'A', latitude: 37.17, longitude: -3.6 }),
  place({ title: 'B', latitude: 37.19, longitude: -3.58 }),
  place({ title: 'C', latitude: 37.18, longitude: -3.59 }),
  place({ title: 'D', where: 'Sevilla', latitude: 37.39, longitude: -5.99 }),
];

describe('boundsFor', () => {
  it('covers only the places in one city', () => {
    expect(boundsFor(places, 'Granada')).toEqual([
      [-3.6, 37.17],
      [-3.58, 37.19],
    ]);
  });
});

describe('distanceKm', () => {
  it('measures Granada to Sevilla', () => {
    expect(distanceKm({ lat: 37.1773, lng: -3.5986 }, { lat: 37.3891, lng: -5.9845 })).toBeCloseTo(212, 0);
  });
});

describe('nextCenter', () => {
  it('keeps the center when the first place opens', () => {
    expect(nextCenter({ activeIndex: null, zoomed: false }, { activeIndex: 2, zoomed: false }, places)).toBeNull();
  });

  it('keeps the center when the zoom-out ends', () => {
    expect(nextCenter({ activeIndex: null, zoomed: true }, { activeIndex: null, zoomed: false }, places)).toBeNull();
  });

  it('centers on the new place when moving between places', () => {
    expect(nextCenter({ activeIndex: 1, zoomed: true }, { activeIndex: 2, zoomed: true }, places)).toEqual({ lat: 37.18, lng: -3.59 });
  });

  it('stays on the closed place when closing', () => {
    expect(nextCenter({ activeIndex: 2, zoomed: true }, { activeIndex: null, zoomed: true }, places)).toEqual({ lat: 37.18, lng: -3.59 });
  });
});
