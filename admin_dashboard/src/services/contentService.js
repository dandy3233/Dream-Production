import api from './api';
export const contentService = {
  // Portfolio
  getPortfolio: () => api.get('/portfolio').then((r) => r.data),
  createPortfolio: (fd) => api.post('/portfolio', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  updatePortfolio: (id, fd) => api.patch(`/portfolio/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  deletePortfolio: (id) => api.delete(`/portfolio/${id}`).then((r) => r.data),
  // News
  getNews: () => api.get('/news').then((r) => r.data),
  createNews: (fd) => api.post('/news', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  updateNews: (id, fd) => api.patch(`/news/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  deleteNews: (id) => api.delete(`/news/${id}`).then((r) => r.data),
  // Team
  getTeam: () => api.get('/team').then((r) => r.data),
  createTeam: (fd) => api.post('/team', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  updateTeam: (id, fd) => api.patch(`/team/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  deleteTeam: (id) => api.delete(`/team/${id}`).then((r) => r.data),
  // Testimonials
  getTestimonials: () => api.get('/testimonials').then((r) => r.data),
  createTestimonial: (fd) => api.post('/testimonials', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  updateTestimonial: (id, fd) => api.patch(`/testimonials/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  deleteTestimonial: (id) => api.delete(`/testimonials/${id}`).then((r) => r.data),
  // Certificates
  getCertificates: () => api.get('/certificates').then((r) => r.data),
  issueCertificate: (payload) => api.post('/certificates', payload).then((r) => r.data),
  importCertificates: (items) => api.post('/certificates/import', { items }).then((r) => r.data),
  downloadAllCertificatesPdf: (params) => api.get('/certificates/pdf/all', { params, responseType: 'blob' }).then((r) => r.data),
  updateCertificate: (id, payload) => api.patch(`/certificates/${id}`, payload).then((r) => r.data),
  deleteCertificate: (id) => api.delete(`/certificates/${id}`).then((r) => r.data),
  // Messages
  getMessages: () => api.get('/contact').then((r) => r.data),
  markRead: (id) => api.patch(`/contact/${id}/read`).then((r) => r.data),
  deleteMessage: (id) => api.delete(`/contact/${id}`).then((r) => r.data),
  // Admin users
  getUsers: (params) => api.get('/admin/users', { params }).then((r) => r.data),
  createUser: (payload) => api.post('/admin/users', payload).then((r) => r.data),
  updateUser: (id, payload) => api.patch(`/admin/users/${id}`, payload).then((r) => r.data),
  toggleUser: (id) => api.patch(`/admin/users/${id}/toggle`).then((r) => r.data),
  resetUserPassword: (id, payload) => api.patch(`/admin/users/${id}/reset-password`, payload).then((r) => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),
  getActivityLogs: (params) => api.get('/admin/activity-logs', { params }).then((r) => r.data),
  // Courses
  getCourses: () => api.get('/courses').then((r) => r.data),
  createCourse: (payload) => api.post('/courses', payload).then((r) => r.data),
  updateCourse: (id, payload) => api.patch(`/courses/${id}`, payload).then((r) => r.data),
  deleteCourse: (id) => api.delete(`/courses/${id}`).then((r) => r.data),
  // Stats
  getStats: () => api.get('/stats').then((r) => r.data),
  createStat: (payload) => api.post('/stats', payload).then((r) => r.data),
  updateStat: (id, payload) => api.patch(`/stats/${id}`, payload).then((r) => r.data),
  deleteStat: (id) => api.delete(`/stats/${id}`).then((r) => r.data),
  // Payment Accounts (Settings)
  getPaymentAccounts: () => api.get('/payment-accounts/all').then((r) => r.data),
  createPaymentAccount: (payload) => api.post('/payment-accounts', payload).then((r) => r.data),
  updatePaymentAccount: (id, payload) => api.patch(`/payment-accounts/${id}`, payload).then((r) => r.data),
  togglePaymentAccount: (id) => api.patch(`/payment-accounts/${id}/toggle`).then((r) => r.data),
  deletePaymentAccount: (id) => api.delete(`/payment-accounts/${id}`).then((r) => r.data),
  // Site Settings (Social Media & Legal Pages)
  getSocialSettings: () => api.get('/settings/socials').then((r) => r.data),
  updateSocialSettings: (payload) => api.put('/settings/socials', payload).then((r) => r.data),
  getLegalSettings: () => api.get('/settings/legal').then((r) => r.data),
  updateLegalSettings: (payload) => api.put('/settings/legal', payload).then((r) => r.data),
  // Announcements
  getAnnouncements: () => api.get('/announcements').then((r) => r.data),
  createAnnouncement: (payload) => api.post('/announcements', payload).then((r) => r.data),
  updateAnnouncement: (id, payload) => api.patch(`/announcements/${id}`, payload).then((r) => r.data),
  deleteAnnouncement: (id) => api.delete(`/announcements/${id}`).then((r) => r.data),
};
