import api from './api';
import { API_URL } from '../utils/constants';

export const registrationService = {
  getCourses: () => api.get('/courses').then((r) => r.data),
  getPaymentAccounts: () => api.get('/payment-accounts').then((r) => r.data),
  checkEmail: (email) => api.get('/registrations/check-email', { params: { email } }).then((r) => r.data),
  submitRegistration: (formData) =>
    api.post('/registrations', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  getPdfUrl: (idOrNo) => `${API_URL}/registrations/${idOrNo}/pdf`,
};
