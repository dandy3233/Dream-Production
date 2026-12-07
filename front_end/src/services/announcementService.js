import api from './api';

export const announcementService = {
  getAll: (params) => api.get('/announcements', { params }).then((r) => r.data),
};
