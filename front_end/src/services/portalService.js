import api from './api';

export const portalService = {
  getSummary: () => api.get('/portal/summary').then((r) => r.data),
  updateProfile: (payload) => api.patch('/portal/profile', payload).then((r) => r.data),
  updatePassword: (payload) => api.patch('/portal/password', payload).then((r) => r.data),
  getPaymentAccounts: () => api.get('/payment-accounts').then((r) => r.data),
  submitPayment: (fd) =>
    api
      .post('/payments/portal', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
};
