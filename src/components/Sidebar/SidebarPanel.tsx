import { type ReactElement, cloneElement, useRef, useState } from 'react';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import type { CSSTransitionProps } from 'react-transition-group/CSSTransition';

import { slideDirection } from '../../lib/navigation';
import { transitionClasses } from '../../lib/transitionClasses';
import { visitCount } from '../../lib/visitCount';
import type { Place } from '../../types';
import styles from './Sidebar.module.css';
import TapasList from './TapasList';

type Props = { places: Place[]; index: number };

function PinIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 0c-5.523 0-10 4.477-10 10 0 10 10 22 10 22s10-12 10-22c0-5.523-4.477-10-10-10zM16 16c-3.314 0-6-2.686-6-6s2.686-6 6-6 6 2.686 6 6-2.686 6-6 6z" />
    </svg>
  );
}

function VisitCount({ count }: { count: number }) {
  if (count === 1) return <strong>once</strong>;

  if (count === 2) return <strong>twice</strong>;

  return (
    <span>
      <strong>{count}</strong> times
    </span>
  );
}

function Slide({ place, ...transition }: { place: Place } & Omit<CSSTransitionProps<HTMLDivElement>, 'nodeRef'>) {
  const ref = useRef<HTMLDivElement>(null);
  const count = place.tapas.length;

  return (
    <CSSTransition {...transition} nodeRef={ref} timeout={400}>
      <div ref={ref} className={styles['slider-inner']}>
        <header className={styles.heading}>
          <h1 className={styles.title}>{place.title}</h1>
          <h2 className={styles.location}>
            <PinIcon /> {place.where}
          </h2>
          <span className={styles.separator}>/</span>
          <h3 className={styles.detail}>
            Visited <VisitCount count={visitCount(place.tapas)} />
          </h3>
          <span className={styles.separator}>/</span>
          <h2 className={styles.detail}>
            <strong>{count}</strong> tapa{count > 1 ? 's' : ''} total
          </h2>
        </header>
        <TapasList tapas={place.tapas} />
      </div>
    </CSSTransition>
  );
}

export default function SidebarPanel({ places, index }: Props) {
  const [slide, setSlide] = useState({ index, direction: slideDirection(null, index, places.length) });

  if (slide.index !== index) setSlide({ index, direction: slideDirection(slide.index, index, places.length) });

  const classNames = transitionClasses(`slider-${slide.direction}`);
  const place = places[index];

  return (
    <div className={styles['sidebar-inner']}>
      <TransitionGroup
        className={styles['slider-outer']}
        childFactory={(child: ReactElement<{ classNames: unknown }>) => cloneElement(child, { classNames })}
      >
        <Slide key={place.title} place={place} classNames={classNames} />
      </TransitionGroup>
    </div>
  );
}
