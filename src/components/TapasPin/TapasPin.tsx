import styles from './TapasPin.module.css';

type Props = { label: string; active: boolean; onClick: () => void };

export default function TapasPin({ label, active, onClick }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      className={active ? styles.active : styles.pin}
      onClick={onClick}
    />
  );
}
