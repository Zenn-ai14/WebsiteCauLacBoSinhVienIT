import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';

export default function ForumPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', content: '' });

  useEffect(() => {
    fetchCurrentUser();
    fetchPost();
  }, [id]);

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const res = await api.get('/auth/me');
        setCurrentUser(res.data);
      }
    } catch (err) {
      console.error('Error fetching current user:', err);
    }
  };

  const fetchPost = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get(`/forum/posts/${id}`);
      setPost(res.data);
      setComments(res.data.comments);
    } catch (err) {
      console.error('Error fetching post:', err);
      if (err.response?.status === 403) {
        setError('Bài viết chưa được phê duyệt hoặc bạn không có quyền xem');
      } else if (err.response?.status === 404) {
        setError('Không tìm thấy bài viết');
      } else if (err.response?.status === 401) {
        setError('Bài viết này yêu cầu đăng nhập để xem');
      } else {
        setError('Không thể tải bài viết');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      navigate('/login');
      return;
    }

    if (!newComment.trim()) {
      setError('Vui lòng nhập nội dung bình luận');
      return;
    }

    try {
      const res = await api.post(`/forum/posts/${id}/comments`, {
        content: newComment
      });
      
      setComments([...comments, res.data.comment]);
      setNewComment('');
      setSuccess('Thêm bình luận thành công!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể thêm bình luận');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa bình luận này?')) {
      return;
    }

    try {
      await api.delete(`/forum/comments/${commentId}`);
      setComments(comments.filter(comment => comment.id !== commentId));
      setSuccess('Xóa bình luận thành công!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể xóa bình luận');
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa bài viết này?')) {
      return;
    }

    try {
      await api.delete(`/forum/posts/${id}`);
      setSuccess('Xóa bài viết thành công!');
      setTimeout(() => {
        navigate('/forum');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể xóa bài viết');
    }
  };

  const handleStartEdit = () => {
    setEditForm({ title: post.title, content: post.content });
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditForm({ title: '', content: '' });
  };

  const handleUpdatePost = async (e) => {
    e.preventDefault();
    if (!editForm.title.trim() || !editForm.content.trim()) {
      setError('Vui lòng nhập đầy đủ tiêu đề và nội dung');
      return;
    }

    try {
      // Kiểm tra xem có phải tác giả đang sửa không (trước khi update)
      const isAuthor = currentUser?.member?.id === post?.author?.id;
      
      await api.put(`/forum/posts/${id}`, editForm);
      
      // Fetch lại dữ liệu bài viết để đảm bảo có đầy đủ thông tin
      await fetchPost();
      
      setIsEditing(false);
      
      const message = isAuthor 
        ? 'Cập nhật bài viết thành công!'
        : 'Cập nhật bài viết thành công! Bài viết sẽ được xem xét lại.';
        
      setSuccess(message);
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể cập nhật bài viết');
    }
  };

  const canEditPost = () => {
    if (!currentUser || !post) return false;
    
    // Admin và BCN có thể sửa mọi bài viết
    if (currentUser.role === 'Admin' || currentUser.role === 'BCN') {
      return true;
    }
    
    // Tác giả có thể sửa bài viết của mình - kiểm tra qua member id
    return currentUser.member?.id === post.author?.id;
  };

  const canDeletePost = () => {
    if (!currentUser || !post) return false;
    
    // Admin và BCN có thể xóa mọi bài viết  
    if (currentUser.role === 'Admin' || currentUser.role === 'BCN') {
      return true;
    }
    
    // Tác giả có thể xóa bài viết của mình - kiểm tra qua member id
    return currentUser.member?.id === post.author?.id;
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Đang tải...</div>
      </div>
    );
  }

  if (error && !post) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-lg mb-4">{error}</div>
          <button
            onClick={() => navigate('/forum')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Quay lại diễn đàn
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm shadow-xl sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="h-12 w-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">💬</span>
              </div>
              <div>
                <div className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">CLB SV IT</div>
                <div className="text-sm text-gray-500">Trường Đại học Đà Lạt</div>
              </div>
            </div>
            <nav className="hidden md:flex space-x-6">
              <Link 
                to="/" 
                className="text-gray-600 hover:text-blue-600 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:bg-blue-50"
              >
                Trang chủ
              </Link>
              <Link 
                to="/#about" 
                className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-blue-50"
              >
                Giới thiệu
              </Link>
              <Link 
                to="/events" 
                className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-blue-50"
              >
                Sự kiện
              </Link>
              <Link 
                to="/posts" 
                className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-blue-50"
              >
                Bài viết
              </Link>
              <Link 
                to="/forum" 
                className="text-blue-600 bg-gradient-to-r from-blue-100 to-purple-100 px-3 py-2 rounded-lg text-sm font-medium transition-all"
              >
                Diễn đàn
              </Link>
              <Link 
                to="/documents" 
                className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-blue-50"
              >
                Tài liệu
              </Link>
            </nav>
            
            {/* User Authentication */}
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
            
            {/* Mobile menu button */}
            <div className="md:hidden">
              <button className="text-gray-500 hover:text-gray-600 focus:outline-none focus:text-gray-600">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumb Navigation */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <nav className="flex items-center space-x-2 text-sm text-gray-600">
            <Link 
              to="/" 
              className="hover:text-blue-600 transition-colors flex items-center space-x-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span>Trang chủ</span>
            </Link>
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 111.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
            <Link 
              to="/forum" 
              className="hover:text-blue-600 transition-colors"
            >
              Diễn đàn
            </Link>
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 111.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
            <span className="text-gray-900 font-medium">{post?.title || 'Chi tiết bài viết'}</span>
          </nav>
        </div>
      </div>

      <div className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Thông báo */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-300 text-red-700 rounded-lg">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-4 bg-green-100 border border-green-300 text-green-700 rounded-lg">
            {success}
          </div>
        )}

        {/* Bài viết */}
        {post && (
          <>
            {isEditing ? (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-xl font-semibold mb-4">Chỉnh sửa bài viết</h2>
                <form onSubmit={handleUpdatePost}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tiêu đề</label>
                    <input
                      type="text"
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nội dung</label>
                    <textarea
                      rows={10}
                      value={editForm.content}
                      onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Lưu thay đổi
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <div className="mb-4">
                  <div className="flex justify-between items-start mb-4">
                    <h1 className="text-2xl font-bold text-gray-900">{post.title}</h1>
                    {(canEditPost() || canDeletePost()) && (
                      <div className="flex space-x-2">
                        {canEditPost() && (
                          <button
                            onClick={handleStartEdit}
                            className="flex items-center px-3 py-1 text-sm bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-md transition-colors"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Sửa
                          </button>
                        )}
                        {canDeletePost() && (
                          <button
                            onClick={handleDeletePost}
                            className="flex items-center px-3 py-1 text-sm bg-red-100 text-red-700 hover:bg-red-200 rounded-md transition-colors"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Xóa
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center text-sm text-gray-500 mb-4">
                    <span className="flex items-center mr-6">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      {post.author?.user?.name || 'Unknown User'}
                      {post.author?.user?.role !== 'ThanhVien' && (
                        <span className="ml-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                          {post.author?.user?.role === 'Admin' ? 'Admin' :
                           post.author?.user?.role === 'BCN' ? 'BCN' :
                           post.author?.user?.role === 'TruongBan' ? 'Trưởng ban' : ''}
                        </span>
                      )}
                    </span>
                    <span className="flex items-center mr-6">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {formatDate(post.createdAt)}
                    </span>
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      {post.views} lượt xem
                    </span>
                  </div>
                </div>
                
                <div className="prose max-w-none">
                  <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                    {post.content}
                  </div>
                </div>
              </div>
            )}

            {/* Form bình luận */}
            {currentUser ? (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="text-lg font-semibold mb-4">Thêm bình luận</h3>
                <form onSubmit={handleAddComment}>
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Nhập bình luận của bạn..."
                  />
                  <div className="mt-3 flex justify-end">
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      Đăng bình luận
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="bg-blue-50 rounded-lg p-6 mb-6 text-center">
                <p className="text-gray-700 mb-4">Đăng nhập để thêm bình luận</p>
                <button
                  onClick={() => navigate('/login')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Đăng nhập
                </button>
              </div>
            )}

            {/* Danh sách bình luận */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">
                Bình luận ({comments.length})
              </h3>
              
              {comments.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
                </div>
              ) : (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div key={comment.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center mb-2">
                            <span className="font-medium text-gray-900 mr-2">
                              {comment.author.user.name}
                            </span>
                            {comment.author.user.role !== 'ThanhVien' && (
                              <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded mr-2">
                                {comment.author.user.role === 'Admin' ? 'Admin' :
                                 comment.author.user.role === 'BCN' ? 'BCN' :
                                 comment.author.user.role === 'TruongBan' ? 'Trưởng ban' : ''}
                              </span>
                            )}
                            <span className="text-sm text-gray-500">
                              {formatDate(comment.createdAt)}
                            </span>
                          </div>
                          <div className="text-gray-800 whitespace-pre-wrap">
                            {comment.content}
                          </div>
                        </div>
                        {currentUser && (currentUser.role === 'Admin' || comment.authorId === currentUser.member?.id) && (
                          <button
                            onClick={() => handleDeleteComment(comment.id)}
                            className="ml-4 text-red-600 hover:text-red-700 transition-colors"
                            title="Xóa bình luận"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
        </div>
      </div>
    </div>
  );
}
