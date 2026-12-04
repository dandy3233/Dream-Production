import { Router } from 'express';
import {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '../controllers/testimonial.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { uploadTo } from '../middleware/upload.middleware.js';

const router = Router();
const upload = uploadTo('testimonials').single('photo');

router.get('/',      getTestimonials);
router.post('/',     authenticate, authorize('STAFF', 'ADMIN'), upload, createTestimonial);
router.patch('/:id', authenticate, authorize('STAFF', 'ADMIN'), upload, updateTestimonial);
router.delete('/:id',authenticate, authorize('STAFF', 'ADMIN'), deleteTestimonial);

export default router;
