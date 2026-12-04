import api from './api';
export const registrationService = {
  getAll: (params) => api.get('/registrations', { params }).then((r) => r.data),
  getOne: (id) => api.get(`/registrations/${id}`).then((r) => r.data),
  updateOfficeUse: (id, payload) => api.patch(`/registrations/${id}/office-use`, payload).then((r) => r.data),
  delete: (id) => api.delete(`/registrations/${id}`).then((r) => r.data),
  getPdfUrl: (id) => `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/registrations/${id}/pdf`,
};
