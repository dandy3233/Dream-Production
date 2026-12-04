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

router.get('/', getNewsPosts);
router.get('/:id', getNewsBySlug);
router.post('/', authenticate, authorize('STAFF', 'ADMIN'), uploadTo('news').single('cover'), createNewsPost);
router.patch('/:id', authenticate, authorize('STAFF', 'ADMIN'), uploadTo('news').single('cover'), updateNewsPost);
router.delete('/:id', authenticate, authorize('STAFF', 'ADMIN'), deleteNewsPost);

export default router;
