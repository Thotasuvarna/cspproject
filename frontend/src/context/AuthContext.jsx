import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('apsrtc_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('apsrtc_admin_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('apsrtc_admin_token')));

  const verifySession = useCallback(async () => {
    const storedToken = localStorage.getItem('apsrtc_admin_token');
    if (!storedToken) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      if (data.success && data.admin) {
        setAdmin(data.admin);
        localStorage.setItem('apsrtc_admin_user', JSON.stringify(data.admin));
      } else {
        logout();
      }
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  const login = async (identifier, password) => {
    const { data } = await api.post('/auth/login', { identifier, password });
    localStorage.setItem('apsrtc_admin_token', data.token);
    localStorage.setItem('apsrtc_admin_user', JSON.stringify(data.admin));
    setToken(data.token);
    setAdmin(data.admin);
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('apsrtc_admin_token', data.token);
    localStorage.setItem('apsrtc_admin_user', JSON.stringify(data.admin));
    setToken(data.token);
    setAdmin(data.admin);
    return data;
  };

  const demoLogin = async () => {
    const { data } = await api.post('/auth/demo-login');
    localStorage.setItem('apsrtc_admin_token', data.token);
    localStorage.setItem('apsrtc_admin_user', JSON.stringify(data.admin));
    setToken(data.token);
    setAdmin(data.admin);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('apsrtc_admin_token');
    localStorage.removeItem('apsrtc_admin_user');
    setToken(null);
    setAdmin(null);
  };

  const updateAdminProfile = (updatedAdmin) => {
    setAdmin(updatedAdmin);
    localStorage.setItem('apsrtc_admin_user', JSON.stringify(updatedAdmin));
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        loading,
        isAuthenticated: Boolean(token && admin),
        login,
        register,
        demoLogin,
        logout,
        updateAdminProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
