import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Loading from '../components/common/Loading';
import { useFridgeItemDetail } from '../hooks/useFridgeItemDetail';
import { formatDateDisplay, formatElapsedLabel } from '../lib/dateUtils';
import { deleteFridgeItem } from '../lib/fridgeApi';
import styles from './ItemDetailPage.module.css';

export default function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { item, loading, error, refetch } = useFridgeItemDetail(id);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (loading) {
    return <Loading message="식품 상세 정보를 불러오는 중입니다..." />;
  }

  if (error) {
    return (
      <ErrorState
        message="요청에 실패했습니다. 다시 시도하세요."
        onRetry={refetch}
      />
    );
  }

  if (!item) {
    return (
      <EmptyState
        title="해당 식품을 찾을 수 없습니다."
        description="삭제되었거나 존재하지 않는 식품입니다."
        actionLabel="목록으로 돌아가기"
        onAction={() => navigate('/items')}
      />
    );
  }

  const handleDelete = async () => {
    if (isDeleting) return;
    const confirmed = window.confirm(
      `'${item.name}' 식품을 냉장고에서 삭제하시겠습니까?`,
    );
    if (!confirmed) return;

    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteFridgeItem(item.id);
      navigate('/items', { replace: true });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : '삭제에 실패했습니다. 다시 시도해 주세요.';
      setDeleteError(message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className={styles.container}>
      <div className={styles.backRow}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/items')}
          disabled={isDeleting}
        >
          ← 목록으로 돌아가기
        </Button>
      </div>

      {deleteError && (
        <div className={styles.deleteError} role="alert">
          {deleteError}
        </div>
      )}

      <Card
        title={item.name}
        badge={
          <>
            <Badge variant={item.storage === '냉장' ? 'fridge' : 'freezer'}>
              {item.storage}
            </Badge>
            <Badge variant="category">{item.category}</Badge>
            <Badge variant="days">
              {formatElapsedLabel(item.purchased_at, item.storage)}
            </Badge>
          </>
        }
        footer={
          <div className={styles.footerActions}>
            <Button
              variant="secondary"
              onClick={() => navigate(`/items/${item.id}/edit`)}
              disabled={isDeleting}
            >
              수정하기
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              isLoading={isDeleting}
            >
              삭제하기
            </Button>
          </div>
        }
      >
        <dl className={styles.infoList}>
          <dt>보관 구역</dt>
          <dd>{item.storage}</dd>

          <dt>카테고리</dt>
          <dd>{item.category}</dd>

          <dt>현재 수량</dt>
          <dd>{item.quantity}</dd>

          <dt>입고일</dt>
          <dd>{formatDateDisplay(item.purchased_at)}</dd>

          <dt>메모</dt>
          <dd>{item.memo ?? '등록된 메모가 없습니다.'}</dd>
        </dl>
      </Card>
    </section>
  );
}