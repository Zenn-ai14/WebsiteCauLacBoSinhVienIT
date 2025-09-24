import express from 'express';
import { 
  getAllTransactions, 
  createTransaction, 
  updateTransaction, 
  deleteTransaction, 
  getFundStatistics, 
  getMonthlyStatistics,
  // Aliases cho tương thích
  getAllFunds, 
  createFund, 
  deleteFund, 
  getReport 
} from '../controllers/fundController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// API mới với tên rõ ràng hơn
router.get('/transactions', authenticate, getAllTransactions);
router.post('/transactions', authenticate, authorize('Admin', 'BCN'), createTransaction);
router.put('/transactions/:id', authenticate, authorize('Admin', 'BCN'), updateTransaction);
router.delete('/transactions/:id', authenticate, authorize('Admin', 'BCN'), deleteTransaction);

// Thống kê
router.get('/statistics', authenticate, getFundStatistics);
router.get('/statistics/monthly', authenticate, getMonthlyStatistics);

// Giữ lại routes cũ để tương thích
router.get('/', authenticate, getAllFunds);
router.post('/', authenticate, authorize('Admin', 'BCN'), createFund);
router.delete('/:id', authenticate, authorize('Admin', 'BCN'), deleteFund);
router.get('/report/term', authenticate, authorize('Admin', 'BCN'), getReport);

export default router;
