import { useCallback, useEffect, useState } from 'react';
import { getFridgeItemById } from '../lib/fridgeApi';
import type { FridgeItem } from '../types/fridge';

export function useFridgeItemDetail(id: string | undefined) {
  const [item, setItem] = useState<FridgeItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchItem = useCallback(async () => {
    if (!id) {
      setItem(null);
      setError('잘못된 식품 경로입니다.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await getFridgeItemById(id);
      setItem(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : '식품 상세 정보를 불러오는 중 오류가 발생했습니다.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchItem();
  }, [fetchItem]);

  return {
    item,
    loading,
    error,
    refetch: fetchItem,
  };
}