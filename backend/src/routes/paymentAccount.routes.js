import { Router } from 'express';
import {
  getActivePaymentAccounts,
  getAllPaymentAccounts,
  createPaymentAccount,
  updatePaymentAccount,
  togglePaymentAccount,
  deletePaymentAccount,
} from '../controllers/paymentAccount.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.get('/', getActivePaymentAccounts);
router.get('/all', authenticate, authorize('STAFF', 'ADMIN'), getAllPaymentAccounts);
router.post('/', authenticate, authorize('STAFF', 'ADMIN'), createPaymentAccount);
router.patch('/:id', authenticate, authorize('STAFF', 'ADMIN'), updatePaymentAccount);
router.patch('/:id/toggle', authenticate, authorize('STAFF', 'ADMIN'), togglePaymentAccount);
router.delete('/:id', authenticate, authorize('STAFF', 'ADMIN'), deletePaymentAccount);

export default router;
