import express from 'express';
import { 
  getAllCategories,
  getCategoryBySlug,
  createCategory,
  getAllPosts,
  getFeaturedPosts,
  getPostBySlug,
  getPostById,
  createPost,
  updatePost,
  deletePost
} from '../controllers/postController.js';
import { authenticate, authorize, optionalAuthenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

// ============ CATEGORY ROUTES ============
router.get('/categories', getAllCategories);
router.get('/categories/:slug', getCategoryBySlug);
router.post('/categories', authenticate, authorize('Admin'), createCategory);

// ============ POST ROUTES ============

// Public routes
router.get('/posts', optionalAuthenticate, getAllPosts);
router.get('/posts/featured', getFeaturedPosts);
router.get('/posts/id/:id', optionalAuthenticate, getPostById);
router.get('/posts/:slug', optionalAuthenticate, getPostBySlug);

// Protected routes
router.post('/posts', authenticate, authorize('Admin', 'BCN'), createPost);
router.put('/posts/:id', authenticate, authorize('Admin', 'BCN'), updatePost);
router.delete('/posts/:id', authenticate, authorize('Admin'), deletePost);

export default router;
