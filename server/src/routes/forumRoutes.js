import express from 'express';
import {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  approvePost,
  rejectPost,
  getPendingPosts,
  addComment,
  deleteComment
} from '../controllers/forumController.js';
import { authenticate, authorize, optionalAuthenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public routes (không cần đăng nhập)
router.get('/posts', getAllPosts);
router.get('/posts/:id', optionalAuthenticate, getPostById); // Cho phép xem mà không cần đăng nhập

// Protected routes (cần đăng nhập)
router.post('/posts', authenticate, createPost);
router.put('/posts/:id', authenticate, updatePost);
router.delete('/posts/:id', authenticate, deletePost);

// Comment routes
router.post('/posts/:postId/comments', authenticate, addComment);
router.delete('/comments/:commentId', authenticate, deleteComment);

// Admin only routes
router.get('/posts/pending/list', authenticate, authorize('Admin'), getPendingPosts);
router.put('/posts/:id/approve', authenticate, authorize('Admin'), approvePost);
router.put('/posts/:id/reject', authenticate, authorize('Admin'), rejectPost);

export default router;
