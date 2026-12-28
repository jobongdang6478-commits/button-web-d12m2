import type { KeyboardEvent, ReactNode } from 'react';
import styles from './Card.module.css';

interface CardProps {
  title?: ReactNode;
  badge?: ReactNode;
  footer?: ReactNode;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}

export default function Card({
  title,
  badge,
  footer,
  onClick,
  className,
  children,
}: CardProps) {
  const isClickable = Boolean(onClick);

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!onClick) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <article
      className={[
        styles.card,
        isClickable ? styles.clickable : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? handleKeyDown : undefined}
    >
      {(title || badge) && (
        <div className={styles.header}>
          {title && <h3 className={styles.title}>{title}</h3>}
          {badge && <div className={styles.badgeWrap}>{badge}</div>}
        </div>
      )}
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </article>
  );
}