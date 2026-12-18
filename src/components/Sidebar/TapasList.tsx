import { useState } from 'react';

import type { Tapa } from '../../types';
import TapasListItem from '../TapasListItem/TapasListItem';
import styles from './Sidebar.module.css';

export default function TapasList({ tapas }: { tapas: Tapa[] }) {
  const [topped, setTopped] = useState(true);

  return (
    <div className={styles.list}>
      <div
        className={topped ? styles['scroll-container'] : styles['scroll-container-untopped']}
        onScroll={(event) => setTopped(event.currentTarget.scrollTop === 0)}
      >
        {tapas.map((tapa) => (
          <TapasListItem key={tapa.image} tapa={tapa} />
        ))}
      </div>
    </div>
  );
}
