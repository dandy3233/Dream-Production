import { Router } from 'express';
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../controllers/announcement.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.get('/', getAnnouncements);
router.post('/', authenticate, authorize('STAFF', 'ADMIN'), createAnnouncement);
router.patch('/:id', authenticate, authorize('STAFF', 'ADMIN'), updateAnnouncement);
router.delete('/:id', authenticate, authorize('STAFF', 'ADMIN'), deleteAnnouncement);

export default router;
