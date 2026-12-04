import api from './api';

export const portfolioService = {
  getAll: (params) => api.get('/portfolio', { params }).then((r) => r.data),
  getOne: (idOrSlug) => api.get(`/portfolio/${idOrSlug}`).then((r) => r.data),
};
