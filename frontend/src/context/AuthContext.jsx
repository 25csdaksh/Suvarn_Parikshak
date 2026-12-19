import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('sp_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [settings, setSettings] = useState({
    appName: 'Suvarn_Parikshak',
    dieselDensity: null,
    weightUnit: 'g',
    densityPrecision: 2,
  });
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const { data } = await api.get('/settings');
      setSettings(data);
    } catch {
      // Ignore if not authenticated
    }
  };

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('sp_token');
      if (token) {
        try {
          const { data } = await api.get('/auth/me');
          setUser(data.user);
          localStorage.setItem('sp_user', JSON.stringify(data.user));
          await fetchSettings();
        } catch {
          localStorage.removeItem('sp_token');
          localStorage.removeItem('sp_user');
          setUser(null);
        }
      }
      setLoading(false);
    };
    init();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('sp_token', data.token);
    localStorage.setItem('sp_user', JSON.stringify(data.user));
    setUser(data.user);
    await fetchSettings();
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_user');
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('sp_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{ user, settings, setSettings, fetchSettings, login, logout, updateUser, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
