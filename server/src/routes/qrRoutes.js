import express from 'express';
import { generateQR } from '../controllers/qrController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
const router = express.Router();

router.post('/generate', authenticate, generateQR);

export default router;
