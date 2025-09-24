import express from 'express';
import { 
  getAllDocuments,
  getDocumentsByCategory,
  getDocumentById,
  createDocument,
  updateDocument,
  deleteDocument,
  updateDocumentViews,
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/documentController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Routes cho danh mục tài liệu - Cho phép xem không cần đăng nhập
router.get('/categories', getAllCategories);

// Routes cho tài liệu - Cho phép xem không cần đăng nhập
router.get('/', getAllDocuments);
router.get('/category/:categoryId', getDocumentsByCategory);
router.get('/:id', getDocumentById);
router.post('/', authenticate, createDocument);
router.put('/:id', authenticate, updateDocument);
router.put('/:id/view', updateDocumentViews);
router.delete('/:id', authenticate, deleteDocument);
router.post('/categories', authenticate, authorize('Admin', 'BCN'), createCategory);
router.put('/categories/:id', authenticate, authorize('Admin', 'BCN'), updateCategory);
router.delete('/categories/:id', authenticate, authorize('Admin', 'BCN'), deleteCategory);

export default router;
