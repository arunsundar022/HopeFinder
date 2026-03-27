import { api } from './api';

export async function getProfile() {
  const { data } = await api.get('/profile');
  return data;
}

export async function updateProfile(body) {
  const { data } = await api.put('/profile', body);
  return data;
}

export async function updateWeights(weights) {
  const { data } = await api.put('/profile/weights', weights);
  return data;
}

export async function getSavedTrials() {
  const { data } = await api.get('/profile/saved-trials');
  return data;
}

export async function saveTrial(nctId) {
  const { data } = await api.post(`/profile/saved-trials/${nctId}`);
  return data;
}

export async function unsaveTrial(nctId) {
  const { data } = await api.delete(`/profile/saved-trials/${nctId}`);
  return data;
}
