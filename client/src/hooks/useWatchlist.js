import { useState, useEffect, useCallback } from 'react';
import * as notificationApi from '../services/notificationApi';

export function useWatchlist() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWatchlist = useCallback(async () => {
    try {
      const list = await notificationApi.getWatchlist();
      setSubscriptions(list);
      return list;
    } catch (err) {
      setSubscriptions([]);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  const addSubscription = async (body) => {
    const sub = await notificationApi.createSubscription(body);
    setSubscriptions((prev) => [sub, ...prev]);
    return sub;
  };

  const removeSubscription = async (id) => {
    await notificationApi.deleteSubscription(id);
    setSubscriptions((prev) => prev.filter((s) => s._id !== id));
  };

  return {
    subscriptions,
    loading,
    refetch: fetchWatchlist,
    addSubscription,
    removeSubscription,
  };
}
