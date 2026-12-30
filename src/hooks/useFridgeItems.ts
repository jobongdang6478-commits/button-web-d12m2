import { useCallback, useEffect, useState } from 'react';
import { getFridgeItems } from '../lib/fridgeApi';
import type { FridgeItem } from '../types/fridge';

export function useFridgeItems() {
  const [items, setItems] = useState<FridgeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getFridgeItems();
      setItems(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : '데이터를 불러오는 중 오류가 발생했습니다.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  return {
    items,
    loading,
    error,
    refetch: fetchItems,
  };
}