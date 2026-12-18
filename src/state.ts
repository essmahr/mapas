import { nextIndex, prevIndex } from './lib/navigation';

export type State = { currentIndex: number | null; mapZoomed: boolean; aboutVisible: boolean };

export type Action =
  | { type: 'select'; index: number | null }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'close' }
  | { type: 'toggleAbout' }
  | { type: 'setMapZoomed'; zoomed: boolean };

export const initialState: State = { currentIndex: null, mapZoomed: false, aboutVisible: false };

export function reducer(count: number) {
  return function reduce(state: State, action: Action): State {
    switch (action.type) {
      case 'select':
        return { ...state, currentIndex: action.index };

      case 'next':
        if (state.currentIndex === null) return state;

        return { ...state, currentIndex: nextIndex(state.currentIndex, count) };

      case 'prev':
        if (state.currentIndex === null) return state;

        return { ...state, currentIndex: prevIndex(state.currentIndex, count) };

      case 'close':
        if (state.aboutVisible) return { ...state, aboutVisible: false };

        return { ...state, currentIndex: null };

      case 'toggleAbout':
        return { ...state, aboutVisible: !state.aboutVisible };

      case 'setMapZoomed':
        return { ...state, mapZoomed: action.zoomed };
    }
  };
}
