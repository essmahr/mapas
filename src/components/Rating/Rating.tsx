import styles from './Rating.module.css';

const STAR =
  'M9,14.3c0,0,2.8,1.6,4.6,2.6c0.2,0.1,0.4,0.1,0.5,0s0.2-0.3,0.2-0.5c-0.4-2.1-1.1-5.2-1.1-5.2s2.4-2.1,3.9-3.6c0.1-0.1,0.2-0.3,0.1-0.5s-0.2-0.3-0.4-0.3c-2.1-0.2-5.3-0.6-5.3-0.6s-1.3-2.9-2.2-4.8C9.4,1.2,9.2,1,9,1S8.6,1.2,8.5,1.3C7.7,3.3,6.4,6.2,6.4,6.2c0,0-3.2,0.4-5.3,0.6c-0.2,0-0.4,0.1-0.4,0.3s0,0.4,0.1,0.5c1.6,1.4,3.9,3.6,3.9,3.6c0,0-0.6,3.1-1.1,5.2c0,0.2,0,0.4,0.2,0.5C4,17,4.2,17,4.4,16.9C6.2,15.9,9,14.3,9,14.3';
const RIGHT_HALF =
  'M9,14.3c0,0,2.8,1.6,4.6,2.6c0.2,0.1,0.4,0.1,0.5,0s0.2-0.3,0.2-0.5c-0.4-2.1-1.1-5.2-1.1-5.2s2.4-2.1,3.9-3.6c0.1-0.1,0.2-0.3,0.1-0.5s-0.2-0.3-0.4-0.3c-2.1-0.2-5.3-0.6-5.3-0.6s-1.3-2.9-2.2-4.8C9.4,1.2,9.2,1,9,1L9,14.3z';
const LEFT_HALF =
  'M9,1C8.8,1,8.6,1.2,8.5,1.3C7.7,3.3,6.4,6.2,6.4,6.2c0,0-3.2,0.4-5.3,0.6c-0.2,0-0.4,0.1-0.4,0.3s0,0.4,0.1,0.5c1.6,1.4,3.9,3.6,3.9,3.6c0,0-0.6,3.1-1.1,5.2c0,0.2,0,0.4,0.2,0.5C4,17,4.2,17,4.4,16.9c1.8-1,4.6-2.6,4.6-2.6L9,1z';

type Star = 'full' | 'half' | 'empty';

function starAt(rating: number, index: number): Star {
  if (Math.floor(rating) === index && rating % 1 !== 0) return 'half';

  if (index < rating) return 'full';

  return 'empty';
}

export default function Rating({ rating }: { rating: number }) {
  const stars = [0, 1, 2, 3, 4].map((index) => starAt(rating, index));

  return (
    <div className={styles['rating-container']} role="img" aria-label={`${rating} out of 5 stars`}>
      {stars.map((star, index) => {
        if (star === 'half') {
          return (
            <svg key={index} viewBox="0 0 18 18" className={styles['star-empty']} data-star="half">
              <path d={RIGHT_HALF} />
              <path className={styles['full-half']} d={LEFT_HALF} />
            </svg>
          );
        }

        return (
          <svg key={index} viewBox="0 0 18 18" className={styles[`star-${star}`]} data-star={star}>
            <path d={STAR} />
          </svg>
        );
      })}
    </div>
  );
}
