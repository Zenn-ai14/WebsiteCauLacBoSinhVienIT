import express from 'express';
import { getAttendanceReport, getFinanceReport, getMemberReport } from '../controllers/reportController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
const router = express.Router();

router.get('/attendance', authenticate, authorize('Admin', 'BCN'), getAttendanceReport);
router.get('/finance', authenticate, authorize('Admin', 'BCN'), getFinanceReport);
router.get('/member', authenticate, authorize('Admin', 'BCN'), getMemberReport);

export default router;
