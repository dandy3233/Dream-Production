const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'localhost';

export const API_URL =
  currentHost !== 'localhost' && currentHost !== '127.0.0.1'
    ? rawApiUrl.replace(/localhost|127\.0\.0\.1/, currentHost)
    : rawApiUrl;

export const API_HOST = API_URL.replace(/\/api\/?$/, '');

export const SHIFTS = ['Morning', 'Afternoon', 'Evening', 'Weekend'];

export const PORTFOLIO_CATEGORIES = ['ALL', 'CINEMATOGRAPHY', 'PHOTOGRAPHY', 'COMMERCIAL', 'DOCUMENTARY'];
