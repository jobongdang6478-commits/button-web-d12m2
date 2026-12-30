import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Loading from '../components/common/Loading';
import FridgeCard from '../components/fridge/FridgeCard';
import { useFridgeItems } from '../hooks/useFridgeItems';
import styles from './HomePage.module.css';

export default function HomePage() {
  const navigate = useNavigate();
  const { items, loading, error, refetch } = useFridgeItems();

  if (loading) {
    return <Loading message="냉장고 현황을 불러오는 중입니다..." />;
  }

  if (error) {
    return (
      <ErrorState
        message="요청에 실패했습니다. 다시 시도하세요."
        onRetry={refetch}
      />
    );
  }

  const fridgeCount = items.filter((item) => item.storage === '냉장').length;
  const freezerCount = items.filter((item) => item.storage === '냉동').length;
  const oldestItems = items.slice(0, 3);

  return (
    <section className={styles.container}>
      <div className={styles.hero}>
        <div>
          <h1 className={styles.title}>내 냉장고 현황</h1>
          <p className={styles.subtitle}>
            보관 중인 식품과 냉장고에 들어간 날짜를 한눈에 확인하세요.
          </p>
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => navigate('/items')}>
            장보기 목록 확인
          </Button>
          <Button variant="secondary" onClick={() => navigate('/table')}>
            보관 기간 표
          </Button>
          <Button variant="primary" onClick={() => navigate('/items/new')}>
            + 식품 등록
          </Button>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <p className={styles.statLabel}>전체 보관 품목</p>
          <p className={styles.statValue}>{items.length}개</p>
        </div>
        <div className={styles.statCard}>
          <p className={styles.statLabel}>냉장 보관</p>
          <p className={styles.statValue}>{fridgeCount}개</p>
        </div>
        <div className={styles.statCard}>
          <p className={styles.statLabel}>냉동 보관</p>
          <p className={styles.statValue}>{freezerCount}개</p>
        </div>
      </div>

      <div>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>오래 보관 중인 식품</h2>
          {items.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/table')}
            >
              전체 표 보기 →
            </Button>
          )}
        </div>

        {oldestItems.length === 0 ? (
          <EmptyState
            title="표시할 데이터가 없습니다."
            description="첫 식품을 등록해 디지털 냉장고 관리를 시작해 보세요."
            actionLabel="+ 첫 식품 등록하기"
            onAction={() => navigate('/items/new')}
          />
        ) : (
          <div className={styles.cardGrid}>
            {oldestItems.map((item) => (
              <FridgeCard
                key={item.id}
                item={item}
                onSelect={(id) => navigate(`/items/${id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}