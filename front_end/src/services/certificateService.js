import api from './api';
import { API_URL } from '../utils/constants';

export const certificateService = {
  verify: (certificateNo) => api.get(`/certificates/verify/${encodeURIComponent(certificateNo)}`).then((r) => r.data),
  getPdfUrl: (idOrNo) => `${API_URL}/certificates/${idOrNo}/pdf`,
};
