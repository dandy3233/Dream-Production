import { Router } from 'express';
import { getSocialSettings, updateSocialSettings } from '../controllers/settings.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.get('/socials', getSocialSettings);
router.put('/socials', authenticate, authorize('STAFF', 'ADMIN'), updateSocialSettings);

export default router;
