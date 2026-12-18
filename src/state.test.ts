import { describe, expect, it } from 'vitest';

import { initialState, reducer } from './state';

const reduce = reducer(34);

describe('reducer', () => {
  it('selects a place', () => {
    expect(reduce(initialState, { type: 'select', index: 5 }).currentIndex).toBe(5);
  });

  it('closes about first when it is visible', () => {
    const state = { ...initialState, currentIndex: 5, aboutVisible: true };

    const next = reduce(state, { type: 'close' });

    expect(next.aboutVisible).toBe(false);
    expect(next.currentIndex).toBe(5);
  });

  it('closes the place when about is hidden', () => {
    const state = { ...initialState, currentIndex: 5 };

    expect(reduce(state, { type: 'close' }).currentIndex).toBeNull();
  });

  it('wraps next from the last place', () => {
    const state = { ...initialState, currentIndex: 33 };

    expect(reduce(state, { type: 'next' }).currentIndex).toBe(0);
  });

  it('wraps prev from the first place', () => {
    const state = { ...initialState, currentIndex: 0 };

    expect(reduce(state, { type: 'prev' }).currentIndex).toBe(33);
  });

  it('ignores next when no place is open', () => {
    expect(reduce(initialState, { type: 'next' }).currentIndex).toBeNull();
  });

  it('toggles about', () => {
    expect(reduce(initialState, { type: 'toggleAbout' }).aboutVisible).toBe(true);
  });

  it('sets map zoomed', () => {
    expect(reduce(initialState, { type: 'setMapZoomed', zoomed: true }).mapZoomed).toBe(true);
  });
});
