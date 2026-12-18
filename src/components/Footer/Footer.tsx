import styles from './Footer.module.css';

type Props = { aboutVisible: boolean; pinActive: boolean; onAboutClick: () => void };

export default function Footer({ aboutVisible, pinActive, onAboutClick }: Props) {
  return (
    <div className={styles.footer}>
      <div className={pinActive ? styles['left-hidden'] : styles.left}>
        <button type="button" className={styles['about-toggle']} onClick={onAboutClick}>
          {aboutVisible ? 'OK Thanks' : 'What are Tapas?'}
        </button>
      </div>
      <div className={styles.right}>
        a <a href="http://smahr.net">smahr.net</a> project
        <span className={styles.sep}>|</span>
        <a href="https://github.com/essmahr/mapas">github</a>
      </div>
    </div>
  );
}
