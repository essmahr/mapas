export type SlideDirection = 'forward' | 'backward';

export function nextIndex(current: number, count: number) {
  return (current + 1) % count;
}

export function prevIndex(current: number, count: number) {
  return (current - 1 + count) % count;
}

export function slideDirection(from: number | null, to: number, count: number): SlideDirection {
  if (from === null) return 'forward';

  const last = count - 1;

  if (from === 0 && to === last) return 'backward';

  if (from === last && to === 0) return 'forward';

  if (from < to) return 'forward';

  return 'backward';
}
