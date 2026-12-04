// missing teamService stub used in About.jsx
import api from './api';
export const teamService = {
  getAll: () => api.get('/team').then((r) => r.data),
};
