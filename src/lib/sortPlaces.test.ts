import { describe, expect, it } from 'vitest';

import { place, tapa } from '../test/fixtures';
import { sortPlaces } from './sortPlaces';

describe('sortPlaces', () => {
  it('sorts each place’s tapas newest first', () => {
    const input = [place({ tapas: [tapa({ date: '2016-09-01' }), tapa({ date: '2016-11-01' })] })];

    const [sorted] = sortPlaces(input);

    expect(sorted.tapas.map((t) => t.date)).toEqual(['2016-11-01', '2016-09-01']);
  });

  it('orders places by their newest tapa', () => {
    const later = place({ title: 'Later', tapas: [tapa({ date: '2016-11-20' })] });
    const earlier = place({ title: 'Earlier', tapas: [tapa({ date: '2016-09-01' }), tapa({ date: '2016-10-01' })] });

    const sorted = sortPlaces([later, earlier]);

    expect(sorted.map((p) => p.title)).toEqual(['Earlier', 'Later']);
  });

  it('drops places with no tapas', () => {
    const sorted = sortPlaces([place({ title: 'Empty', tapas: [] }), place()]);

    expect(sorted.map((p) => p.title)).toEqual(['El Higo']);
  });

  it('does not mutate its input', () => {
    const input = [place({ tapas: [tapa({ date: '2016-09-01' }), tapa({ date: '2016-11-01' })] }), place({ tapas: [] })];
    const copy = structuredClone(input);

    sortPlaces(input);

    expect(input).toEqual(copy);
  });
});
