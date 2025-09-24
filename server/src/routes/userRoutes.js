import express from 'express';
import { getAllUsers, getUserById, updateUser, deleteUser, updateProfile, updateUserRole } from '../controllers/userController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
const router = express.Router();

router.get('/me', authenticate, getUserById);
router.put('/me', authenticate, updateProfile);

router.get('/', authenticate, authorize('Admin', 'BCN'), getAllUsers);
router.get('/:id', authenticate, getUserById);
router.put('/:id', authenticate, updateUser);
router.put('/:id/role', authenticate, authorize('Admin'), updateUserRole);
router.delete('/:id', authenticate, authorize('Admin'), deleteUser);

export default router;
