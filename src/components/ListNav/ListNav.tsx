import { useRef } from 'react';
import { CSSTransition } from 'react-transition-group';

import { transitionClasses } from '../../lib/transitionClasses';
import styles from './ListNav.module.css';

export type NavTarget = 'next' | 'prev' | 'close';

type Props = { visible: boolean; onNavClick: (target: NavTarget) => void };

const STROKE_WIDTH = 6;

export default function ListNav({ visible, onNavClick }: Props) {
  const ref = useRef<HTMLElement>(null);

  return (
    <CSSTransition in={visible} nodeRef={ref} timeout={400} classNames={transitionClasses('nav')} unmountOnExit>
      <nav ref={ref} className={styles.nav}>
        <button type="button" aria-label="previous" className={styles.prev} onClick={() => onNavClick('prev')}>
          <svg width="36px" height="36px" viewBox="0 0 36 36" aria-hidden="true">
            <polyline fill="none" points="26.5,1 9.5,18 26.5,35" stroke="#000000" strokeWidth={STROKE_WIDTH} strokeLinejoin="bevel" strokeMiterlimit="10" />
          </svg>
        </button>
        <button type="button" aria-label="next" className={styles.next} onClick={() => onNavClick('next')}>
          <svg width="36px" height="36px" viewBox="0 0 36 36" aria-hidden="true">
            <polyline fill="none" points="9.5,35 26.5,18 9.5,1" stroke="#000000" strokeWidth={STROKE_WIDTH} strokeLinejoin="bevel" strokeMiterlimit="10" />
          </svg>
        </button>
        <button type="button" aria-label="close" className={styles.close} onClick={() => onNavClick('close')}>
          <svg width="36px" height="36px" viewBox="0 0 36 36" aria-hidden="true">
            <line fill="none" stroke="#000000" strokeWidth={STROKE_WIDTH} strokeMiterlimit="10" x1="5" y1="5" x2="31" y2="31" />
            <line fill="none" stroke="#000000" strokeWidth={STROKE_WIDTH} strokeMiterlimit="10" x1="5" y1="31" x2="31" y2="5" />
          </svg>
        </button>
      </nav>
    </CSSTransition>
  );
}
