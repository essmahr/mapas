import { useRef } from 'react';
import { CSSTransition } from 'react-transition-group';

import { transitionClasses } from '../../lib/transitionClasses';
import styles from './About.module.css';

type Props = { visible: boolean; onClose: () => void };

export default function About({ visible, onClose }: Props) {
  const ref = useRef<HTMLElement>(null);

  return (
    <CSSTransition in={visible} nodeRef={ref} timeout={600} classNames={transitionClasses('about')} unmountOnExit>
      <article ref={ref} className={styles.about}>
        <button type="button" className={styles.close} onClick={onClose}>
          &times;
        </button>
        <div className={styles['about-inner']}>
          <div className={styles['scroll-container']}>
            <h2 className={styles.heading}>Tapas in Andalucia</h2>
            <p>
              <strong>
                Tapas are two- to three-bite snacks served at bars, cafes and restaurants throughout Spain, alongside a
                beverage.
              </strong>{' '}
              While nowadays tapas are just another section on the menu (and therefore a line item on your bill), the
              province of Andalucia &mdash; and Granada in particular &mdash; has somehow managed to maintain the
              traditional arrangement of tapas being free: with the purchase of any drink, you can expect a
              complementary plate of food. A glass of wine or beer in the city will run you about two Euros (under three
              bucks), so it's a bargain. We're a little baffled by the economics of it all.
            </p>
            <p>These tapas are at the discretion of the kitchen, and can be hit-and-miss, but that's part of the fun.</p>
          </div>
        </div>
      </article>
    </CSSTransition>
  );
}
