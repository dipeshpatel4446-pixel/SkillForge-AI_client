import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import Cookies from 'js-cookie';
import { authAPI } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken]     = useState(null);

  // ─── Restore session ───────────────────────────────────────────────────────
  useEffect(() => {
    const savedToken = Cookies.get('sf_token') || localStorage.getItem('sf_token');
    const savedUser  = localStorage.getItem('sf_user');

    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch (_) {}
    }
    setLoading(false);
  }, []);

  // ─── Persist session ───────────────────────────────────────────────────────
  const persistSession = useCallback((token, user) => {
    Cookies.set('sf_token', token, { expires: 7, sameSite: 'strict' });
    localStorage.setItem('sf_token', token);
    localStorage.setItem('sf_user', JSON.stringify(user));
    setToken(token);
    setUser(user);
  }, []);

  // ─── Clear session ─────────────────────────────────────────────────────────
  const clearSession = useCallback(() => {
    Cookies.remove('sf_token');
    localStorage.removeItem('sf_token');
    localStorage.removeItem('sf_user');
    setToken(null);
    setUser(null);
  }, []);

  // ─── Login ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    if (data.success) persistSession(data.token, data.user);
    return data;
  }, [persistSession]);

  // ─── Register ──────────────────────────────────────────────────────────────
  const register = useCallback(async (name, email, password) => {
    const { data } = await authAPI.register({ name, email, password });
    if (data.success) persistSession(data.token, data.user);
    return data;
  }, [persistSession]);

  // ─── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  // ─── Refresh profile ───────────────────────────────────────────────────────
  const refreshProfile = useCallback(async () => {
    if (!token) return;
    try {
      const { data } = await authAPI.getProfile();
      if (data.success) {
        setUser(data.user);
        localStorage.setItem('sf_user', JSON.stringify(data.user));
      }
    } catch (_) {}
  }, [token]);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshProfile,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;