import Badge from '../common/Badge';
import Card from '../common/Card';
import { formatDateDisplay, formatElapsedLabel } from '../../lib/dateUtils';
import type { FridgeItem } from '../../types/fridge';
import styles from './FridgeCard.module.css';

interface FridgeCardProps {
  item: FridgeItem;
  onSelect?: (id: string) => void;
}

export default function FridgeCard({ item, onSelect }: FridgeCardProps) {
  return (
    <Card
      title={item.name}
      badge={
        <>
          <Badge variant={item.storage === '냉장' ? 'fridge' : 'freezer'}>
            {item.storage}
          </Badge>
          <Badge variant="category">{item.category}</Badge>
        </>
      }
      footer={
        <>
          <span className={styles.dateText}>
            입고일 {formatDateDisplay(item.purchased_at)}
          </span>
          <Badge variant="days">
            {formatElapsedLabel(item.purchased_at, item.storage)}
          </Badge>
        </>
      }
      onClick={onSelect ? () => onSelect(item.id) : undefined}
    >
      <p className={styles.quantity}>수량: {item.quantity}</p>
      {item.memo && <p className={styles.memo}>{item.memo}</p>}
    </Card>
  );
}