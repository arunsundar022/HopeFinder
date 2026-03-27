import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as authApi from '../services/authApi';
import { setAuthRefs } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('accessToken'));
  const [loading, setLoading] = useState(true);

  const silentRefresh = useCallback(async () => {
    try {
      const data = await authApi.refresh();
      if (data.accessToken) {
        setAccessToken(data.accessToken);
        localStorage.setItem('accessToken', data.accessToken);
      }
      if (data.user) setUser(data.user);
      return data;
    } catch (err) {
      setAccessToken(null);
      setUser(null);
      localStorage.removeItem('accessToken');
      throw err;
    }
  }, []);

  useEffect(() => {
    setAuthRefs({ setAccessToken, setUser, silentRefresh });
  }, [silentRefresh]);

  useEffect(() => {
    let cancelled = false;
    if (accessToken) {
      authApi.me()
        .then((data) => { if (!cancelled) setUser(data); })
        .catch(() => { if (!cancelled) { setAccessToken(null); setUser(null); localStorage.removeItem('accessToken'); } })
        .finally(() => { if (!cancelled) setLoading(false); });
    } else {
      silentRefresh()
        .then((data) => { if (!cancelled && data?.user) setUser(data.user); })
        .catch(() => { if (!cancelled) setUser(null); })
        .finally(() => { if (!cancelled) setLoading(false); });
    }
    return () => { cancelled = true; };
  }, []);

  const login = async (email, password) => {
    const data = await authApi.login(email, password);
    if (data.accessToken) {
      setAccessToken(data.accessToken);
      localStorage.setItem('accessToken', data.accessToken);
    }
    if (data.user) setUser(data.user);
    return data;
  };

  const logout = async () => {
    try { await authApi.logout(); } catch (_) {}
    setAccessToken(null);
    setUser(null);
    localStorage.removeItem('accessToken');
  };

  const register = async (name, email, password) => {
    return authApi.register(name, email, password);
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, login, logout, register, silentRefresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
