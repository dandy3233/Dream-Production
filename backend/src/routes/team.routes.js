import { Router } from 'express';
import { getTeamMembers, createTeamMember, updateTeamMember, deleteTeamMember } from '../controllers/team.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { uploadTo } from '../middleware/upload.middleware.js';

const router = Router();

router.get('/', getTeamMembers);
router.post('/', authenticate, authorize('STAFF', 'ADMIN'), uploadTo('team').single('photo'), createTeamMember);
router.patch('/:id', authenticate, authorize('STAFF', 'ADMIN'), uploadTo('team').single('photo'), updateTeamMember);
router.delete('/:id', authenticate, authorize('STAFF', 'ADMIN'), deleteTeamMember);

export default router;
