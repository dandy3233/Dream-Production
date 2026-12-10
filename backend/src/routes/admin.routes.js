import { Router } from 'express';
import {
  getUsers,
  createStaffUser,
  toggleUserStatus,
  updateUser,
  resetUserPassword,
  deleteUser,
} from '../controllers/user.controller.js';
import { listActivityLogs } from '../controllers/activityLog.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));
router.get('/users', getUsers);
router.post('/users', createStaffUser);
router.patch('/users/:id', updateUser);
router.patch('/users/:id/toggle', toggleUserStatus);
router.patch('/users/:id/reset-password', resetUserPassword);
router.delete('/users/:id', deleteUser);
router.get('/activity-logs', listActivityLogs);

export default router;
