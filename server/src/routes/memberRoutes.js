import express from 'express';
import { getAllMembers, getMemberById, createMember, updateMember, deleteMember, importMembers, exportMembers } from '../controllers/memberController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
const router = express.Router();

router.get('/', authenticate, getAllMembers);
router.get('/:id', authenticate, getMemberById);
router.post('/', authenticate, authorize('Admin', 'BCN'), createMember);
router.put('/:id', authenticate, authorize('Admin', 'BCN'), updateMember);
router.delete('/:id', authenticate, authorize('Admin'), deleteMember);
router.post('/import', authenticate, authorize('Admin', 'BCN'), importMembers);
router.get('/export/excel', authenticate, authorize('Admin', 'BCN'), exportMembers);

export default router;
