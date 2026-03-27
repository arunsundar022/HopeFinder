import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let setAccessTokenRef = null;
let setUserRef = null;
let silentRefreshRef = null;

export function setAuthRefs({ setAccessToken, setUser, silentRefresh }) {
  setAccessTokenRef = setAccessToken;
  setUserRef = setUser;
  silentRefreshRef = silentRefresh;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry && silentRefreshRef) {
      original._retry = true;
      try {
        await silentRefreshRef();
        const token = localStorage.getItem('accessToken');
        if (token) original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      } catch (refreshErr) {
        if (setAccessTokenRef) setAccessTokenRef(null);
        if (setUserRef) setUserRef(null);
        localStorage.removeItem('accessToken');
      }
    }
    return Promise.reject(err);
  }
);
