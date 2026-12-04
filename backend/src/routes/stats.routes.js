import { Router } from 'express';
import { getStats, createStat, updateStat, deleteStat } from '../controllers/stats.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.get('/', getStats);
router.post('/', authenticate, authorize('STAFF', 'ADMIN'), createStat);
router.patch('/:id', authenticate, authorize('STAFF', 'ADMIN'), updateStat);
router.delete('/:id', authenticate, authorize('STAFF', 'ADMIN'), deleteStat);

export default router;
