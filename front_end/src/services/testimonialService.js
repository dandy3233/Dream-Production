import api from './api';
export const testimonialService = {
  getAll: () => api.get('/testimonials').then((r) => r.data),
};
