import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { login as loginRequest, register as registerRequest } from "../api/authApi";
import api from "../api/axios";

const STORAGE_TOKEN_KEY = "hopefinder_token";
const STORAGE_USER_KEY = "hopefinder_user";

const AuthContext = createContext(null);

function getStoredUser() {
  const stored = localStorage.getItem(STORAGE_USER_KEY);
  return stored ? JSON.parse(stored) : null;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_TOKEN_KEY));
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (token) {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common.Authorization;
    }
  }, [token]);

  const saveAuth = (nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser || null);
    localStorage.setItem(STORAGE_TOKEN_KEY, nextToken);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser || null));
  };

  const clearAuth = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    delete api.defaults.headers.common.Authorization;
  };

  const login = async ({ email, password }) => {
    setLoading(true);
    setError("");
    try {
      const data = await loginRequest({ email, password });
      const nextToken = data.token ?? data.accessToken ?? "";
      const nextUser = data.user ?? data;
      if (!nextToken) {
        throw new Error("Authentication response did not include a token.");
      }
      saveAuth(nextToken, nextUser);
      return { success: true };
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || "Login failed.";
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const register = async ({ name, email, password }) => {
    setLoading(true);
    setError("");
    try {
      const data = await registerRequest({ name, email, password });
      const nextToken = data.token ?? data.accessToken ?? "";
      const nextUser = data.user ?? data;
      if (!nextToken) {
        throw new Error("Registration response did not include a token.");
      }
      saveAuth(nextToken, nextUser);
      return { success: true };
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || "Registration failed.";
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      error,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout: clearAuth,
    }),
    [user, token, loading, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
