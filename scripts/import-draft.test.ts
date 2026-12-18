import { describe, expect, it } from 'vitest';

import { type DraftPlace, toSiteData } from './import-draft.ts';

const dirs = { site: '/site', export: '/export' };
const always = () => true;

function draftPlace(overrides: Partial<DraftPlace> = {}): DraftPlace {
  return {
    id: 'T07',
    title: 'Bar Aixa',
    where: 'Granada',
    latitude: 37.18,
    longitude: -3.59,
    _note: 'review only',
    tapas: [
      { title: 'Croquettes', image: 'IMG_3183.JPG', rating: 3, date: '2016-09-29', _src: 'export', _review: { flag: 'not on site' } },
      { title: 'Beans', image: 'IMG_3606.jpg', rating: 3, date: '2016-09-29', _src: 'site' },
    ],
    ...overrides,
  };
}

describe('toSiteData', () => {
  it('strips review fields', () => {
    const { places } = toSiteData([draftPlace()], dirs, always);

    expect(Object.keys(places[0]).sort()).toEqual(['latitude', 'longitude', 'tapas', 'title', 'where']);

    expect(Object.keys(places[0].tapas[0]).sort()).toEqual(['date', 'image', 'rating', 'title']);
  });

  it('resolves image paths by _src', () => {
    const { places, images } = toSiteData([draftPlace()], dirs, always);

    expect(images).toEqual([
      { from: '/export/IMG_3183.JPG', to: 'img_3183.jpg' },
      { from: '/site/IMG_3606.jpg', to: 'img_3606.jpg' },
    ]);

    expect(places[0].tapas[0].image).toBe('img_3183.jpg');
  });

  it('throws on a null rating', () => {
    const place = draftPlace();
    place.tapas[0].rating = null;

    expect(() => toSiteData([place], dirs, always)).toThrow(/Bar Aixa.*Croquettes.*rating/);
  });

  it('throws on a missing image file', () => {
    expect(() => toSiteData([draftPlace()], dirs, () => false)).toThrow(/IMG_3183\.JPG/);
  });

  it('throws on duplicate output names', () => {
    const place = draftPlace({
      tapas: [
        { title: 'Mussels', image: 'IMG_3579.jpg', rating: 4, date: '2016-09-18', _src: 'site' },
        { title: 'Manchego', image: 'IMG_3579.JPG', rating: 4, date: '2016-11-11', _src: 'export' },
      ],
    });

    expect(() => toSiteData([place], dirs, always)).toThrow(/duplicate.*img_3579\.jpg/i);
  });
});
