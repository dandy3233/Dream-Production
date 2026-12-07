import { Router } from 'express';
import {
  getNewsPosts,
  getNewsBySlug,
  createNewsPost,
  updateNewsPost,
  deleteNewsPost,
} from '../controllers/news.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { uploadTo } from '../middleware/upload.middleware.js';

const router = Router();
const uploadNewsMedia = uploadTo('news').fields([
  { name: 'cover', maxCount: 1 },
  { name: 'images', maxCount: 10 },
]);

router.get('/', getNewsPosts);
router.get('/:id', getNewsBySlug);
router.post('/', authenticate, authorize('STAFF', 'ADMIN'), uploadNewsMedia, createNewsPost);
router.patch('/:id', authenticate, authorize('STAFF', 'ADMIN'), uploadNewsMedia, updateNewsPost);
router.delete('/:id', authenticate, authorize('STAFF', 'ADMIN'), deleteNewsPost);

export default router;
