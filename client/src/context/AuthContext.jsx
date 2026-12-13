import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const DASHBOARD_ROUTES = {
  student: '/student/dashboard',
  company: '/company/dashboard',
  alumni: '/alumni/dashboard',
};

export const getDashboardPath = (role) => DASHBOARD_ROUTES[role] || '/';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('cc_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('cc_token')));

  // Restore session on page refresh by verifying the stored JWT with /api/auth/me
  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/me');
        if (active && data?.success) {
          setUser(data.user);
          setProfile(data.profile || null);
        }
      } catch {
        // Token is expired or invalid; clear stale credentials
        if (active) {
          localStorage.removeItem('cc_token');
          setToken(null);
          setUser(null);
          setProfile(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSession();
    return () => {
      active = false;
    };
  }, [token]);

  const persistSession = (data) => {
    localStorage.setItem('cc_token', data.token);
    setToken(data.token);
    setUser(data.user);
    setProfile(data.profile || null);
    return data;
  };

  const register = async (formData) => {
    const { data } = await api.post('/auth/register', formData);
    return persistSession(data);
  };

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    return persistSession(data);
  };

  const logout = () => {
    localStorage.removeItem('cc_token');
    setToken(null);
    setUser(null);
    setProfile(null);
  };

  // Sync React auth state if any API call receives 401 Unauthorized
  useEffect(() => {
    const handleUnauthorized = () => {
      localStorage.removeItem('cc_token');
      setToken(null);
      setUser(null);
      setProfile(null);
    };

    window.addEventListener('career-connect:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('career-connect:unauthorized', handleUnauthorized);
    };
  }, []);

  const refreshUser = async () => {
    if (!token) return null;
    const { data } = await api.get('/auth/me');
    if (data?.success) {
      setUser(data.user);
      setProfile(data.profile || null);
    }
    return data;
  };

  const value = {
    user,
    profile,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    register,
    login,
    logout,
    refreshUser,
    getDashboardPath,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}

