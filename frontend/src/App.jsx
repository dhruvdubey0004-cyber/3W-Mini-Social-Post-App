import React, { useState, useEffect, useRef } from 'react';
import {
  LogOut,
  LogIn,
  UserPlus,
  Image as ImageIcon,
  Link as LinkIcon,
  Send,
  X,
  Search,
  Sparkles,
  Heart,
  Home,
  CheckSquare,
  Globe,
  Trophy,
  MessageSquare,
} from 'lucide-react';
import api from './api/axios';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthModal from './components/AuthModal';
import PostCard from './components/PostCard';

const FeedApp = () => {
  const { user, logout } = useAuth();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });

  // search & filter state
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  // create post state
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showUrl, setShowUrl] = useState(false);
  const [postError, setPostError] = useState('');
  const [posting, setPosting] = useState(false);
  const fileRef = useRef(null);

  const getPosts = async (pageNum = 1, append = false) => {
    try {
      const { data } = await api.get(`/posts?page=${pageNum}&limit=10`);
      setPosts((prev) => (append ? [...prev, ...data.posts] : data.posts));
      setHasMore(data.pagination.hasMore);
      setPage(data.pagination.currentPage);
    } catch (err) {
      console.log('Error loading posts:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getPosts(1, false);
  }, []);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImageUrl('');
    setShowUrl(false);
    setPreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    setPreview('');
    setImageUrl('');
    if (fileRef.current) fileRef.current.value = '';
  };

  // create post
  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!user) {
      setAuthModal({ open: true, mode: 'login' });
      return;
    }

    setPostError('');
    if (!text.trim() && !imageFile && !imageUrl.trim()) {
      setPostError('Please write something or add an image.');
      return;
    }

    setPosting(true);
    try {
      const formData = new FormData();
      if (text.trim()) formData.append('text', text.trim());
      if (imageFile) formData.append('image', imageFile);
      else if (imageUrl.trim()) formData.append('imageUrl', imageUrl.trim());

      const { data } = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setPosts((prev) => [data.post, ...prev]);
      setText('');
      clearImage();
      setShowUrl(false);
    } catch (err) {
      setPostError(err.response?.data?.message || 'Could not create post.');
    } finally {
      setPosting(false);
    }
  };

  const updatePost = (updated) => {
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
  };

  // filter & sort posts
  const visiblePosts = posts
    .filter((p) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        p.username?.toLowerCase().includes(q) ||
        p.text?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (filter === 'liked') return (b.likes?.length || 0) - (a.likes?.length || 0);
      if (filter === 'commented') return (b.comments?.length || 0) - (a.comments?.length || 0);
      return 0;
    });

  return (
    <div className="app">
      <header className="navbar">
        <div className="navbar-inner">
          <div className="brand">Social</div>
          <div className="nav-right">
            <span className="pts-pill">50 ★</span>
            {user ? (
              <>
                <span className="user-badge">{user.username}</span>
                <button className="btn btn-ghost" onClick={logout} title="Logout">
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-ghost" onClick={() => setAuthModal({ open: true, mode: 'login' })}>
                  <LogIn size={15} /> Login
                </button>
                <button className="btn btn-primary" onClick={() => setAuthModal({ open: true, mode: 'signup' })}>
                  <UserPlus size={15} /> Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="container">
        {/* Search Bar */}
        <div className="search-row">
          <input
            type="text"
            className="search-input"
            placeholder="Search users, posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="search-btn" aria-label="Search">
            <Search size={18} />
          </button>
        </div>

        {/* Create Post Card */}
        <div className="card">
          <div className="create-header">
            <span className="section-title">Create Post</span>
            <div className="tab-pills">
              <span className="tab-pill active">All Posts</span>
              <span className="tab-pill">Promotions</span>
            </div>
          </div>

          <div className="bonus-strip">
            ★ First post of the day gets +100 Points!
          </div>

          {postError && <div className="error">{postError}</div>}

          <form onSubmit={handleCreatePost}>
            <textarea
              className="textarea"
              rows={2}
              placeholder={user ? "What's on your mind?" : "Log in to share what's on your mind..."}
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={!user}
            />

            {showUrl && (
              <div className="row" style={{ marginTop: 10 }}>
                <input
                  type="url"
                  className="input"
                  placeholder="Paste image URL (https://...)"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setImageFile(null);
                    setPreview(e.target.value);
                  }}
                />
                <button type="button" className="btn btn-ghost" onClick={() => { setShowUrl(false); clearImage(); }}>
                  <X size={16} />
                </button>
              </div>
            )}

            {preview && (
              <div className="preview-box">
                <img src={preview} alt="Preview" className="post-img" />
                <button type="button" className="remove-btn" onClick={clearImage}>
                  <X size={16} />
                </button>
              </div>
            )}

            <div className="create-actions">
              <div className="row">
                <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} hidden disabled={!user} />
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => (user ? fileRef.current?.click() : setAuthModal({ open: true, mode: 'login' }))}
                >
                  <ImageIcon size={16} /> Photo
                </button>
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => (user ? setShowUrl((s) => !s) : setAuthModal({ open: true, mode: 'login' }))}
                >
                  <LinkIcon size={16} /> URL
                </button>
              </div>

              <button type="submit" className="btn btn-post" disabled={posting}>
                <Send size={15} /> {posting ? 'Posting...' : 'Post'}
              </button>
            </div>
          </form>
        </div>

        {/* Filter Pills */}
        <div className="filter-row">
          <button className={`filter-pill ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
            All Post
          </button>
          <button className={`filter-pill ${filter === 'liked' ? 'active' : ''}`} onClick={() => setFilter('liked')}>
            Most Liked
          </button>
          <button className={`filter-pill ${filter === 'commented' ? 'active' : ''}`} onClick={() => setFilter('commented')}>
            Most Commented
          </button>
        </div>

        {/* Feed */}
        {loading ? (
          <p className="center-text">Loading posts...</p>
        ) : visiblePosts.length === 0 ? (
          <div className="card center-text">No posts found. Be the first to post!</div>
        ) : (
          visiblePosts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onPostUpdated={updatePost}
              onRequireAuth={(mode) => setAuthModal({ open: true, mode })}
            />
          ))
        )}

        {hasMore && (
          <div className="center-text">
            <button className="btn btn-light" onClick={() => getPosts(page + 1, true)}>
              Load More
            </button>
          </div>
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="bottom-nav">
        <div className="bottom-nav-inner">
          <div className="bottom-item">
            <Home size={20} />
            <span>Home</span>
          </div>
          <div className="bottom-item">
            <CheckSquare size={20} />
            <span>Tasks</span>
          </div>
          <div className="bottom-item active">
            <Globe size={20} />
            <span>Social</span>
          </div>
          <div className="bottom-item">
            <Trophy size={20} />
            <span>Leader Board</span>
          </div>
          <div className="bottom-item">
            <MessageSquare size={20} />
            <span>Chat</span>
          </div>
        </div>
      </nav>

      <AuthModal
        isOpen={authModal.open}
        initialMode={authModal.mode}
        onClose={() => setAuthModal({ ...authModal, open: false })}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <FeedApp />
    </AuthProvider>
  );
}
