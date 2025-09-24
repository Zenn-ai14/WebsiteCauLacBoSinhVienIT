import express from 'express';
import { 
  getAllEvents, 
  getEventById, 
  createEvent, 
  updateEvent, 
  deleteEvent,
  generateEventQR,
  generateEventQRWithId,
  verifyQRAndAttend,
  getEventAttendance,
  generateEventQRCode,
  getEventQRCode,
  archiveCompletedEvents,
  archiveEvent,
  getArchivedEvents,
  restoreEvent,
  permanentDeleteEvent
} from '../controllers/eventController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
const router = express.Router();

// Các route cơ bản - Cho phép xem không cần đăng nhập
router.get('/', getAllEvents);
router.get('/archived', authenticate, authorize('Admin', 'BCN', 'TruongBan'), getArchivedEvents);
router.post('/archive-completed', authenticate, authorize('Admin', 'BCN'), archiveCompletedEvents);
router.get('/:id', getEventById);
router.post('/', authenticate, authorize('Admin', 'BCN', 'TruongBan'), createEvent);
router.put('/:id', authenticate, authorize('Admin', 'BCN', 'TruongBan'), updateEvent);
router.delete('/:id', authenticate, authorize('Admin', 'BCN'), deleteEvent);

// Archive management routes
router.put('/:id/archive', authenticate, authorize('Admin', 'BCN'), archiveEvent);
router.put('/:id/restore', authenticate, authorize('Admin', 'BCN', 'TruongBan'), restoreEvent);
router.delete('/:id/permanent', authenticate, authorize('Admin'), permanentDeleteEvent);

// QR Code và điểm danh
router.post('/:id/qr', authenticate, authorize('Admin', 'BCN', 'TruongBan'), generateEventQR);
router.post('/:id/qr-attendance', authenticate, authorize('Admin', 'BCN', 'TruongBan'), generateEventQRWithId); // QR cho điểm danh
router.post('/:eventId/generate-qr', authenticate, authorize('Admin', 'BCN', 'TruongBan'), generateEventQRCode);
router.get('/:eventId/qr', getEventQRCode); // Có thể xem QR mà không cần đăng nhập
router.post('/attend/qr', authenticate, verifyQRAndAttend);
router.get('/:id/attendance', authenticate, authorize('Admin', 'BCN', 'TruongBan'), getEventAttendance);

export default router;
