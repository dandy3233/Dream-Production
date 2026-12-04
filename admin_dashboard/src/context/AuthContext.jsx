import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('dp_admin_token');
    if (!token) { setLoading(false); return; }
    authService.me()
      .then((r) => setUser(r.data?.user || null))
      .catch(() => localStorage.removeItem('dp_admin_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    if (!['ADMIN', 'STAFF'].includes(res.data.user.role)) throw new Error('Not authorized for admin access');
    localStorage.setItem('dp_admin_token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('dp_admin_token');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
};
