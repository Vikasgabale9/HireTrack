import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('hiretrack_token'));
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('hiretrack_user') || 'null'); }
    catch { return null; }
  });

  const logout = useCallback(() => {
    localStorage.removeItem('hiretrack_token');
    localStorage.removeItem('hiretrack_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handler = () => logout();
    window.addEventListener('hiretrack:unauthorized', handler);
    return () => window.removeEventListener('hiretrack:unauthorized', handler);
  }, [logout]);

  const login = useCallback(({ token: nextToken, user: nextUser }) => {
    localStorage.setItem('hiretrack_token', nextToken);
    localStorage.setItem('hiretrack_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const refreshUser = useCallback(async () => {
    const { data } = await api.get('/api/users/me');
    setUser(data.user);
    localStorage.setItem('hiretrack_user', JSON.stringify(data.user));
    return data.user;
  }, []);

  const value = useMemo(() => ({ token, user, login, logout, refreshUser }), [token, user, login, logout, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
