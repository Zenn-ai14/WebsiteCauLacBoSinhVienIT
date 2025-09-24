import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';

export default function Forum() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [sortFilter, setSortFilter] = useState('all'); // all, newest, popular, unanswered

  useEffect(() => {
    fetchCurrentUser();
    fetchPosts();
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl/Cmd + K để focus vào search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.querySelector('input[placeholder="Tìm kiếm bài viết..."]')?.focus();
      }
      // Escape để clear search
      if (e.key === 'Escape' && searchQuery) {
        setSearchQuery('');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [searchQuery]);

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('No token found in localStorage');
        setCurrentUser(null);
        return;
      }

      console.log('Token found, length:', token.length);
      console.log('Token preview:', token.substring(0, 20) + '...');
      
      const res = await api.get('/auth/me');
      console.log('Current user fetched successfully:', res.data);
      setCurrentUser(res.data);
    } catch (err) {
      console.error('Error fetching current user:', err);
      
      // Nếu token không hợp lệ, xóa token và redirect về login
      if (err.response?.status === 401) {
        console.log('Token expired or invalid, clearing auth data');
        console.log('Error details:', err.response?.data);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setCurrentUser(null);
        // Không redirect tự động, để user có thể xem bài viết công khai
      }
    }
  };

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/forum/posts');
      setPosts(res.data);
    } catch (err) {
      setError('Không thể tải danh sách bài viết');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      navigate('/login');
      return;
    }

    try {
      if (!newPost.title.trim() || !newPost.content.trim()) {
        setError('Vui lòng nhập đầy đủ tiêu đề và nội dung');
        return;
      }

      const response = await api.post('/forum/posts', newPost);
      
      // Sử dụng message từ server response
      setSuccess(response.data.message || 'Tạo bài viết thành công!');
      
      // Nếu auto-approved (admin/BCN), refresh danh sách ngay
      if (response.data.autoApproved) {
        fetchPosts();
      }
      setNewPost({ title: '', content: '' });
      setShowCreateForm(false);
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tạo bài viết');
    }
  };

  const handlePostClick = (postId) => {
    navigate(`/forum/${postId}`);
  };

  // Filter and search logic
  const getFilteredAndSortedPosts = () => {
    let filteredPosts = posts.filter(post => post.status === 'approved');

    // Apply search query
    if (searchQuery.trim()) {
      filteredPosts = filteredPosts.filter(post =>
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.author?.user?.name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply sort filter
    switch (sortFilter) {
      case 'newest':
        filteredPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'popular':
        filteredPosts.sort((a, b) => (b.views || 0) - (a.views || 0));
        break;
      case 'unanswered':
        filteredPosts = filteredPosts.filter(post => !post.comments || post.comments.length === 0);
        break;
      case 'all':
      default:
        filteredPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }

    return filteredPosts;
  };

  // Highlight search terms
  const highlightText = (text, query) => {
    if (!query.trim()) return text;
    
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? 
        <mark key={index} className="bg-yellow-200 px-1 rounded">{part}</mark> : 
        part
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <div className="text-lg text-gray-700">Đang tải diễn đàn...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header Navigation */}
      <header className="bg-white/80 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="h-12 w-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">💬</span>
              </div>
              <div>
                <div className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">CLB SV IT</div>
                <div className="text-sm text-gray-500">Diễn Đàn Thảo Luận</div>
              </div>
            </div>
            <nav className="hidden md:flex space-x-6">
              <Link to="/" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-blue-50">Trang chủ</Link>
              <Link to="/#about" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-blue-50">Giới thiệu</Link>
              <Link to="/#events" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-blue-50">Sự kiện</Link>
              <Link to="/posts" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-blue-50">Bài viết</Link>
              <Link to="/forum" className="text-blue-600 bg-gradient-to-r from-blue-100 to-purple-100 px-4 py-2 rounded-lg text-sm font-medium shadow-sm">Diễn đàn</Link>
              <Link to="/documents" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-blue-50">Tài liệu</Link>
            </nav>
            <div className="flex items-center space-x-4">
              {currentUser ? (
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">{currentUser.name?.charAt(0)?.toUpperCase()}</span>
                    </div>
                    <span className="text-gray-700 font-medium">{currentUser.name}</span>
                  </div>
                  {(currentUser.role === 'Admin' || currentUser.role === 'BCN' || currentUser.role === 'TruongBan') && (
                    <Link 
                      to="/dashboard" 
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                    >
                      Dashboard
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      localStorage.removeItem('token');
                      localStorage.removeItem('user');
                      window.location.href = '/';
                    }}
                    className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <Link 
                    to="/login" 
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium px-3 py-2 rounded-lg hover:bg-blue-50 transition-all"
                  >
                    Đăng nhập
                  </Link>
                  <Link 
                    to="/register" 
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    Gia nhập CLB
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Header */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 text-white shadow-2xl">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold mb-3 flex items-center">
                💬 Diễn đàn CLB IT
                <span className="ml-4 text-lg bg-white/20 px-3 py-1 rounded-full">
                  {posts.filter(p => p.status === 'approved').length} bài viết
                </span>
              </h1>
              <p className="text-blue-100 text-lg max-w-2xl">
                Nơi các thành viên CLB trao đổi, chia sẻ kiến thức và kinh nghiệm về công nghệ thông tin
              </p>
              <div className="flex items-center mt-4 space-x-6 text-blue-200">
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z"/>
                  </svg>
                  Thành viên hoạt động
                </div>
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM5 7a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h3a1 1 0 100-2H6z" clipRule="evenodd"/>
                  </svg>
                  Thảo luận sôi nổi
                </div>
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"/>
                  </svg>
                  Kiến thức chia sẻ
                </div>
              </div>
            </div>
            {currentUser && (
              <div className="flex flex-col items-end space-y-3">
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center space-x-2 border border-white/20"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="font-medium">Tạo bài viết</span>
                </button>
                <p className="text-blue-200 text-sm">Chia sẻ ý tưởng của bạn</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Thông báo */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center space-x-3 shadow-sm">
            <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
            </svg>
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl flex items-center space-x-3 shadow-sm">
            <svg className="w-5 h-5 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
            </svg>
            <span>{success}</span>
          </div>
        )}

        {/* Search và Filter Bar */}
        <div className="mb-8 bg-white/50 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="relative group">
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Tìm kiếm bài viết... (Ctrl+K)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-3 w-80 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"/>
                </svg>
                <select 
                  value={sortFilter}
                  onChange={(e) => setSortFilter(e.target.value)}
                  className="bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Tất cả bài viết</option>
                  <option value="newest">Mới nhất</option>
                  <option value="popular">Phổ biến</option>
                  <option value="unanswered">Chưa trả lời</option>
                </select>
              </div>
            </div>
            <div className="flex items-center space-x-3 text-sm text-gray-600">
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                {getFilteredAndSortedPosts().length} bài viết
              </span>
              <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full font-medium">
                {getFilteredAndSortedPosts().filter(p => p.comments?.length > 0).length} có thảo luận
              </span>
              {searchQuery && (
                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium">
                  Tìm kiếm: "{searchQuery}"
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Quick Filters */}
        <div className="mb-6 flex flex-wrap gap-3">
          <button
            onClick={() => { setSearchQuery(''); setSortFilter('all'); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              !searchQuery && sortFilter === 'all' 
                ? 'bg-blue-100 text-blue-700 shadow-sm' 
                : 'bg-white/70 text-gray-600 hover:bg-blue-50 hover:text-blue-600'
            }`}
          >
            📋 Tất cả
          </button>
          <button
            onClick={() => setSortFilter('newest')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              sortFilter === 'newest' 
                ? 'bg-green-100 text-green-700 shadow-sm' 
                : 'bg-white/70 text-gray-600 hover:bg-green-50 hover:text-green-600'
            }`}
          >
            🆕 Mới nhất
          </button>
          <button
            onClick={() => setSortFilter('popular')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              sortFilter === 'popular' 
                ? 'bg-orange-100 text-orange-700 shadow-sm' 
                : 'bg-white/70 text-gray-600 hover:bg-orange-50 hover:text-orange-600'
            }`}
          >
            🔥 Phổ biến
          </button>
          <button
            onClick={() => setSortFilter('unanswered')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              sortFilter === 'unanswered' 
                ? 'bg-red-100 text-red-700 shadow-sm' 
                : 'bg-white/70 text-gray-600 hover:bg-red-50 hover:text-red-600'
            }`}
          >
            ❓ Chưa trả lời
          </button>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all"
            >
              ✖️ Xóa tìm kiếm
            </button>
          )}
        </div>

        {/* Form tạo bài viết */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                    <span className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-white mr-3">✏️</span>
                    Tạo bài viết mới
                  </h2>
                  <button
                    onClick={() => setShowCreateForm(false)}
                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <form onSubmit={handleCreatePost} className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      📝 Tiêu đề bài viết
                    </label>
                    <input
                      type="text"
                      value={newPost.title}
                      onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm hover:shadow-md"
                      placeholder="Nhập tiêu đề thú vị cho bài viết của bạn..."
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      💭 Nội dung
                    </label>
                    <textarea
                      value={newPost.content}
                      onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                      rows={10}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm hover:shadow-md resize-none"
                      placeholder="Chia sẻ ý tưởng, kinh nghiệm, hoặc đặt câu hỏi của bạn..."
                      required
                    />
                    <div className="text-xs text-gray-500 mt-2 flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
                      </svg>
                      Bài viết sẽ được xem xét và phê duyệt trước khi hiển thị công khai
                    </div>
                  </div>
                  <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="submit"
                      className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-medium flex items-center space-x-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      <span>Đăng bài</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Danh sách bài viết */}
        <div className="grid gap-6">
          {getFilteredAndSortedPosts().length === 0 ? (
            <div className="text-center py-16 bg-white/50 backdrop-blur-sm rounded-2xl shadow-lg">
              <div className="text-6xl mb-4">
                {searchQuery ? '�' : '�📝'}
              </div>
              <div className="text-gray-500 text-xl mb-4">
                {searchQuery 
                  ? `Không tìm thấy bài viết cho "${searchQuery}"` 
                  : sortFilter === 'unanswered' 
                    ? 'Không có bài viết chưa được trả lời'
                    : 'Chưa có bài viết nào'
                }
              </div>
              <p className="text-gray-400 mb-6">
                {searchQuery 
                  ? 'Thử tìm kiếm với từ khóa khác hoặc xóa bộ lọc'
                  : 'Hãy là người đầu tiên chia sẻ ý tưởng của bạn!'
                }
              </p>
              {searchQuery ? (
                <button
                  onClick={() => setSearchQuery('')}
                  className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white px-8 py-3 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-medium mr-4"
                >
                  Xóa tìm kiếm
                </button>
              ) : null}
              {currentUser && (
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-medium"
                >
                  Tạo bài viết đầu tiên
                </button>
              )}
            </div>
          ) : (
            getFilteredAndSortedPosts().map((post, index) => (
              <div
                key={post.id}
                className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer border border-white/50 hover:border-blue-200 transform hover:-translate-y-1"
                onClick={() => handlePostClick(post.id)}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className={`w-3 h-3 rounded-full ${
                          post.status === 'approved' ? 'bg-green-500' :
                          post.status === 'pending' ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}></div>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                          post.status === 'approved' ? 'bg-green-100 text-green-700' :
                          post.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {post.status === 'approved' ? 'Đã duyệt' :
                           post.status === 'pending' ? 'Chờ duyệt' :
                           'Từ chối'}
                        </span>
                        <span className="text-xs text-gray-500">#{index + 1}</span>
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors mb-3 line-clamp-2">
                        {highlightText(post.title, searchQuery)}
                      </h2>
                      <div className="text-gray-600 line-clamp-3 leading-relaxed">
                        {highlightText(
                          post.content.length > 200 
                            ? `${post.content.substring(0, 200)}...` 
                            : post.content,
                          searchQuery
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-100">
                    <div className="flex items-center space-x-6">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">{post.author?.user?.name?.charAt(0)?.toUpperCase()}</span>
                        </div>
                        <span className="font-medium text-gray-700">{post.author?.user?.name}</span>
                        {post.author?.user?.role !== 'ThanhVien' && (
                          <span className={`ml-2 px-2 py-1 text-xs rounded-full font-medium ${
                            post.author?.user?.role === 'Admin' ? 'bg-red-100 text-red-700' :
                            post.author?.user?.role === 'BCN' ? 'bg-purple-100 text-purple-700' :
                            post.author?.user?.role === 'TruongBan' ? 'bg-orange-100 text-orange-700' : ''
                          }`}>
                            {post.author?.user?.role === 'Admin' ? '👑 Admin' :
                             post.author?.user?.role === 'BCN' ? '⭐ BCN' :
                             post.author?.user?.role === 'TruongBan' ? '🎯 Trưởng ban' : ''}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center text-blue-600">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <span className="font-medium">{post.comments?.length || 0}</span>
                      </div>
                      <div className="flex items-center text-green-600">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span className="font-medium">{post.views}</span>
                      </div>
                    </div>
                    <div className="text-gray-400 font-medium">{formatDate(post.createdAt)}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Thông báo đăng nhập */}
        {!currentUser && (
          <div className="mt-12 text-center py-12 bg-gradient-to-r from-blue-100/50 to-purple-100/50 backdrop-blur-sm rounded-2xl border border-blue-200/50">
            <div className="text-4xl mb-4">🔐</div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Tham gia thảo luận ngay!</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">Đăng nhập để tham gia thảo luận, tạo bài viết và kết nối với cộng đồng CLB IT</p>
            <button
              onClick={() => navigate('/login')}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-medium"
            >
              Đăng nhập ngay
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
