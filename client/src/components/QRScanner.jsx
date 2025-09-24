import React, { useState, useRef, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { api } from '../services/api';

export default function QRScanner({ onSuccess }) {
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const scannerRef = useRef(null);

  // Check if user is logged in
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isLoggedIn = !!token;

  useEffect(() => {
    let scanner = null;

    if (scanning && !scannerRef.current) {
      scanner = new Html5QrcodeScanner('qr-reader-standalone', {
        qrbox: { width: 250, height: 250 },
        fps: 5,
        rememberLastUsedCamera: true,
        aspectRatio: 1,
        showTorchButtonIfSupported: true,
      });
      
      scanner.render(
        (decodedText) => {
          handleScan(decodedText);
          setScanning(false);
          scanner.clear();
        },
        (error) => {
          handleError(error);
        }
      );

      scannerRef.current = scanner;
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear();
        scannerRef.current = null;
      }
    };
  }, [scanning]);

  const handleScan = async (data) => {
    if (!data) return;
    
    // Check if user is logged in first
    if (!isLoggedIn) {
      setError('Bạn cần đăng nhập để điểm danh');
      setScanning(false);
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      // Parse QR data để lấy eventId
      let qrData;
      try {
        qrData = JSON.parse(data);
      } catch (e) {
        throw new Error('Mã QR không hợp lệ hoặc không đúng định dạng');
      }

      if (!qrData.eventId) {
        throw new Error('Mã QR không chứa thông tin sự kiện');
      }

      // Sử dụng email từ user đã đăng nhập
      const userEmail = user.email;
      if (!userEmail) {
        throw new Error('Không tìm thấy email trong thông tin tài khoản');
      }

      // Gửi request điểm danh
      const response = await api.post('/attendances/checkin-qr', { 
        eventId: qrData.eventId,
        email: userEmail,
        userId: user.id || localStorage.getItem('userId')
      });
      
      const result = {
        success: true,
        message: response.data.message,
        eventTitle: qrData.eventTitle,
        isMember: response.data.isMember
      };
      
      if (onSuccess) {
        onSuccess(result);
      }
      
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Lỗi khi điểm danh';
      setError(errorMessage);
      
      // Resume scanning after error
      setTimeout(() => {
        setError('');
        setScanning(true);
      }, 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleError = (err) => {
    if (err?.name === 'NotAllowedError') {
      setError('Vui lòng cho phép truy cập camera để quét mã QR.');
    } else if (err?.name === 'NotFoundError') {
      setError('Không tìm thấy camera. Vui lòng kiểm tra thiết bị của bạn.');
    } else {
      console.error('QR Scan Error:', err);
      // Không hiển thị lỗi quét thường xuyên
      if (!err.toString().includes('No MultiFormat Readers')) {
        setError('Không thể quét mã QR. Vui lòng thử lại.');
      }
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white text-center">
          <h3 className="text-xl font-bold mb-2">📱 Quét QR Code</h3>
          <p className="text-blue-100 text-sm">Hướng camera vào mã QR để điểm danh</p>
        </div>
        
        <div className="p-6">
          {!isLoggedIn ? (
            <div className="text-center space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mb-3">
                  <span className="text-red-600 text-xl">🔒</span>
                </div>
                <h4 className="font-semibold text-red-800 mb-2">Yêu cầu đăng nhập</h4>
                <p className="text-red-700 text-sm mb-4">
                  Bạn cần đăng nhập để có thể điểm danh.
                </p>
                <button
                  onClick={() => window.location.href = '/login'}
                  className="bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  Đăng nhập ngay
                </button>
              </div>
            </div>
          ) : !scanning ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center gap-2 text-green-800">
                  <span className="text-lg">✅</span>
                  <div>
                    <div className="font-medium">Đã đăng nhập</div>
                    <div className="text-sm text-green-700">{user.email}</div>
                  </div>
                </div>
              </div>
              
              <button
                onClick={() => setScanning(true)}
                className="w-full bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                disabled={loading}
              >
                <span className="text-lg mr-2">📱</span>
                Bắt đầu quét QR
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
                <div className="text-blue-800 font-medium mb-2">🔍 Đang quét...</div>
                <div className="text-blue-600 text-sm">Hướng camera vào mã QR</div>
              </div>
              
              <div id="qr-reader-standalone" className="w-full rounded-xl overflow-hidden"></div>
              
              <button
                onClick={() => {
                  setScanning(false);
                  if (scannerRef.current) {
                    scannerRef.current.clear();
                    scannerRef.current = null;
                  }
                }}
                className="w-full bg-gray-500 text-white px-6 py-3 rounded-xl hover:bg-gray-600 transition-all duration-200 font-medium"
              >
                <span className="text-lg mr-2">⏹️</span>
                Dừng quét
              </button>
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center gap-3 py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="text-gray-600">Đang xử lý...</span>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-lg">❌</span>
                <span className="font-medium">{error}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
