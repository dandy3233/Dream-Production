import api from './api';

export const newsService = {
  getAll: (params) => api.get('/news', { params }).then((r) => r.data),
  getOne: (idOrSlug) => api.get(`/news/${idOrSlug}`).then((r) => r.data),
};
