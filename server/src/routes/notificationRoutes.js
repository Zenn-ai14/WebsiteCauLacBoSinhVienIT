import express from 'express';
import { getAllNotifications, createNotification, deleteNotification } from '../controllers/notificationController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
const router = express.Router();

router.get('/', authenticate, getAllNotifications);
router.post('/', authenticate, authorize('Admin', 'BCN'), createNotification);
router.delete('/:id', authenticate, authorize('Admin', 'BCN'), deleteNotification);

export default router;
