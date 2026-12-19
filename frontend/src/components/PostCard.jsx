import React, { useState } from 'react';
import { Heart, MessageCircle, Send } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const UPLOADS_BASE = import.meta.env.VITE_UPLOADS_BASE_URL || 'http://localhost:5001';

/**
 * Formats an ISO date string into a readable relative/short date.
 */
const formatTime = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Displays a single social post with like & comment interactions.
 */
const PostCard = ({ post, onPostUpdated, onRequireAuth }) => {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [liking, setLiking] = useState(false);
  const [commenting, setCommenting] = useState(false);

  const isLiked = user
    ? post.likes?.some((like) => like.userId === user.id || like.userId?._id === user.id)
    : false;

  const imageSrc = post.image
    ? post.image.startsWith('/uploads/')
      ? `${UPLOADS_BASE}${post.image}`
      : post.image
    : '';

  const handleLike = async () => {
    if (!user) {
      onRequireAuth('login');
      return;
    }
    if (liking) return;

    setLiking(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      onPostUpdated(data.post);
    } catch {
      // Ignore transient errors
    } finally {
      setLiking(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      onRequireAuth('login');
      return;
    }

    setCommentError('');
    if (!commentText.trim()) {
      setCommentError('Comment cannot be empty.');
      return;
    }

    setCommenting(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/comment`, {
        text: commentText.trim(),
      });
      setCommentText('');
      onPostUpdated(data.post);
    } catch (err) {
      setCommentError(err.response?.data?.message || 'Failed to add comment.');
    } finally {
      setCommenting(false);
    }
  };

  return (
    <article className="card post-card">
      <div className="post-header">
        <div className="post-author">
          <div className="avatar">{post.username.charAt(0).toUpperCase()}</div>
          <div>
            <h3 className="author-name">{post.username}</h3>
            <span className="post-time">{formatTime(post.createdAt)}</span>
          </div>
        </div>
      </div>

      {post.text && <p className="post-text">{post.text}</p>}

      {imageSrc && (
        <div className="post-image-wrap">
          <img src={imageSrc} alt="Post attachment" className="post-image" loading="lazy" />
        </div>
      )}

      {post.likes?.length > 0 && (
        <div className="liked-by">
          Liked by{' '}
          <strong>
            {post.likes
              .slice(0, 3)
              .map((l) => l.username)
              .join(', ')}
          </strong>
          {post.likes.length > 3 && ` and ${post.likes.length - 3} others`}
        </div>
      )}

      <div className="post-actions">
        <button
          className={`action-btn ${isLiked ? 'liked' : ''}`}
          onClick={handleLike}
          disabled={liking}
        >
          <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
          <span>{post.likes?.length || 0} Likes</span>
        </button>

        <button
          className="action-btn"
          onClick={() => setShowComments((prev) => !prev)}
        >
          <MessageCircle size={18} />
          <span>{post.comments?.length || 0} Comments</span>
        </button>
      </div>

      {showComments && (
        <div className="comments-section">
          {commentError && <div className="alert-error">{commentError}</div>}

          <form onSubmit={handleCommentSubmit} className="comment-form">
            <input
              type="text"
              className="comment-input"
              placeholder={user ? 'Write a comment...' : 'Log in to comment...'}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              disabled={!user}
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={commenting || !user}
              aria-label="Send comment"
            >
              <Send size={15} />
            </button>
          </form>

          <div className="comments-list">
            {post.comments?.length === 0 ? (
              <p className="empty-comments">No comments yet. Be the first!</p>
            ) : (
              post.comments.map((comment) => (
                <div key={comment._id} className="comment-item">
                  <div className="avatar-xs">
                    {comment.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="comment-bubble">
                    <div className="comment-meta">
                      <strong>{comment.username}</strong>
                      <span>{formatTime(comment.createdAt)}</span>
                    </div>
                    <p>{comment.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </article>
  );
};

export default PostCard;
