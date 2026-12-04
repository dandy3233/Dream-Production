import api from './api';

export const portalService = {
  getSummary: () => api.get('/portal/summary').then((r) => r.data),
  updateProfile: (payload) => api.patch('/portal/profile', payload).then((r) => r.data),
};
