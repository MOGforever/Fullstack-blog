import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
import api from '../../services/api';

const CommentSection = ({ post }) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    fetchComments();
  }, [post.slug]);

  const fetchComments = async () => {
    try {
      const response = await api.get(`/posts/${post.slug}/comments/`);
      setComments(response.data);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    
    if (!newComment.trim()) {
      setError('Comment cannot be empty');
      return;
    }
    
    setSubmitting(true);
    setError('');
    setSuccess('');
    
    try {
      const response = await api.post('/comments/', {
        post: post.id,
        content: newComment.trim()
      });
      
      setComments(prev => [...prev, response.data]);
      setNewComment('');
      setSuccess('Comment added successfully!');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Failed to add comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="comments-section">
      <h3 className="text-2xl font-bold mb-6">
        Comments ({comments.length})
      </h3>
      
      {/* Comment Form */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmitComment} className="mb-8">
          <div className="card">
            <div className="card-body">
              {error && (
                <div className="alert alert-error mb-4">
                  {error}
                </div>
              )}
              
              {success && (
                <div className="alert alert-success mb-4">
                  {success}
                </div>
              )}
              
              <div className="form-group">
                <label htmlFor="comment" className="form-label">
                  Add a comment as {user.username}
                </label>
                <textarea
                  id="comment"
                  value={newComment}
                  onChange={(e) => {
                    setNewComment(e.target.value);
                    setError('');
                  }}
                  className="form-textarea"
                  placeholder="Share your thoughts..."
                  rows="4"
                  disabled={submitting}
                />
              </div>
              
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting || !newComment.trim()}
                  className="btn btn-primary"
                >
                  {submitting ? (
                    <>
                      <LoadingSpinner size="small" />
                      Posting...
                    </>
                  ) : (
                    'Post Comment'
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="card mb-8">
          <div className="card-body text-center">
            <p className="text-gray-600 mb-4">
              Please sign in to leave a comment.
            </p>
            <a href="/login" className="btn btn-primary">
              Sign In
            </a>
          </div>
        </div>
      )}
      
      {/* Comments List */}
      {loading ? (
        <div className="text-center py-8">
          <LoadingSpinner />
          <p className="mt-2 text-gray-600">Loading comments...</p>
        </div>
      ) : comments.length > 0 ? (
        <div className="space-y-4">
          {comments.map(comment => (
            <div key={comment.id} className="card">
              <div className="card-body">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="font-semibold text-gray-900">
                      {comment.author.first_name && comment.author.last_name
                        ? `${comment.author.first_name} ${comment.author.last_name}`
                        : comment.author.username}
                    </span>
                    <span className="text-gray-500 text-sm ml-2">
                      {formatDate(comment.created_at)}
                    </span>
                  </div>
                </div>
                
                <div className="text-gray-700 leading-relaxed">
                  {comment.content.split('\n').map((line, index) => (
                    line.trim() ? (
                      <p key={index} className="mb-2">
                        {line}
                      </p>
                    ) : (
                      <br key={index} />
                    )
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-gray-600">
            No comments yet. Be the first to share your thoughts!
          </p>
        </div>
      )}
    </div>
  );
};

export default CommentSection;