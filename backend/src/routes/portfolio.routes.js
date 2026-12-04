import { Router } from 'express';
import {
  getPortfolioItems,
  getPortfolioBySlug,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
} from '../controllers/portfolio.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { uploadTo } from '../middleware/upload.middleware.js';

const router = Router();

router.get('/', getPortfolioItems);
router.get('/:id', getPortfolioBySlug);
router.post('/', authenticate, authorize('STAFF', 'ADMIN'), uploadTo('portfolio').single('media'), createPortfolioItem);
router.patch('/:id', authenticate, authorize('STAFF', 'ADMIN'), uploadTo('portfolio').single('media'), updatePortfolioItem);
router.delete('/:id', authenticate, authorize('STAFF', 'ADMIN'), deletePortfolioItem);

export default router;
