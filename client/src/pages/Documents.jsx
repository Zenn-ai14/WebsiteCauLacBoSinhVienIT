import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { setAuthToken } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';

export default function Documents() {
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Kiểm tra đăng nhập và quyền người dùng
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setAuthToken(token);
      setIsLoggedIn(true);
      setUser(JSON.parse(userData));
    } else {
      setIsLoggedIn(false);
      setUser(null);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuthToken(null);
    setIsLoggedIn(false);
    setUser(null);
    navigate('/login');
  };

  const [documents, setDocuments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [newDocument, setNewDocument] = useState({
    title: '',
    description: '',
    fileUrl: '',
    categoryId: '',
    tags: ''
  });

  const fetchCategories = async () => {
    try {
      const res = await api.get('/documents/categories');
      setCategories(res.data);
    } catch (err) {
      console.error('Lỗi khi tải danh mục tài liệu:', err);
    }
  };

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      let url = '/documents';
      if (selectedCategory) {
        url = `/documents/category/${selectedCategory}`;
      }
      const res = await api.get(url);
      setDocuments(res.data);
      setError('');
    } catch (err) {
      console.error('Lỗi khi tải danh sách tài liệu:', err);
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi tải tài liệu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchDocuments();
  }, [selectedCategory]);

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value === 'all' ? null : e.target.value);
  };

  const handleViewDocument = async (docId) => {
    try {
      await api.put(`/documents/${docId}/view`);
      // Cập nhật lại danh sách tài liệu để hiển thị số lượt xem mới
      fetchDocuments();
    } catch (err) {
      console.error('Lỗi khi cập nhật lượt xem:', err);
    }
  };

  const handleChange = (e) => {
    setNewDocument({ ...newDocument, [e.target.name]: e.target.value });
  };

  const handleDelete = async (documentId) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa tài liệu này?')) {
      try {
        await api.delete(`/documents/${documentId}`);
        setSuccess('Xóa tài liệu thành công!');
        fetchDocuments();
      } catch (err) {
        setError(err.response?.data?.message || 'Có lỗi xảy ra khi xóa tài liệu');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    try {
      if (!newDocument.title || !newDocument.description || !newDocument.fileUrl || !newDocument.categoryId || newDocument.categoryId === '') {
        setError('Vui lòng điền đầy đủ thông tin và chọn danh mục');
        return;
      }

      console.log('Sending document data:', {
        ...newDocument,
        tags: newDocument.tags ? newDocument.tags.split(',').map(tag => tag.trim()) : []
      });

      await api.post('/documents', {
        ...newDocument,
        categoryId: parseInt(newDocument.categoryId), // Đảm bảo categoryId là số
        tags: newDocument.tags ? newDocument.tags.split(',').map(tag => tag.trim()) : []
      });
      
      setSuccess('Tài liệu đã được tải lên thành công!');
      setNewDocument({
        title: '',
        description: '',
        fileUrl: '',
        categoryId: '',
        tags: ''
      });
      setShowForm(false);
      fetchDocuments();
      
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi tải lên tài liệu');
    }
  };

  // Lọc tài liệu theo từ khóa tìm kiếm
  const filteredDocuments = documents.filter(doc => 
    doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (doc.tags && doc.tags.some && doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  const getCategoryIcon = (categoryName) => {
    switch (categoryName?.toLowerCase()) {
      case 'programming': case 'lập trình': return '💻';
      case 'design': case 'thiết kế': return '🎨';
      case 'database': case 'cơ sở dữ liệu': return '🗄️';
      case 'network': case 'mạng máy tính': return '🌐';
      case 'security': case 'bảo mật': return '🔒';
      case 'mobile': case 'di động': return '📱';
      case 'web': case 'web development': return '🌍';
      case 'ai': case 'artificial intelligence': return '🤖';
      case 'data science': case 'khoa học dữ liệu': return '📊';
      default: return '📄';
    }
  };

  const getFileExtension = (filename) => {
    return filename.split('.').pop().toUpperCase();
  };

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    switch (ext) {
      case 'pdf': return '📕';
      case 'doc': case 'docx': return '📘';
      case 'xls': case 'xlsx': return '📗';
      case 'ppt': case 'pptx': return '📙';
      case 'zip': case 'rar': return '📦';
      case 'jpg': case 'jpeg': case 'png': case 'gif': return '🖼️';
      case 'mp4': case 'avi': case 'mov': return '🎬';
      case 'mp3': case 'wav': return '🎵';
      default: return '📄';
    }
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

  if (loading && documents.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
          <div className="text-lg text-gray-700">Đang tải tài liệu...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      {/* Header Navigation */}
      <header className="bg-white/80 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="h-12 w-12 bg-gradient-to-br from-emerald-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">📚</span>
              </div>
              <div>
                <div className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">CLB SV IT</div>
                <div className="text-sm text-gray-500">Thư Viện Tài Liệu</div>
              </div>
            </div>
            <nav className="hidden md:flex space-x-6">
              <Link to="/" className="text-gray-600 hover:text-emerald-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-emerald-50">Trang chủ</Link>
              <Link to="/#about" className="text-gray-600 hover:text-emerald-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-emerald-50">Giới thiệu</Link>
              <Link to="/#events" className="text-gray-600 hover:text-emerald-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-emerald-50">Sự kiện</Link>
              <Link to="/posts" className="text-gray-600 hover:text-emerald-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-emerald-50">Bài viết</Link>
              <Link to="/forum" className="text-gray-600 hover:text-emerald-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-emerald-50">Diễn đàn</Link>
              <Link to="/documents" className="text-emerald-600 bg-gradient-to-r from-emerald-100 to-blue-100 px-4 py-2 rounded-lg text-sm font-medium shadow-sm">Tài liệu</Link>
            </nav>
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">{user.name?.charAt(0)?.toUpperCase()}</span>
                    </div>
                    <span className="text-gray-700 font-medium">{user.name}</span>
                  </div>
                  {(user.role === 'Admin' || user.role === 'BCN' || user.role === 'TruongBan') && (
                    <Link 
                      to="/dashboard" 
                      className="bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                    >
                      Dashboard
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <Link 
                  to="/login" 
                  className="bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  Đăng nhập
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Header */}
      <div className="bg-gradient-to-r from-emerald-600 via-blue-600 to-teal-700 text-white shadow-2xl">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold mb-3 flex items-center">
                📚 Thư viện tài liệu CLB IT
                <span className="ml-4 text-lg bg-white/20 px-3 py-1 rounded-full">
                  {documents.length} tài liệu
                </span>
              </h1>
              <p className="text-emerald-100 text-lg max-w-2xl">
                Kho tàng kiến thức công nghệ thông tin dành cho các thành viên CLB - Học hỏi, chia sẻ và phát triển cùng nhau
              </p>
              <div className="flex items-center mt-4 space-x-6 text-emerald-200">
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  Tài liệu chất lượng cao
                </div>
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M12 14l9-5-9-5-9 5 9 5z"/><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"/>
                  </svg>
                  Cập nhật thường xuyên
                </div>
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"/>
                  </svg>
                  Đa dạng chuyên môn
                </div>
              </div>
            </div>
            {user && (
              <div className="flex flex-col items-end space-y-3">
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center space-x-2 border border-white/20"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="font-medium">Chia sẻ tài liệu</span>
                </button>
                <p className="text-emerald-200 text-sm">Đóng góp kiến thức cho cộng đồng</p>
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
              <div className="relative">
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Tìm kiếm tài liệu, tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-3 w-80 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent shadow-sm"
                />
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"/>
                </svg>
                <select 
                  value={selectedCategory || 'all'} 
                  onChange={handleCategoryChange}
                  className="bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="all">Tất cả danh mục</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center space-x-3 text-sm text-gray-600">
              <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-medium">
                {filteredDocuments?.length || documents.length} tài liệu
              </span>
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                {categories.length} danh mục
              </span>
            </div>
          </div>
        </div>

      {/* Danh sách tài liệu */}
      {filteredDocuments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocuments.map(doc => (
            <div key={doc.id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 border border-gray-200">
              <div className="p-6">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">{doc.title}</h3>
                  {user && (user.role === 'Admin' || user.role === 'BCN') && (
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="text-red-500 hover:text-red-700"
                      title="Xóa tài liệu"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
                
                <div className="flex items-center text-xs text-gray-500 mb-3">
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full mr-2">
                    {doc.category?.name || 'Chưa phân loại'}
                  </span>
                  <span className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="mr-1">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    {doc.views || 0}
                  </span>
                </div>
                
                {doc.description && (
                  <p className="text-gray-600 mb-4 line-clamp-2">{doc.description}</p>
                )}
                
                <div className="flex flex-wrap gap-1 mb-4">
                  {doc.tags && doc.tags.split(',').map((tag, index) => (
                    <span key={index} className="bg-gray-100 text-gray-600 px-2 py-1 text-xs rounded">
                      {tag.trim()}
                    </span>
                  ))}
                </div>

                <div className="flex flex-col space-y-2 text-xs text-gray-500">
                  <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="mr-1">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {doc.uploadedBy?.user?.name || 'Unknown'}
                  </div>
                  <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="mr-1">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {formatDate(doc.createdAt)}
                  </div>
                </div>

                <a 
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer" 
                  onClick={() => handleViewDocument(doc.id)}
                  className="mt-4 inline-flex items-center text-[#1E40AF] hover:underline"
                >
                  <span>Xem tài liệu</span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="ml-1">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-500">Không có tài liệu nào phù hợp</div>
        </div>
      )}

      {/* Form thêm tài liệu */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h3 className="text-xl font-bold mb-4">Thêm tài liệu mới</h3>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Tiêu đề</label>
                <input
                  type="text"
                  name="title"
                  value={newDocument.title}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  required
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Mô tả</label>
                <textarea
                  name="description"
                  value={newDocument.description}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  rows="3"
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">URL tài liệu</label>
                <input
                  type="url"
                  name="fileUrl"
                  value={newDocument.fileUrl}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  placeholder="https://example.com/document.pdf"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Nhập URL đến tài liệu (Google Drive, Dropbox, v.v.)
                </p>
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Danh mục</label>
                <select
                  name="categoryId"
                  value={newDocument.categoryId}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  required
                >
                  <option value="">Chọn danh mục</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="mb-6">
                <label className="block text-gray-700 mb-2">Tags</label>
                <input
                  type="text"
                  name="tags"
                  value={newDocument.tags}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  placeholder="Nhập tags cách nhau bởi dấu phẩy"
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border rounded hover:bg-gray-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white rounded"
                >
                  Thêm tài liệu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
