import { Router } from 'express';
import {
  getSocialSettings,
  updateSocialSettings,
  getLegalSettings,
  updateLegalSettings,
} from '../controllers/settings.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.get('/socials', getSocialSettings);
router.put('/socials', authenticate, authorize('STAFF', 'ADMIN'), updateSocialSettings);

router.get('/legal', getLegalSettings);
router.put('/legal', authenticate, authorize('STAFF', 'ADMIN'), updateLegalSettings);

export default router;
