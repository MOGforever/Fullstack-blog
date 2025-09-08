import api from './api';

export const postsService = {
  getAllPosts: async (page = 1, category = null, tag = null, search = null) => {
    try {
      const params = { page };
      if (category) params.category = category;
      if (tag) params.tag = tag;
      if (search) params.search = search;
      
      const response = await api.get('/posts/', { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  getPostBySlug: async (slug) => {
    try {
      const response = await api.get(`/posts/${slug}/`);
      // Increment view count (best-effort; ignore errors)
      try { await api.post(`/posts/${slug}/view/`); } catch (_) {}
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  createPost: async (formData) => {
    try {
      const response = await api.post('/posts/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data || error.message 
      };
    }
  },

  updatePost: async (slug, formData) => {
    try {
      const response = await api.put(`/posts/${slug}/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data || error.message 
      };
    }
  },

  deletePost: async (slug) => {
    try {
      await api.delete(`/posts/${slug}/`);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  getCategories: async () => {
    try {
      const response = await api.get('/categories/');
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  getTags: async () => {
    try {
      const response = await api.get('/tags/');
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};