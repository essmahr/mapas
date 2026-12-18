import { type Dispatch, useEffect, useRef } from 'react';

import type { Action } from '../state';

const KEY_ACTIONS: Record<string, Action['type']> = {
  ArrowRight: 'next',
  ArrowDown: 'next',
  ArrowLeft: 'prev',
  ArrowUp: 'prev',
  Escape: 'close',
};

const IGNORE_MS = 400;

/**
 * Moves between places with the arrow keys and closes with Escape, while a place is open.
 *
 * A key acts, then keys are ignored for 400 ms, like the 2016 site's just-debounce(fn, 400, true).
 * Holding an arrow moves one place about every 400 ms.
 */
export function useKeyboardNav(dispatch: Dispatch<Action>, active: boolean) {
  const lastMoveAt = useRef(-Infinity);

  useEffect(() => {
    if (!active) return;

    function onKeyDown(event: KeyboardEvent) {
      const type = KEY_ACTIONS[event.key];

      if (!type) return;

      const now = performance.now();

      if (now - lastMoveAt.current < IGNORE_MS) return;

      lastMoveAt.current = now;
      dispatch({ type } as Action);
    }

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatch, active]);
}
