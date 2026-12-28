import type { ReactNode } from 'react';
import styles from './Badge.module.css';

export type BadgeVariant = 'fridge' | 'freezer' | 'days' | 'category';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
}

export default function Badge({ variant = 'days', children }: BadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[variant]}`}>{children}</span>
  );
}