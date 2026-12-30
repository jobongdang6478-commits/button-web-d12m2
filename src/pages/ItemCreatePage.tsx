import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import FridgeForm from '../components/fridge/FridgeForm';
import { createFridgeItem } from '../lib/fridgeApi';
import type { FridgeItemInput } from '../types/fridge';
import styles from './ItemCreatePage.module.css';

export default function ItemCreatePage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleCreate = async (values: FridgeItemInput) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const created = await createFridgeItem(values);
      navigate(`/items/${created.id}`, { replace: true });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : '식품 등록에 실패했습니다. 잠시 후 다시 시도해 주세요.';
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
          onClick={() => navigate('/items')}
          disabled={isSubmitting}
        >
          ← 목록으로 돌아가기
        </Button>
      </div>

      <header className={styles.header}>
        <h1 className={styles.title}>새 식품 등록</h1>
        <p className={styles.subtitle}>
          보관할 식품 정보를 입력해 디지털 냉장고에 추가하세요.
        </p>
      </header>

      <Card>
        <FridgeForm
          submitLabel="등록하기"
          onSubmit={handleCreate}
          onCancel={() => navigate('/items')}
          isSubmitting={isSubmitting}
          submitError={submitError}
        />
      </Card>
    </section>
  );
}