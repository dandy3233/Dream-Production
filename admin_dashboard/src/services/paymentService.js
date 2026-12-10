import api from './api';
export const paymentService = {
  getAll: () => api.get('/payments').then((r) => r.data),
  record: (payload) => api.post('/payments', payload).then((r) => r.data),
  review: (id, payload) => api.patch(`/payments/${id}/review`, payload).then((r) => r.data),
  delete: (id) => api.delete(`/payments/${id}`).then((r) => r.data),
};
