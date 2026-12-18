import { useRef } from 'react';
import { CSSTransition } from 'react-transition-group';

import { transitionClasses } from '../../lib/transitionClasses';
import type { Place } from '../../types';
import styles from './Sidebar.module.css';
import SidebarPanel from './SidebarPanel';

type Props = { places: Place[]; currentIndex: number | null };

/** Slides the sidebar in and out. While it slides out, it keeps showing the place that was open. */
export default function Sidebar({ places, currentIndex }: Props) {
  const ref = useRef<HTMLElement>(null);
  const lastIndex = useRef(currentIndex);

  if (currentIndex !== null) lastIndex.current = currentIndex;

  const shownIndex = currentIndex ?? lastIndex.current;

  return (
    <CSSTransition in={currentIndex !== null} nodeRef={ref} timeout={1000} classNames={transitionClasses('sidebar')} unmountOnExit>
      <section ref={ref} className={styles.sidebar}>
        {shownIndex !== null && <SidebarPanel places={places} index={shownIndex} />}
      </section>
    </CSSTransition>
  );
}
