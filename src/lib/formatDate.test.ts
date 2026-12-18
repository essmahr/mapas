import { afterEach, expect, it } from 'vitest';

import { formatDate } from './formatDate';

const originalTz = process.env.TZ;

afterEach(() => {
  process.env.TZ = originalTz;
});

it('formats a date as weekday, month and day', () => {
  expect(formatDate('2016-11-29')).toBe('Tuesday, November 29');
});

it('keeps the same day in timezones behind UTC', () => {
  process.env.TZ = 'America/Los_Angeles';

  expect(formatDate('2016-11-29')).toBe('Tuesday, November 29');
});
