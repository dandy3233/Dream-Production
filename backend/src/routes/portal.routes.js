import { Router } from 'express';
import { getMyPortalSummary, updateMyProfile, updateMyPassword } from '../controllers/portal.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/summary', getMyPortalSummary);
router.patch('/profile', updateMyProfile);
router.patch('/password', updateMyPassword);

export default router;
