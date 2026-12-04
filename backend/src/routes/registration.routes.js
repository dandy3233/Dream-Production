import { Router } from 'express';
import {
  checkEmailAvailability,
  createRegistration,
  getRegistrations,
  getRegistrationById,
  updateOfficeUse,
  downloadRegistrationPdf,
  deleteRegistration,
} from '../controllers/registration.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { uploadRegistrationFiles } from '../middleware/upload.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createRegistrationValidator } from '../validators/registration.validator.js';

const router = Router();

router.get('/check-email', checkEmailAvailability);
router.post('/', uploadRegistrationFiles(), createRegistrationValidator, validate, createRegistration);
router.get('/', authenticate, authorize('STAFF', 'ADMIN'), getRegistrations);
router.get('/:id', authenticate, authorize('STAFF', 'ADMIN'), getRegistrationById);
router.patch('/:id/office-use', authenticate, authorize('STAFF', 'ADMIN'), updateOfficeUse);
router.delete('/:id', authenticate, authorize('STAFF', 'ADMIN'), deleteRegistration);
router.get('/:id/pdf', downloadRegistrationPdf);

export default router;
