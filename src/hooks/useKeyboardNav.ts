import { type Dispatch, useEffect, useRef } from 'react';

import type { Action } from '../state';

const KEY_ACTIONS: Record<string, Action['type']> = {
  ArrowRight: 'next',
  ArrowDown: 'next',
  ArrowLeft: 'prev',
  ArrowUp: 'prev',
  Escape: 'close',
};

const QUIET_MS = 400;

/**
 * Moves between places with the arrow keys and closes with Escape, while a place is open.
 *
 * Keys are debounced on the leading edge: a key acts only after 400 ms without any key,
 * so holding an arrow moves one place, like the 2016 site's just-debounce.
 */
export function useKeyboardNav(dispatch: Dispatch<Action>, active: boolean) {
  const lastKeyAt = useRef(-Infinity);

  useEffect(() => {
    if (!active) return;

    function onKeyDown(event: KeyboardEvent) {
      const type = KEY_ACTIONS[event.key];

      if (!type) return;

      const now = performance.now();
      const quiet = now - lastKeyAt.current >= QUIET_MS;
      lastKeyAt.current = now;

      if (!quiet) return;

      dispatch({ type } as Action);
    }

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatch, active]);
}
