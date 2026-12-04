import { Router } from 'express';
import { getCourses, createCourse, updateCourse, deleteCourse } from '../controllers/course.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.get('/', getCourses);
router.post('/', authenticate, authorize('ADMIN', 'STAFF'), createCourse);
router.patch('/:id', authenticate, authorize('ADMIN', 'STAFF'), updateCourse);
router.delete('/:id', authenticate, authorize('ADMIN', 'STAFF'), deleteCourse);

export default router;
