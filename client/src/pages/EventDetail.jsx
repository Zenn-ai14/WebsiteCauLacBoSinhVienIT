import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, setAuthToken } from '../services/api';
import EventAttendance from '../components/EventAttendance';
import QRScanner from '../components/QRScanner';
import QRCode from 'react-qr-code';

export default function EventDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [user, setUser] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);

  useEffect(() => {
    // Check and set authentication token
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setAuthToken(token);
      setUser(JSON.parse(userData));
    }
    
    loadEventData();
  }, [id]);

  // Check if event is currently active (can be attended)
  const isEventActive = () => {
    if (!event) return false;
    
    const now = new Date();
    const eventStart = new Date(event.startTime);
    const eventEnd = new Date(event.endTime);
    
    return now >= eventStart && now <= eventEnd && event.status === 'ongoing';
  };

  // Get event time status message
  const getEventTimeStatus = () => {
    if (!event) return '';
    
    const now = new Date();
    const eventStart = new Date(event.startTime);
    const eventEnd = new Date(event.endTime);
    
    if (now < eventStart) {
      return 'Sự kiện chưa bắt đầu';
    }
    if (now > eventEnd) {
      return 'Sự kiện đã kết thúc';
    }
    if (event.status !== 'ongoing') {
      return 'Sự kiện không trong thời gian diễn ra';
    }
    return 'Sự kiện đang diễn ra';
  };

  const loadEventData = async () => {
    try {
      // First load event details
      const eventRes = await api.get(`/events/${id}`);
      setEvent(eventRes.data);

      // Then try to get attendance data
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      if (token && userData) {
        try {
          const statsRes = await api.get(`/events/${id}/attendance`);
          setStats(statsRes.data);
        } catch (statsErr) {
          // If there's an authorization error, just skip showing stats
          console.log('Không có quyền xem thống kê điểm danh');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải thông tin sự kiện');
    } finally {
      setLoading(false);
    }
  };

  const handleAttendanceSuccess = () => {
    setSuccess('Điểm danh thành công!');
    loadEventData(); // Reload stats
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleScanSuccess = (result) => {
    setScanResult(result);
    setShowScanner(false);
    setShowImageUpload(false);
    if (result.success) {
      setSuccess(result.message);
      setTimeout(() => {
        setSuccess('');
        setScanResult(null);
      }, 5000);
    }
  };

  const downloadQRCode = async () => {
    if (!event.qrCode) return;
    
    try {
      const qrData = JSON.stringify({ eventId: event.id, code: event.qrCode });
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrData)}`;
      
      // Fetch the image as blob
      const response = await fetch(qrCodeUrl);
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `QR-${event.title.replace(/[^a-zA-Z0-9]/g, '_')}-${event.id}.png`;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      // Show success message
      setSuccess('QR code đã được tải về máy thành công!');
      setTimeout(() => setSuccess(''), 3000);
      
    } catch (error) {
      console.error('Lỗi khi tải QR code:', error);
      setError('Không thể tải QR code. Vui lòng thử lại.');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      // Use Html5Qrcode to scan from file
      const { Html5Qrcode } = await import('html5-qrcode');
      const html5QrCode = new Html5Qrcode("qr-reader");
      
      const decodedText = await html5QrCode.scanFile(file, true);
      
      // Process the scanned result
      try {
        const qrData = JSON.parse(decodedText);
        if (qrData.eventId && qrData.code) {
          // Call attendance API
          const token = localStorage.getItem('token');
          const userData = localStorage.getItem('user');
          const user = userData ? JSON.parse(userData) : null;
          
          const response = await api.post('/attendances/checkin-qr', {
            qrData: decodedText,
            email: user?.email || ''
          });
          
          handleScanSuccess({
            success: true,
            message: 'Điểm danh thành công từ hình ảnh!',
            eventTitle: event.title,
            isMember: response.data.isMember
          });
        } else {
          throw new Error('QR code không hợp lệ');
        }
      } catch (parseError) {
        handleScanSuccess({
          success: false,
          message: 'QR code không đúng định dạng hoặc không hợp lệ cho sự kiện này',
          eventTitle: event.title
        });
      }
    } catch (error) {
      console.error('Lỗi khi quét hình ảnh:', error);
      handleScanSuccess({
        success: false,
        message: 'Không thể đọc QR code từ hình ảnh này. Vui lòng thử hình ảnh khác.',
        eventTitle: event.title
      });
    } finally {
      // Reset file input
      event.target.value = '';
    }
  };

  const handleDeleteEvent = async () => {
    try {
      // Kiểm tra xem sự kiện có người điểm danh không
      let confirmMessage = 'Bạn có chắc chắn muốn xóa sự kiện này?';
      
      if (stats && stats.totalAttendance > 0) {
        confirmMessage = `⚠️ CẢNH BÁO: Sự kiện này đã có ${stats.totalAttendance} lượt điểm danh!\n\nViệc xóa sự kiện sẽ:\n- Xóa vĩnh viễn sự kiện\n- Xóa tất cả ${stats.totalAttendance} bản ghi điểm danh\n- Không thể khôi phục\n\nBạn có chắc chắn muốn tiếp tục?`;
      }
      
      if (!window.confirm(confirmMessage)) {
        return;
      }

      await api.delete(`/events/${id}`);
      setSuccess('Xóa sự kiện thành công!');
      setTimeout(() => {
        navigate('/events');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi xóa sự kiện');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
          {error || 'Không tìm thấy sự kiện'}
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
                <span className="text-white font-bold text-xl">📅</span>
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
                className="text-blue-600 bg-gradient-to-r from-blue-100 to-purple-100 px-3 py-2 rounded-lg text-sm font-medium transition-all"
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
                className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-blue-50"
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
              {user ? (
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">{user.name?.charAt(0)?.toUpperCase()}</span>
                    </div>
                    <span className="text-gray-700 font-medium">{user.name}</span>
                  </div>
                  {(user.role === 'Admin' || user.role === 'BCN' || user.role === 'TruongBan') && (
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
                      setAuthToken(null);
                      navigate('/login');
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
              to="/events" 
              className="hover:text-blue-600 transition-colors"
            >
              Sự kiện
            </Link>
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 111.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
            <span className="text-gray-900 font-medium">{event?.name || event?.title || 'Chi tiết sự kiện'}</span>
          </nav>
        </div>
      </div>
      
      <div className="py-8 px-4 md:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-r from-blue-600 to-blue-400 rounded-2xl shadow-lg p-6 md:p-8 mb-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="text-white">
              <h1 className="text-3xl font-bold mb-2">{event.title}</h1>
              <p className="text-blue-100">{event.description}</p>
              <div className="mt-2 flex flex-wrap gap-3">
                <span className="inline-flex items-center bg-blue-500/30 px-3 py-1 rounded-full text-sm">
                  🕒 {new Date(event.startTime).toLocaleString()}
                </span>
                {event.location && (
                  <span className="inline-flex items-center bg-blue-500/30 px-3 py-1 rounded-full text-sm">
                    📍 {event.location}
                  </span>
                )}
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                  {
                    'upcoming': 'bg-yellow-500/30',
                    'ongoing': 'bg-green-500/30',
                    'completed': 'bg-gray-500/30',
                    'cancelled': 'bg-red-500/30'
                  }[event.status]
                }`}>
                  {
                    {
                      'upcoming': '⏳ Sắp diễn ra',
                      'ongoing': '▶️ Đang diễn ra',
                      'completed': '✅ Đã kết thúc',
                      'cancelled': '❌ Đã hủy'
                    }[event.status]
                  }
                </span>
              </div>
            </div>
            
            {/* Chỉ hiển thị nút xóa sự kiện */}
            {(user?.role === 'Admin' || user?.role === 'BCN' || event.createdBy === user?.id) && (
              <div className="flex space-x-4">
                <button
                  onClick={handleDeleteEvent}
                  className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
                >
                  Xóa sự kiện
                </button>
              </div>
            )}
          </div>
        </div>

        {success && (
          <div className="mb-6 bg-green-100 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
            <span className="text-xl">✓</span>
            {success}
          </div>
        )}
        {error && (
          <div className="mb-6 bg-red-100 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
            <span className="text-xl">⚠</span>
            {error}
          </div>
        )}

        {/* Only EventAttendance section if we have the stats (authorized) */}
        {stats && (
          <div className="mb-6">
            <EventAttendance 
              event={event}
              onSuccess={handleAttendanceSuccess}
              showAttendanceList={user?.role === 'Admin' || user?.role === 'BCN' || user?.role === 'TruongBan'}
            />
          </div>
        )}

        {/* Điểm danh section for all logged in users */}
        {user && (
          <div className="mt-8">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl shadow-lg border border-blue-200 p-8">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
                  <span className="text-white text-2xl">📋</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Điểm danh sự kiện</h3>
                <p className="text-gray-600">Quét mã QR để xác nhận tham gia</p>
              </div>
              
              {/* Event time status warning */}
              {!isEventActive() && (
                <div className="mb-8 p-6 bg-amber-50 border border-amber-200 rounded-xl text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-amber-100 rounded-full mb-3">
                    <span className="text-amber-600 text-xl">⚠️</span>
                  </div>
                  <div className="text-amber-800 font-semibold mb-2">
                    {getEventTimeStatus()}
                  </div>
                  <div className="text-amber-700 text-sm">
                    {event.status !== 'ongoing' && 'Sự kiện phải có trạng thái "Đang diễn ra" để có thể điểm danh.'}
                    {event.status === 'ongoing' && new Date() < new Date(event.startTime) && 
                      `Sự kiện sẽ bắt đầu lúc: ${new Date(event.startTime).toLocaleString()}`}
                    {event.status === 'ongoing' && new Date() > new Date(event.endTime) && 
                      `Sự kiện đã kết thúc lúc: ${new Date(event.endTime).toLocaleString()}`}
                  </div>
                </div>
              )}
              
              {/* Show QR Code if available for this event and event is active */}
              {event.qrCode && isEventActive() && (
                <div className="mb-8 text-center">
                  <div className="inline-block p-6 bg-white rounded-2xl shadow-md border border-gray-200">
                    <QRCode 
                      value={JSON.stringify({ eventId: event.id, code: event.qrCode })} 
                      size={180}
                      style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                    />
                  </div>
                  <p className="text-gray-600 mt-4 mb-2">
                    Quét mã QR này để điểm danh
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    {event.title}
                  </p>
                  
                  <button
                    onClick={downloadQRCode}
                    className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    <span>�</span>
                    Tải QR code
                  </button>
                </div>
              )}
              
              {/* Show grayed out QR if event is not active */}
              {event.qrCode && !isEventActive() && (
                <div className="mb-8 text-center opacity-60">
                  <div className="inline-block p-6 bg-gray-100 rounded-2xl border border-gray-300">
                    <QRCode 
                      value={JSON.stringify({ eventId: event.id, code: event.qrCode })} 
                      size={180}
                      style={{ height: "auto", maxWidth: "100%", width: "100%", filter: "grayscale(100%)" }}
                    />
                  </div>
                  <p className="text-gray-500 mt-4">
                    Mã QR không khả dụng
                  </p>
                </div>
              )}
              
              {scanResult && (
                <div className={`mb-6 p-5 rounded-xl border-l-4 ${
                  scanResult.success 
                    ? 'bg-green-50 border-green-400 text-green-800' 
                    : 'bg-red-50 border-red-400 text-red-800'
                }`}>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xl">{scanResult.success ? '✅' : '❌'}</span>
                    <span className="font-semibold">{scanResult.message}</span>
                  </div>
                  {scanResult.eventTitle && (
                    <div className="text-sm opacity-80">
                      <strong>Sự kiện:</strong> {scanResult.eventTitle}
                    </div>
                  )}
                  {scanResult.isMember !== undefined && (
                    <div className="text-sm opacity-80">
                      <strong>Trạng thái:</strong> {scanResult.isMember ? 'Thành viên' : 'Khách'}
                    </div>
                  )}
                </div>
              )}

              {!showScanner && !showImageUpload ? (
                <div className="text-center">
                  <div className="text-gray-600 mb-6">
                    {isEventActive() ? (
                      event.qrCode ? 
                        "Sử dụng camera hoặc tải ảnh để quét mã QR" :
                        "Quét mã QR được cung cấp tại sự kiện"
                    ) : (
                      "Chức năng điểm danh tạm thời không khả dụng"
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4 max-w-sm mx-auto">
                    <button
                      onClick={() => setShowScanner(true)}
                      disabled={!isEventActive()}
                      className={`flex items-center justify-center gap-3 py-4 px-6 rounded-xl font-medium transition-all duration-200 ${
                        isEventActive() 
                          ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg transform hover:-translate-y-0.5' 
                          : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      <span className="text-xl">📱</span>
                      Quét bằng Camera
                    </button>
                    
                    <button
                      onClick={() => setShowImageUpload(true)}
                      disabled={!isEventActive()}
                      className={`flex items-center justify-center gap-3 py-4 px-6 rounded-xl font-medium transition-all duration-200 ${
                        isEventActive() 
                          ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-md hover:shadow-lg transform hover:-translate-y-0.5' 
                          : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      <span className="text-xl">🖼️</span>
                      Quét từ Hình ảnh
                    </button>
                  </div>
                  
                  <p className="text-sm text-gray-500 mt-6">
                    {isEventActive() 
                      ? 'Chỉ có thể điểm danh trong thời gian sự kiện diễn ra'
                      : 'Sự kiện phải đang diễn ra để có thể điểm danh'
                    }
                  </p>
                </div>
              ) : showScanner ? (
                <div className="bg-white rounded-xl p-6 border border-gray-200">
                  <div className="text-center mb-4">
                    <button
                      onClick={() => setShowScanner(false)}
                      className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      <span>←</span>
                      Quay lại
                    </button>
                  </div>
                  <QRScanner onSuccess={handleScanSuccess} />
                </div>
              ) : showImageUpload ? (
                <div className="bg-white rounded-xl p-6 border border-gray-200">
                  <div className="text-center mb-6">
                    <button
                      onClick={() => setShowImageUpload(false)}
                      className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors mb-4"
                    >
                      <span>←</span>
                      Quay lại
                    </button>
                    <h4 className="text-lg font-semibold text-gray-800">Tải ảnh QR Code</h4>
                    <p className="text-gray-600 text-sm mt-2">Chọn ảnh chứa mã QR từ thiết bị của bạn</p>
                  </div>
                  
                  <div className="max-w-xs mx-auto">
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-purple-400 transition-colors">
                      <div className="mb-4">
                        <span className="text-4xl text-gray-400">📁</span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                      />
                      <p className="text-xs text-gray-500 mt-2">PNG, JPG, JPEG</p>
                    </div>
                  </div>
                  
                  <div id="qr-reader" style={{ display: 'none' }}></div>
                </div>
              ) : null}
              </div>
            </div>
          )}

        {/* Show login prompt for non-logged in users */}
        {!user && (
          <div className="mt-8">
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl shadow-lg border border-gray-200 p-8 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-4">
                <span className="text-orange-600 text-2xl">🔐</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Yêu cầu đăng nhập</h3>
              <p className="text-gray-600 mb-6">
                Vui lòng đăng nhập để có thể điểm danh cho sự kiện này
              </p>
              
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => navigate('/login', { state: { from: `/events/${id}` } })}
                  className="bg-blue-600 text-white px-8 py-3 rounded-xl hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 font-medium"
                >
                  Đăng nhập
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="bg-gray-600 text-white px-8 py-3 rounded-xl hover:bg-gray-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 font-medium"
                >
                  Đăng ký
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    </div>
  );
}
