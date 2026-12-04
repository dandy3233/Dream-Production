import { Router } from 'express';
import {
  verifyCertificate,
  listCertificates,
  issueCertificate,
  importCertificates,
  updateCertificate,
  deleteCertificate,
  downloadCertificatePdf,
  downloadAllCertificatesPdf,
} from '../controllers/certificate.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.get('/verify/:certificateNo', verifyCertificate);
router.get('/pdf/all', authenticate, authorize('STAFF', 'ADMIN'), downloadAllCertificatesPdf);
router.get('/:id/pdf', downloadCertificatePdf);
router.get('/', authenticate, authorize('STAFF', 'ADMIN'), listCertificates);
router.post('/', authenticate, authorize('STAFF', 'ADMIN'), issueCertificate);
router.post('/import', authenticate, authorize('STAFF', 'ADMIN'), importCertificates);
router.patch('/:id', authenticate, authorize('STAFF', 'ADMIN'), updateCertificate);
router.delete('/:id', authenticate, authorize('STAFF', 'ADMIN'), deleteCertificate);

export default router;
