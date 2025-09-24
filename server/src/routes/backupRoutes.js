import express from 'express';
import { backupDatabase, restoreDatabase } from '../controllers/backupController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
const router = express.Router();

router.post('/backup', authenticate, authorize('Admin'), backupDatabase);
router.post('/restore', authenticate, authorize('Admin'), restoreDatabase);

export default router;
