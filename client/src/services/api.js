import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

export const api = axios.create({
  baseURL: API_URL,
});

export function setAuthToken(token) {
  if (token) {
    console.log('Setting token in axios:', token.substring(0, 20) + '...');
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    console.log('Removing token from axios');
    delete api.defaults.headers.common['Authorization'];
  }
}

// ============ POST API FUNCTIONS ============

// Get all categories
export const getCategories = () => {
  return api.get('/categories');
};

// Get category by slug
export const getCategoryBySlug = (slug) => {
  return api.get(`/categories/${slug}`);
};

// Get featured posts for homepage
export const getFeaturedPosts = (limit = 6) => {
  return api.get(`/posts/featured?limit=${limit}`);
};

// Get all posts with filters and pagination
export const getPosts = (params = {}) => {
  const searchParams = new URLSearchParams();
  
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
      searchParams.append(key, params[key]);
    }
  });

  return api.get(`/posts?${searchParams.toString()}`);
};

// Get post by slug
export const getPostBySlug = (slug) => {
  return api.get(`/posts/${slug}`);
};

// Get post by ID (for editing)
export const getPostById = (id) => {
  return api.get(`/posts/id/${id}`);
};

// Create new post (Admin/BCN only)
export const createPost = (postData) => {
  return api.post('/posts', postData);
};

// Update post (Admin/BCN only)
export const updatePost = (id, postData) => {
  return api.put(`/posts/${id}`, postData);
};

// Delete post (Admin only)
export const deletePost = (id) => {
  return api.delete(`/posts/${id}`);
};

// Create category (Admin only)
export const createCategory = (categoryData) => {
  return api.post('/categories', categoryData);
};
