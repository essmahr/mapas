import { describe, expect, it } from 'vitest';

import { nextIndex, prevIndex, slideDirection } from './navigation';

describe('nextIndex and prevIndex', () => {
  it('wraps from the last place to the first', () => {
    expect(nextIndex(33, 34)).toBe(0);
  });

  it('wraps from the first place to the last', () => {
    expect(prevIndex(0, 34)).toBe(33);
  });

  it('steps by one in the middle', () => {
    expect(nextIndex(4, 34)).toBe(5);
    expect(prevIndex(4, 34)).toBe(3);
  });
});

describe('slideDirection', () => {
  it('goes backward from first to last', () => {
    expect(slideDirection(0, 33, 34)).toBe('backward');
  });

  it('goes forward from last to first', () => {
    expect(slideDirection(33, 0, 34)).toBe('forward');
  });

  it('compares indexes otherwise', () => {
    expect(slideDirection(4, 5, 34)).toBe('forward');
    expect(slideDirection(5, 4, 34)).toBe('backward');
  });

  it('goes forward when nothing was open', () => {
    expect(slideDirection(null, 7, 34)).toBe('forward');
  });
});
