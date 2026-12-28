import styles from './Loading.module.css';

interface LoadingProps {
  message?: string;
  size?: 'sm' | 'md';
}

export default function Loading({
  message = '데이터를 불러오는 중입니다...',
  size = 'md',
}: LoadingProps) {
  return (
    <div className={styles.container} role="status" aria-live="polite">
      <div className={`${styles.spinner} ${styles[size]}`} aria-hidden="true" />
      <p className={styles.message}>{message}</p>
    </div>
  );
}