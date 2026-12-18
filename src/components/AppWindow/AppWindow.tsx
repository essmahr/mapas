import { type ReactNode, useRef } from 'react';
import { CSSTransition } from 'react-transition-group';

import { transitionClasses } from '../../lib/transitionClasses';
import styles from './AppWindow.module.css';

type Props = { sliderActive: boolean; mapLoaded: boolean; children: ReactNode };

export default function AppWindow({ sliderActive, mapLoaded, children }: Props) {
  const loaderRef = useRef<HTMLDivElement>(null);

  return (
    <div className={sliderActive ? styles['outer-active'] : styles.outer}>
      <div className={styles.inner}>
        {children}
        <CSSTransition
          in={!mapLoaded}
          nodeRef={loaderRef}
          timeout={{ exit: 600 }}
          enter={false}
          classNames={transitionClasses('loader')}
          unmountOnExit
        >
          <div ref={loaderRef} className={styles.loader}>
            Loading Map
          </div>
        </CSSTransition>
      </div>
    </div>
  );
}
