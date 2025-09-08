import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postsService } from '../services/posts';
import LoadingSpinner from '../components/common/LoadingSpinner';
import PostCard from '../components/blog/PostCard';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    page: 1
  });
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    fetchPosts();
    fetchCategories();
  }, [filters]);

  const fetchPosts = async () => {
    setLoading(true);
    setError('');
    
    try {
      const result = await postsService.getAllPosts(
        filters.page,
        filters.category || null,
        null,
        filters.search || null
      );
      
      if (result.success) {
        setPosts(result.data.results);
        setPagination({
          count: result.data.count,
          next: result.data.next,
          previous: result.data.previous,
          current: filters.page,
          totalPages: Math.ceil(result.data.count / 9)
        });
      } else {
        setError('Failed to fetch posts');
      }
    } catch (error) {
      setError('Failed to fetch posts');
    } finally {
      setLoading(false);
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

  const handleSearchChange = (e) => {
    setFilters(prev => ({
      ...prev,
      search: e.target.value,
      page: 1
    }));
  };

  const handleCategoryChange = (categorySlug) => {
    setFilters(prev => ({
      ...prev,
      category: categorySlug,
      page: 1
    }));
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({
      ...prev,
      page
    }));
  };

  if (loading && posts.length === 0) {
    return (
      <div className="container">
        <div className="text-center" style={{ padding: '4rem 0' }}>
          <LoadingSpinner size="large" />
          <p className="mt-4 text-gray-600">Loading posts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to Our Blog
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Discover amazing stories, insights, and ideas from our community of writers.
        </p>
      </div>

      {/* Search and Filter Section */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search posts..."
              value={filters.search}
              onChange={handleSearchChange}
              className="form-input"
            />
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => handleCategoryChange('')}
              className={`btn btn-sm ${!filters.category ? 'btn-primary' : 'btn-secondary'}`}
            >
              All
            </button>

            {/* replaced categories.map with guarded version */}
            {Array.isArray(categories) && categories.map(category => (
              <button
                key={category.id}
                onClick={() => handleCategoryChange(category.slug)}
                className={`btn btn-sm ${
                  filters.category === category.slug ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                {category.name} ({category.post_count})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="alert alert-error mb-8">
          {error}
        </div>
      )}

      {/* Posts Grid */}
      {posts.length > 0 ? (
        <>
          <div className="posts-grid">
            {posts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-12">
              <button
                onClick={() => handlePageChange(pagination.current - 1)}
                disabled={!pagination.previous}
                className="btn btn-secondary btn-sm"
              >
                Previous
              </button>
              
              <span className="px-4 py-2 text-gray-600">
                Page {pagination.current} of {pagination.totalPages}
              </span>
              
              <button
                onClick={() => handlePageChange(pagination.current + 1)}
                disabled={!pagination.next}
                className="btn btn-secondary btn-sm"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">
            {filters.search || filters.category 
              ? 'No posts found matching your criteria.' 
              : 'No posts available yet.'}
          </p>
          <Link to="/create-post" className="btn btn-primary mt-4">
            Create First Post
          </Link>
        </div>
      )}
    </div>
  );
};

export default Home;