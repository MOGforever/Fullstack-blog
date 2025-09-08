import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { postsService } from '../services/posts';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const EditPost = () => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    category_id: '',
    tag_ids: [],
    status: 'draft',
    featured_image: null
  });
  const [originalPost, setOriginalPost] = useState(null);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [imagePreview, setImagePreview] = useState('');

  const { user } = useAuth();
  const navigate = useNavigate();
  const { slug } = useParams();

  useEffect(() => {
    fetchPost();
    fetchCategories();
    fetchTags();
  }, [slug]);

  const fetchPost = async () => {
    try {
      const result = await postsService.getPostBySlug(slug);
      if (result.success) {
        const post = result.data;
        
        // Check if user is the author
        if (post.author.id !== user.id) {
          navigate('/');
          return;
        }
        
        setOriginalPost(post);
        setFormData({
          title: post.title,
          content: post.content,
          excerpt: post.excerpt,
          category_id: post.category?.id || '',
          tag_ids: post.tags.map(tag => tag.id),
          status: post.status,
          featured_image: null
        });
        
        if (post.featured_image) {
          setImagePreview(post.featured_image);
        }
      } else {
        navigate('/');
      }
    } catch (error) {
      navigate('/');
    } finally {
      setInitialLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const result = await postsService.getCategories();
      if (result.success) {
        setCategories(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchTags = async () => {
    try {
      const result = await postsService.getTags();
      if (result.success) {
        setTags(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch tags:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    
    if (type === 'file') {
      const file = files[0];
      setFormData(prev => ({
        ...prev,
        [name]: file
      }));
      
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleTagChange = (tagId) => {
    setFormData(prev => ({
      ...prev,
      tag_ids: prev.tag_ids.includes(tagId)
        ? prev.tag_ids.filter(id => id !== tagId)
        : [...prev.tag_ids, tagId]
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length > 200) {
      newErrors.title = 'Title must be less than 200 characters';
    }
    
    if (!formData.content.trim()) {
      newErrors.content = 'Content is required';
    }
    
    if (formData.excerpt && formData.excerpt.length > 300) {
      newErrors.excerpt = 'Excerpt must be less than 300 characters';
    }
    
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }
    
    setLoading(true);
    setErrors({});
    
    try {
      const submitData = new FormData();
      
      Object.keys(formData).forEach(key => {
        if (key === 'tag_ids') {
          formData[key].forEach(tagId => {
            submitData.append('tag_ids', tagId);
          });
        } else if (key === 'featured_image') {
          if (formData[key]) {
            submitData.append(key, formData[key]);
          }
        } else {
          submitData.append(key, formData[key]);
        }
      });
      
      const result = await postsService.updatePost(slug, submitData);
      
      if (result.success) {
        navigate(`/post/${result.data.slug}`);
      } else {
        setErrors({ general: 'Failed to update post. Please try again.' });
      }
    } catch (error) {
      setErrors({ general: 'Failed to update post. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      setLoading(true);
      
      try {
        const result = await postsService.deletePost(slug);
        
        if (result.success) {
          navigate('/');
        } else {
          setErrors({ general: 'Failed to delete post. Please try again.' });
        }
      } catch (error) {
        setErrors({ general: 'Failed to delete post. Please try again.' });
      } finally {
        setLoading(false);
      }
    }
  };

  if (initialLoading) {
    return (
      <div className="container">
        <div className="text-center" style={{ padding: '4rem 0' }}>
          <LoadingSpinner size="large" />
          <p className="mt-4 text-gray-600">Loading post...</p>
        </div>
      </div>
    );
  }

  if (!originalPost) {
    return (
      <div className="container">
        <div className="text-center py-12">
          <p className="text-gray-600">Post not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Edit Post</h1>
          <div className="text-sm text-gray-600">
            Created: {new Date(originalPost.created_at).toLocaleDateString()}
            {originalPost.updated_at !== originalPost.created_at && (
              <span> • Updated: {new Date(originalPost.updated_at).toLocaleDateString()}</span>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.general && (
            <div className="alert alert-error">
              {errors.general}
            </div>
          )}

          <div className="card">
            <div className="card-body">
              <div className="form-group">
                <label htmlFor="title" className="form-label">
                  Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`form-input ${errors.title ? 'border-red-500' : ''}`}
                  placeholder="Enter an engaging title for your post"
                  disabled={loading}
                />
                {errors.title && (
                  <div className="form-error">{errors.title}</div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="excerpt" className="form-label">
                  Excerpt
                </label>
                <textarea
                  id="excerpt"
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleChange}
                  className={`form-textarea ${errors.excerpt ? 'border-red-500' : ''}`}
                  placeholder="Write a brief description of your post..."
                  rows="3"
                  disabled={loading}
                />
                {errors.excerpt && (
                  <div className="form-error">{errors.excerpt}</div>
                )}
                <div className="text-sm text-gray-500 mt-1">
                  {formData.excerpt.length}/300 characters
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="content" className="form-label">
                  Content *
                </label>
                <textarea
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  className={`form-textarea ${errors.content ? 'border-red-500' : ''}`}
                  placeholder="Write your post content here..."
                  rows="15"
                  disabled={loading}
                />
                {errors.content && (
                  <div className="form-error">{errors.content}</div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Category & Tags</h3>
              </div>
              <div className="card-body">
                <div className="form-group">
                  <label htmlFor="category_id" className="form-label">
                    Category
                  </label>
                  <select
                    id="category_id"
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleChange}
                    className="form-select"
                    disabled={loading}
                  >
                    <option value="">Select a category (optional)</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Tags</label>
                  <div className="flex flex-wrap gap-2">
                    {tags.map(tag => (
                      <label
                        key={tag.id}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={formData.tag_ids.includes(tag.id)}
                          onChange={() => handleTagChange(tag.id)}
                          disabled={loading}
                        />
                        <span className="text-sm">{tag.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Featured Image</h3>
              </div>
              <div className="card-body">
                <div className="form-group">
                  <label htmlFor="featured_image" className="form-label">
                    {originalPost.featured_image ? 'Change Image' : 'Upload Image'}
                  </label>
                  <input
                    type="file"
                    id="featured_image"
                    name="featured_image"
                    onChange={handleChange}
                    accept="image/*"
                    className="form-input"
                    disabled={loading}
                  />
                  {imagePreview && (
                    <div className="mt-4">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-40 object-cover rounded-lg border"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-6 border-t border-gray-200">
            <div className="flex items-center gap-4">
              <div>
                <label htmlFor="status" className="form-label">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="form-select"
                  disabled={loading}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              
              <button
                type="button"
                onClick={handleDelete}
                className="btn btn-danger"
                disabled={loading}
              >
                Delete Post
              </button>
            </div>
            
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate(`/post/${slug}`)}
                className="btn btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="small" />
                    Updating...
                  </>
                ) : (
                  'Update Post'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPost;