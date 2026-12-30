import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Loading from '../components/common/Loading';
import { useFridgeItems } from '../hooks/useFridgeItems';
import {
  formatDateDisplay,
  formatElapsedLabel,
  getDaysSince,
} from '../lib/dateUtils';
import { STORAGE_LOCATIONS } from '../types/fridge';
import type { StorageLocation } from '../types/fridge';
import styles from './StoredTablePage.module.css';

type StorageFilter = '전체' | StorageLocation;
type SortOrder = 'oldest' | 'newest';

function formatDaysCount(dateStr: string): string {
  const days = getDaysSince(dateStr);
  if (days < 0) return `${Math.abs(days)}일 후 예정`;
  if (days === 0) return '오늘 입고';
  return `${days}일`;
}

export default function StoredTablePage() {
  const navigate = useNavigate();
  const { items, loading, error, refetch } = useFridgeItems();
  const [storageFilter, setStorageFilter] = useState<StorageFilter>('전체');
  const [sortOrder, setSortOrder] = useState<SortOrder>('oldest');

  const counts = useMemo(() => {
    const fridge = items.filter((item) => item.storage === '냉장').length;
    const freezer = items.filter((item) => item.storage === '냉동').length;
    return { all: items.length, fridge, freezer };
  }, [items]);

  const visibleItems = useMemo(() => {
    const filtered =
      storageFilter === '전체'
        ? items
        : items.filter((item) => item.storage === storageFilter);

    return [...filtered].sort((a, b) => {
      if (sortOrder === 'newest') {
        return (
          b.purchased_at.localeCompare(a.purchased_at) ||
          b.created_at.localeCompare(a.created_at)
        );
      }
      return (
        a.purchased_at.localeCompare(b.purchased_at) ||
        b.created_at.localeCompare(a.created_at)
      );
    });
  }, [items, storageFilter, sortOrder]);

  if (loading) {
    return <Loading message="보관 기간 표를 불러오는 중입니다..." />;
  }

  if (error) {
    return (
      <ErrorState
        message="요청에 실패했습니다. 다시 시도하세요."
        onRetry={refetch}
      />
    );
  }

  const tabs: Array<{ value: StorageFilter; label: string; count: number }> = [
    { value: '전체', label: '전체', count: counts.all },
    ...STORAGE_LOCATIONS.map((loc) => ({
      value: loc,
      label: loc,
      count: loc === '냉장' ? counts.fridge : counts.freezer,
    })),
  ];

  return (
    <section className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>보관 기간 정리 표</h1>
          <p className={styles.subtitle}>
            냉장고에 들어간 날짜와 경과일을 표로 비교해 오래 보관한 식품을 먼저
            소비하세요.
          </p>
        </div>
        <Button variant="primary" onClick={() => navigate('/items/new')}>
          + 새 식품 등록
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="표시할 데이터가 없습니다."
          description="식품을 등록하면 입고일 기준 보관 기간 표가 자동으로 정리됩니다."
          actionLabel="+ 첫 식품 등록하기"
          onAction={() => navigate('/items/new')}
        />
      ) : (
        <>
          <div className={styles.controls}>
            <div className={styles.tabGroup} role="group" aria-label="보관 구역 필터">
              {tabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={storageFilter === tab.value}
                  onClick={() => setStorageFilter(tab.value)}
                  className={[
                    styles.tabButton,
                    storageFilter === tab.value ? styles.tabActive : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setSortOrder((prev) =>
                  prev === 'oldest' ? 'newest' : 'oldest',
                )
              }
            >
              정렬: {sortOrder === 'oldest' ? '오래 보관한 순' : '최근 입고 순'}
            </Button>
          </div>

          {visibleItems.length === 0 ? (
            <EmptyState
              title={`${storageFilter} 보관 중인 식품이 없습니다.`}
              description="다른 보관 구역 탭을 선택하거나 새 식품을 등록해 보세요."
              actionLabel="전체 보기"
              onAction={() => setStorageFilter('전체')}
            />
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">식품명</th>
                    <th scope="col">보관 구역</th>
                    <th scope="col">카테고리</th>
                    <th scope="col">수량</th>
                    <th scope="col">입고일</th>
                    <th scope="col">보관 일수</th>
                    <th scope="col" className={styles.actionCell}>
                      이동
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleItems.map((item) => (
                    <tr key={item.id} className={styles.row}>
                      <td>
                        <Link
                          to={`/items/${item.id}`}
                          className={styles.itemLink}
                        >
                          {item.name}
                        </Link>
                        {item.memo && (
                          <span className={styles.memoPreview}>{item.memo}</span>
                        )}
                      </td>
                      <td>
                        <Badge
                          variant={item.storage === '냉장' ? 'fridge' : 'freezer'}
                        >
                          {item.storage}
                        </Badge>
                      </td>
                      <td>
                        <Badge variant="category">{item.category}</Badge>
                      </td>
                      <td>{item.quantity}</td>
                      <td className={styles.dateCell}>
                        {formatDateDisplay(item.purchased_at)}
                      </td>
                      <td>
                        <Badge variant="days">
                          {formatDaysCount(item.purchased_at)}
                        </Badge>
                      </td>
                      <td className={styles.actionCell}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/items/${item.id}`)}
                          aria-label={`${item.name} 상세 보기 — ${formatElapsedLabel(
                            item.purchased_at,
                            item.storage,
                          )}`}
                        >
                          상세 →
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}