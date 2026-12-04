import { Router } from 'express';
import {
  submitContactMessage,
  getContactMessages,
  markMessageRead,
  deleteContactMessage,
} from '../controllers/contact.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { contactValidator } from '../validators/contact.validator.js';

const router = Router();

router.post('/', contactValidator, validate, submitContactMessage);
router.get('/', authenticate, authorize('STAFF', 'ADMIN'), getContactMessages);
router.patch('/:id/read', authenticate, authorize('STAFF', 'ADMIN'), markMessageRead);
router.delete('/:id', authenticate, authorize('STAFF', 'ADMIN'), deleteContactMessage);

export default router;
