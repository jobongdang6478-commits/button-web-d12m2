import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Input from '../components/common/Input';
import Loading from '../components/common/Loading';
import Select from '../components/common/Select';
import FridgeCard from '../components/fridge/FridgeCard';
import { useFridgeItems } from '../hooks/useFridgeItems';
import { FOOD_CATEGORIES, STORAGE_LOCATIONS } from '../types/fridge';
import type { FoodCategory, StorageLocation } from '../types/fridge';
import styles from './FridgeListPage.module.css';

type StorageFilter = '전체' | StorageLocation;
type CategoryFilter = '전체' | FoodCategory;
type SortOption = 'oldest' | 'newest' | 'name';

const STORAGE_FILTER_OPTIONS = [
  { value: '전체', label: '전체 구역' },
  ...STORAGE_LOCATIONS.map((loc) => ({ value: loc, label: loc })),
];

const CATEGORY_FILTER_OPTIONS = [
  { value: '전체', label: '전체 카테고리' },
  ...FOOD_CATEGORIES.map((category) => ({ value: category, label: category })),
];

const SORT_OPTIONS = [
  { value: 'oldest', label: '오래 보관한 순' },
  { value: 'newest', label: '최근 입고 순' },
  { value: 'name', label: '이름 순' },
];

export default function FridgeListPage() {
  const navigate = useNavigate();
  const { items, loading, error, refetch } = useFridgeItems();

  const [searchQuery, setSearchQuery] = useState('');
  const [storageFilter, setStorageFilter] = useState<StorageFilter>('전체');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('전체');
  const [sortBy, setSortBy] = useState<SortOption>('oldest');

  const filteredItems = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();

    const matched = items.filter((item) => {
      if (storageFilter !== '전체' && item.storage !== storageFilter) {
        return false;
      }
      if (categoryFilter !== '전체' && item.category !== categoryFilter) {
        return false;
      }
      if (keyword) {
        const nameMatch = item.name.toLowerCase().includes(keyword);
        const memoMatch = (item.memo ?? '').toLowerCase().includes(keyword);
        if (!nameMatch && !memoMatch) {
          return false;
        }
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'newest') {
        return (
          b.purchased_at.localeCompare(a.purchased_at) ||
          b.created_at.localeCompare(a.created_at)
        );
      }
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name, 'ko');
      }
      return (
        a.purchased_at.localeCompare(b.purchased_at) ||
        b.created_at.localeCompare(a.created_at)
      );
    });
  }, [items, searchQuery, storageFilter, categoryFilter, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    storageFilter !== '전체' ||
    categoryFilter !== '전체' ||
    sortBy !== 'oldest';

  const handleResetFilters = () => {
    setSearchQuery('');
    setStorageFilter('전체');
    setCategoryFilter('전체');
    setSortBy('oldest');
  };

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
        <>
          <div className={styles.toolbar}>
            <div className={styles.controlsGrid}>
              <Input
                label="검색"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="식품명 또는 메모 검색"
              />
              <Select
                label="보관 구역"
                value={storageFilter}
                options={STORAGE_FILTER_OPTIONS}
                onChange={(e) =>
                  setStorageFilter(e.target.value as StorageFilter)
                }
              />
              <Select
                label="카테고리"
                value={categoryFilter}
                options={CATEGORY_FILTER_OPTIONS}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as CategoryFilter)
                }
              />
              <Select
                label="정렬"
                value={sortBy}
                options={SORT_OPTIONS}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              />
            </div>

            <div className={styles.toolbarFooter}>
              <p className={styles.resultText}>
                {filteredItems.length === items.length
                  ? `전체 ${items.length}건 표시 중`
                  : `전체 ${items.length}건 중 ${filteredItems.length}건 검색됨`}
              </p>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                  필터·정렬 초기화
                </Button>
              )}
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <EmptyState
              title="조건에 맞는 식품이 없습니다."
              description="검색어 또는 필터 조건을 변경하거나 초기화해 보세요."
              actionLabel="필터 초기화"
              onAction={handleResetFilters}
            />
          ) : (
            <div className={styles.grid}>
              {filteredItems.map((item) => (
                <FridgeCard
                  key={item.id}
                  item={item}
                  onSelect={(id) => navigate(`/items/${id}`)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}