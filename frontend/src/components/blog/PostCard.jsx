import React from 'react';
import { Link } from 'react-router-dom';

const PostCard = ({ post }) => {
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="post-card">
      {post.featured_image && (
        <img
          src={post.featured_image}
          alt={post.title}
          className="post-image"
        />
      )}
      
      <div className="post-content">
        <div className="post-meta">
          <span>By {post.author.username}</span>
          <span>•</span>
          <span>{formatDate(post.created_at)}</span>
          <span>•</span>
          <span>{post.reading_time} min read</span>
          <span>•</span>
          <span>{post.view_count} views</span>
        </div>
        
        <h3 className="post-title">
          <Link to={`/post/${post.slug}`}>
            {post.title}
          </Link>
        </h3>
        
        <p className="post-excerpt">
          {post.excerpt}
        </p>
        
        <div className="flex justify-between items-center">
          <div className="tags">
            {post.category && (
              <span className="tag">
                {post.category.name}
              </span>
            )}
            {post.tags.slice(0, 2).map(tag => (
              <span key={tag.id} className="tag">
                {tag.name}
              </span>
            ))}
          </div>
          
          <div className="text-sm text-gray-500">
            {post.comments_count} comments
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostCard;