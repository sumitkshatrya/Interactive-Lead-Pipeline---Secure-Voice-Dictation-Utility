import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  api as publicApi,
  createApi as createAuthenticatedApi,
} from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    return localStorage.getItem('token');
  });

  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem('user');

      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });

  // Store token
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  // Store user
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  // Login
  const login = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
  };

  // Logout
  const logout = () => {
    setToken(null);
    setUser(null);

    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  /*
   * IMPORTANT:
   *
   * If user has a token:
   *   -> use authenticated API
   *
   * If user does NOT have token:
   *   -> use public API
   *
   * Login/signup need publicApi.
   */
  const api = useMemo(() => {
    if (token) {
      return createAuthenticatedApi(token);
    }

    return publicApi;
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      user,
      api,
      login,
      logout,
      isAuthenticated: Boolean(token),
    }),
    [token, user, api]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    );
  }

  return context;
};