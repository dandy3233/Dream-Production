import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dp_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || '';
    const reqUrl = error.config?.url || '';
    const isAuthAttempt = reqUrl.includes('/auth/login');

    if (!isAuthAttempt && localStorage.getItem('dp_admin_token')) {
      const isSuspended = status === 403 && /suspended/i.test(message);
      if (status === 401 || isSuspended) {
        localStorage.removeItem('dp_admin_token');
        localStorage.removeItem('dp_admin_user');
        if (isSuspended) {
          sessionStorage.setItem('dp_admin_auth_notice', message);
        }
        if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
