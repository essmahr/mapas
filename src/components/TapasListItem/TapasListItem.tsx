import { formatDate } from '../../lib/formatDate';
import type { Tapa } from '../../types';
import ImageLoader from '../ImageLoader/ImageLoader';
import Rating from '../Rating/Rating';
import styles from './TapasListItem.module.css';

export default function TapasListItem({ tapa }: { tapa: Tapa }) {
  return (
    <div className={styles.container}>
      <div className={styles.image}>
        <ImageLoader src={`/images/${tapa.image}`} alt={tapa.title} />
        <Rating rating={tapa.rating} />
      </div>
      <h1 className={styles.title}>{tapa.title}</h1>
      <div className={styles.date}>{formatDate(tapa.date)}</div>
    </div>
  );
}
