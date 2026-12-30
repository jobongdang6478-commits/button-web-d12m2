import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Loading from '../components/common/Loading';
import FridgeCard from '../components/fridge/FridgeCard';
import { useFridgeItems } from '../hooks/useFridgeItems';
import styles from './FridgeListPage.module.css';

export default function FridgeListPage() {
  const navigate = useNavigate();
  const { items, loading, error, refetch } = useFridgeItems();

  if (loading) {
    return <Loading message="냉장고 목록을 불러오는 중입니다..." />;
  }

  if (error) {
    return (
      <ErrorState
        message="요청에 실패했습니다. 다시 시도하세요."
        onRetry={refetch}
      />
    );
  }

  return (
    <section className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>냉장고 목록</h1>
          <p className={styles.count}>현재 보관 중인 식품 총 {items.length}건</p>
        </div>
        <Button variant="primary" onClick={() => navigate('/items/new')}>
          + 새 식품 등록
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="표시할 데이터가 없습니다."
          description="냉장고에 들어 있는 식품을 등록해 두면 장볼 때 중복 구매를 막을 수 있습니다."
          actionLabel="+ 식품 등록하기"
          onAction={() => navigate('/items/new')}
        />
      ) : (
        <div className={styles.grid}>
          {items.map((item) => (
            <FridgeCard
              key={item.id}
              item={item}
              onSelect={(id) => navigate(`/items/${id}`)}
            />
          ))}
        </div>
      )}
    </section>
  );
}