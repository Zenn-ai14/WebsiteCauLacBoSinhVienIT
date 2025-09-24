import express from 'express';
import { getLogs } from '../controllers/activityLogController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
const router = express.Router();

router.get('/', authenticate, authorize('Admin'), getLogs);

export default router;
