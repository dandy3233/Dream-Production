import { Router } from 'express';
import {
  getPayments,
  recordPayment,
  submitStudentPayment,
  reviewPayment,
  deletePayment,
} from '../controllers/payment.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { uploadTo } from '../middleware/upload.middleware.js';

const router = Router();

router.post('/portal', authenticate, uploadTo('receipts').single('receipt'), submitStudentPayment);

router.use(authenticate, authorize('STAFF', 'ADMIN'));
router.get('/', getPayments);
router.post('/', recordPayment);
router.patch('/:id/review', reviewPayment);
router.delete('/:id', deletePayment);

export default router;
