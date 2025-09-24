import { api } from './api';

export const postsAPI = {
  // Get featured posts for homepage
  getFeaturedPosts: (limit = 6) => 
    api.get(`/posts/featured?limit=${limit}`),

  // Get all posts with filters and pagination
  getAllPosts: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/posts${queryString ? `?${queryString}` : ''}`);
  },

  // Get post by slug
  getPostBySlug: (slug) => 
    api.get(`/posts/${slug}`),

  // Get all categories
  getCategories: () => 
    api.get('/categories'),

  // Get category by slug
  getCategoryBySlug: (slug) => 
    api.get(`/categories/${slug}`),

  // Admin functions
  createPost: (data) => 
    api.post('/posts', data),

  updatePost: (id, data) => 
    api.put(`/posts/${id}`, data),

  deletePost: (id) => 
    api.delete(`/posts/${id}`),

  createCategory: (data) => 
    api.post('/categories', data)
};
