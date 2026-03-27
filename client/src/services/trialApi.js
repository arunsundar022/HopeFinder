import { api } from './api';

export async function getRankedTrials(params = {}) {
  const { data } = await api.get('/trials/rank', { params });
  return data;
}

export async function getTrial(nctId) {
  const { data } = await api.get(`/trials/${encodeURIComponent(nctId)}`);
  return data;
}
