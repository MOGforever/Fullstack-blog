import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { postsService } from '../services/posts';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import CommentSection from '../components/blog/CommentSection';

const PostDetail = () => {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { slug } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPost();
  }, [slug]);

  const fetchPost = async () => {
    setLoading(true);
    setError('');
    
    try {
      const result = await postsService.getPostBySlug(slug);
      
      if (result.success) {
        setPost(result.data);
      } else {
        setError('Post not found');
      }
    } catch (error) {
      setError('Failed to load post');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const isAuthor = () => {
    return isAuthenticated && user && post && user.id === post.author.id;
  };

  if (loading) {
    return (
      <div className="container">
        <div className="text-center" style={{ padding: '4rem 0' }}>
          <LoadingSpinner size="large" />
          <p className="mt-4 text-gray-600">Loading post...</p>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Post Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The post you are looking for does not exist.'}</p>
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="max-w-4xl mx-auto">
        {/* Post Header */}
        <article className="mb-8">
          {/* Featured Image */}
          {post.featured_image && (
            <div className="mb-8">
              <img
                src={post.featured_image}
                alt={post.title}
                className="w-full h-64 md:h-96 object-cover rounded-xl"
              />
            </div>
          )}
          
          {/* Post Meta */}
          <div className="mb-6">
            {post.category && (
              <span className="tag mb-4 inline-block">
                {post.category.name}
              </span>
            )}
            
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
              {post.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-4 text-gray-600 text-sm mb-4">
              <div className="flex items-center gap-2">
                <span>By</span>
                <span className="font-medium text-gray-900">
                  {post.author.first_name && post.author.last_name 
                    ? `${post.author.first_name} ${post.author.last_name}`
                    : post.author.username}
                </span>
              </div>
              <span>•</span>
              <span>Published {formatDate(post.created_at)}</span>
              {post.updated_at !== post.created_at && (
                <>
                  <span>•</span>
                  <span>Updated {formatDate(post.updated_at)}</span>
                </>
              )}
              <span>•</span>
              <span>{post.reading_time} min read</span>
              <span>•</span>
              <span>{post.view_count} views</span>
            </div>
            
            {/* Tags */}
            {post.tags.length > 0 && (
              <div className="tags mb-6">
                {post.tags.map(tag => (
                  <span key={tag.id} className="tag">
                    {tag.name}
                  </span>
                ))}
              </div>
            )}
            
            {/* Author Actions */}
            {isAuthor() && (
              <div className="flex gap-3 mb-6 p-4 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">Your post:</span>
                <Link 
                  to={`/edit-post/${post.slug}`}
                  className="btn btn-secondary btn-sm"
                >
                  Edit Post
                </Link>
                <span className="text-sm text-gray-600">
                  Status: <span className="font-medium capitalize">{post.status}</span>
                </span>
              </div>
            )}
          </div>
          
          {/* Post Content */}
          <div className="prose prose-lg max-w-none">
            <div 
              className="post-content"
              style={{
                lineHeight: '1.8',
                fontSize: '1.1rem',
                color: '#374151'
              }}
            >
              {post.content.split('\n').map((paragraph, index) => (
                paragraph.trim() ? (
                  <p key={index} className="mb-6">
                    {paragraph}
                  </p>
                ) : (
                  <br key={index} />
                )
              ))}
            </div>
          </div>
        </article>
        
        {/* Post Stats */}
        <div className="border-t border-b border-gray-200 py-6 mb-8">
          <div className="flex justify-between items-center">
            <div className="flex gap-6 text-sm text-gray-600">
              <span>{post.comments_count} comments</span>
              <span>{post.view_count} views</span>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: post.title,
                      url: window.location.href
                    });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Link copied to clipboard!');
                  }
                }}
                className="btn btn-secondary btn-sm"
              >
                Share
              </button>
            </div>
          </div>
        </div>
        
        {/* Comments Section */}
        <CommentSection post={post} />
        
        {/* Related Posts or Back to Home */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="text-center">
            <Link to="/" className="btn btn-secondary">
              ← Back to All Posts
            </Link>
            {post.category && (
              <Link 
                to={`/?category=${post.category.slug}`}
                className="btn btn-secondary ml-4"
              >
                More in {post.category.name}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetail;