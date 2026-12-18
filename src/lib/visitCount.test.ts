import { expect, it } from 'vitest';

import { tapa } from '../test/fixtures';
import { visitCount } from './visitCount';

it('counts distinct dates', () => {
  const tapas = [tapa({ date: '2016-11-17' }), tapa({ date: '2016-11-17' }), tapa({ date: '2016-11-25' })];

  expect(visitCount(tapas)).toBe(2);
});
