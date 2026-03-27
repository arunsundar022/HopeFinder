import { api } from './api';

export async function listUsers() {
  const { data } = await api.get('/auth/users');
  return data;
}

