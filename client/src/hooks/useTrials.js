import { useState, useEffect, useCallback } from 'react';
import * as trialApi from '../services/trialApi';

export function useTrials(filters = {}) {
  const [trials, setTrials] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTrials = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: filters.page ?? 1,
        limit: filters.limit ?? 20,
        condition: filters.condition || undefined,
      };
      const data = await trialApi.getRankedTrials(params);
      setTrials(data.trials || []);
      setTotal(data.total ?? 0);
      return data;
    } catch (err) {
      setError(err.response?.data?.error || err.message);
      setTrials([]);
      setTotal(0);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [filters.page, filters.limit, filters.condition]);

  useEffect(() => {
    fetchTrials();
  }, [fetchTrials]);

  return { trials, total, loading, error, refetch: fetchTrials };
}
