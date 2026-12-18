import type { CSSTransitionClassNames } from 'react-transition-group/CSSTransition';

/** Builds the global enter/leave class names the 2016 styles use, e.g. `about-enter-active`. */
export function transitionClasses(name: string): CSSTransitionClassNames {
  return {
    appear: `${name}-enter`,
    appearActive: `${name}-enter-active`,
    enter: `${name}-enter`,
    enterActive: `${name}-enter-active`,
    exit: `${name}-leave`,
    exitActive: `${name}-leave-active`,
  };
}
