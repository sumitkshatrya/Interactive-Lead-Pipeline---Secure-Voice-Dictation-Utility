import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api as publicApi, createApi as createAuthenticatedApi } from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
  });

  useEffect(() => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  }, [user]);

  const login = (newToken, newUser) => { setToken(newToken); setUser(newUser); };
  const logout = () => { setToken(null); setUser(null); };

  // Memoize the authenticated API client so it's stable across re-renders
  const api = useMemo(() => {
    if (token) return createAuthenticatedApi(token);
    return publicApi; // Fallback to public api if no token
  }, [token]);

  const value = useMemo(() => ({ token, user, api, login, logout }), [token, user, api]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
