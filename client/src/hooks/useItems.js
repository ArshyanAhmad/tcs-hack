import { useState, useEffect, useCallback } from 'react';
import { getItems } from '@/services/items';

export const useItems = (initialSearch = '') => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState(initialSearch);

  const fetchItems = useCallback(async (searchQuery = search) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getItems(searchQuery);
      if (res && res.success) {
        setItems(res.data || []);
      } else {
        setError(res?.error || 'Failed to fetch items');
      }
    } catch (err) {
      setError(
        err.response?.data?.error || err.message || 'Unable to connect to server'
      );
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchItems(search);
  }, [fetchItems, search]);

  return {
    items,
    setItems,
    loading,
    error,
    search,
    setSearch,
    refetch: () => fetchItems(search),
  };
};
