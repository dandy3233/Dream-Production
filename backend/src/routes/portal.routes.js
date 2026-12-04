import { Router } from 'express';
import { getMyPortalSummary, updateMyProfile } from '../controllers/portal.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/summary', getMyPortalSummary);
router.patch('/profile', updateMyProfile);

export default router;
