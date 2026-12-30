import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Loading from '../components/common/Loading';
import FridgeForm from '../components/fridge/FridgeForm';
import { useFridgeItemDetail } from '../hooks/useFridgeItemDetail';
import { updateFridgeItem } from '../lib/fridgeApi';
import type { FridgeItemInput } from '../types/fridge';
import styles from './ItemEditPage.module.css';

export default function ItemEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { item, loading, error, refetch } = useFridgeItemDetail(id);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (loading) {
    return <Loading message="수정할 식품 정보를 불러오는 중입니다..." />;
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

  const initialValues: FridgeItemInput = {
    name: item.name,
    category: item.category,
    storage: item.storage,
    quantity: item.quantity,
    purchased_at: item.purchased_at,
    memo: item.memo ?? '',
  };

  const handleUpdate = async (values: FridgeItemInput) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await updateFridgeItem(item.id, values);
      navigate(`/items/${item.id}`, { replace: true });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : '식품 수정에 실패했습니다. 잠시 후 다시 시도해 주세요.';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className={styles.container}>
      <div className={styles.backRow}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/items/${item.id}`)} disabled={isSubmitting} > ← 상세로 돌아가기 </Button> </div>  <header className={styles.header}> <h1 className={styles.title}>식품 수정</h1> <p className={styles.subtitle}> <strong>{item.name}</strong>의 보관 정보를 변경하고 저장하세요. </p> </header>  <Card> <FridgeForm key={item.id} initialValues={initialValues} submitLabel="수정 저장" onSubmit={handleUpdate} onCancel={() => navigate(`/items/${item.id}`)}
          isSubmitting={isSubmitting}
          submitError={submitError}
        />
      </Card>
    </section>
  );
}