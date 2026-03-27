import { api } from './api';

export async function exportTrialsPdf({ trials, profile, user }) {
  const res = await api.post(
    '/export/pdf',
    { trials, profile, user },
    { responseType: 'blob' }
  );
  return res.data;
}

