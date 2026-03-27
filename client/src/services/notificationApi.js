import { api } from './api';

export async function getNotifications(unreadOnly = true) {
  const { data } = await api.get('/notifications', {
    params: { unread: unreadOnly },
  });
  return data;
}

export async function markNotificationRead(id) {
  await api.put(`/notifications/${id}/read`);
}

export async function markAllNotificationsRead() {
  await api.put('/notifications/read-all');
}

export async function getWatchlist() {
  const { data } = await api.get('/watchlist');
  return data;
}

export async function createSubscription(body) {
  const { data } = await api.post('/watchlist', body);
  return data;
}

export async function deleteSubscription(id) {
  await api.delete(`/watchlist/${id}`);
}
