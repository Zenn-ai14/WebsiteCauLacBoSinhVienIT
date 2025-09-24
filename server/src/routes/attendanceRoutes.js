import express from 'express';
import { 
  checkIn, 
  getAttendanceByEvent, 
  getAttendanceByMember, 
  getAllAttendances,
  checkInByQR,
  getAttendanceListByEvent,
  getAttendanceStats,
  getMemberAttendanceFrequency
} from '../controllers/attendanceController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
const router = express.Router();

router.get('/all', authenticate, getAllAttendances);
router.post('/checkin', authenticate, checkIn);
router.post('/checkin-qr', checkInByQR); // Không cần authenticate vì có thể điểm danh mà không đăng nhập
router.get('/event/:eventId', authenticate, getAttendanceByEvent);
router.get('/event/:eventId/list', authenticate, getAttendanceListByEvent); // Cho trang quản lý
router.get('/member/:memberId', authenticate, getAttendanceByMember);
router.get('/member/:memberId/frequency', authenticate, getMemberAttendanceFrequency);
router.get('/stats', authenticate, getAttendanceStats);

export default router;
