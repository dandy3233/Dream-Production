import { Router } from 'express';
import { getPayments, recordPayment, deletePayment } from '../controllers/payment.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.use(authenticate, authorize('STAFF', 'ADMIN'));
router.get('/', getPayments);
router.post('/', recordPayment);
router.delete('/:id', deletePayment);

export default router;
