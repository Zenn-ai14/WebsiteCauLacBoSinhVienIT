import express from 'express';
import { registerEvent, approveRegistration, rejectRegistration, getRegistrationsByEvent, getRegistrationsByMember } from '../controllers/registrationController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
const router = express.Router();

router.post('/', authenticate, registerEvent);
router.put('/:id/approve', authenticate, authorize('Admin', 'BCN', 'TruongBan'), approveRegistration);
router.put('/:id/reject', authenticate, authorize('Admin', 'BCN', 'TruongBan'), rejectRegistration);
router.get('/event/:eventId', authenticate, getRegistrationsByEvent);
router.get('/member/:memberId', authenticate, getRegistrationsByMember);

export default router;
