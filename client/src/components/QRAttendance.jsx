import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'react-qr-code';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';
import { api, setAuthToken } from '../services/api';

const QRAttendance = React.forwardRef(({ eventId, role }, ref) => {
  // Initialize the ref methods
  React.useImperativeHandle(ref, () => ({
    generateQR
  }));
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const isLoggedIn = !!token;
  const [qrCode, setQrCode] = useState('');
  const [expiryTime, setExpiryTime] = useState(null);
  const [scanResult, setScanResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef(null);

  useEffect(() => {
    if (token) {
      setAuthToken(token);
    }
    
    // Load the QR code when component mounts
    loadEventQRCode();
  }, [token, eventId]);

  useEffect(() => {
    let scanner = null;

    if (isScanning && !scannerRef.current) {
      // Check if user is logged in before initiating scanner
      if (!isLoggedIn) {
        setError('Bạn cần đăng nhập để quét mã QR điểm danh');
        setIsScanning(false);
        
        // Redirect to login after a short delay
        setTimeout(() => {
          navigate('/login', { state: { from: `/events/${eventId}` } });
        }, 1500);
        return;
      }
      
      scanner = new Html5QrcodeScanner('qr-reader', {
        qrbox: { width: 250, height: 250 },
        fps: 5,
        rememberLastUsedCamera: true,
        aspectRatio: 1,
        showTorchButtonIfSupported: true,
      });
      
      scanner.render((decodedText) => {
        handleScan(decodedText);
        setIsScanning(false);
        scanner.clear();
      }, (error) => {
        handleError(error);
      });

      scannerRef.current = scanner;
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear();
        scannerRef.current = null;
      }
    };
  }, [isScanning]);

  const loadEventQRCode = async () => {
    try {
      // Get event details to check if QR code already exists
      const response = await api.get(`/events/${eventId}`);
      if (response.data.qrCode) {
        setQrCode(response.data.qrCode);
        setExpiryTime(new Date(response.data.qrExpiry));
      }
    } catch (err) {
      console.error('Error loading event QR code:', err);
    }
  };
  
  const generateQR = async () => {
    try {
      setLoading(true);
      setError('');
      // Sử dụng endpoint mới để tạo QR với embedded eventId
      const response = await api.post(`/events/${eventId}/qr-attendance`);
      setQrCode(response.data.qrData); // Dữ liệu JSON chứa eventId
      setExpiryTime(new Date(response.data.eventEnd)); // Sử dụng thời gian kết thúc sự kiện
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Không thể tạo mã QR. Vui lòng thử lại.';
      setError(errorMessage);
      console.error('Error generating QR:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAttendClick = () => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: `/events/${eventId}` } });
      return;
    }
    setScanMode(true);
  };

  const handleScan = async (data) => {
    if (data) {
      if (!isLoggedIn) {
        setIsScanning(false);
        setScanResult('');
        setError('Bạn cần đăng nhập để điểm danh');
        
        // Redirect to login page after a short delay
        setTimeout(() => {
          navigate('/login', { state: { from: `/events/${eventId}` } });
        }, 1500);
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
          throw new Error('Mã QR không hợp lệ');
        }

        if (!qrData.eventId) {
          throw new Error('Mã QR không chứa thông tin sự kiện');
        }

        // Prompt for email if user is not logged in with member info
        const userEmail = prompt('Vui lòng nhập email của bạn:');
        if (!userEmail) {
          throw new Error('Email là bắt buộc để điểm danh');
        }

        // Gửi request điểm danh với eventId từ QR
        const response = await api.post('/attendances/checkin-qr', { 
          eventId: qrData.eventId,
          email: userEmail,
          userId: localStorage.getItem('userId')
        });
        
        setScanResult(`Điểm danh thành công cho sự kiện: ${qrData.eventTitle || 'Không xác định'}!`);
        setIsScanning(false);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Không thể điểm danh. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleError = (err) => {
    if (err?.name === 'NotAllowedError') {
      setError('Vui lòng cho phép truy cập camera để quét mã QR.');
    } else if (err?.name === 'NotFoundError') {
      setError('Không tìm thấy camera. Vui lòng kiểm tra thiết bị của bạn.');
    } else {
      console.error('QR Scan Error:', err);
      setError('Không thể quét mã QR. Vui lòng thử lại.');
    }
    setIsScanning(false);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="text-center">
        {/* QR Code Display Section - Visible to Everyone */}
        {qrCode ? (
          <div>
            <h3 className="text-lg font-semibold mb-4">Mã QR điểm danh</h3>
            <div className="flex justify-center mb-4 bg-white p-4 border border-gray-200 rounded-lg">
              <QRCode value={qrCode} size={200} />
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">
                Mã QR sẽ hết hạn vào: {new Date(expiryTime).toLocaleString()}
              </p>
              <p className="text-sm font-medium text-blue-600">
                Lưu ý: Mã QR chỉ có thể sử dụng để điểm danh trong thời gian diễn ra sự kiện.
              </p>
              
              {/* Only admins/BCN/TruongBan can regenerate QR codes */}
              {role && ['Admin', 'BCN', 'TruongBan'].includes(role) && (
                <div className="mt-4">
                  <button
                    onClick={generateQR}
                    disabled={loading}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
                  >
                    {loading ? 'Đang tạo...' : 'Tạo mã QR mới'}
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : role && ['Admin', 'BCN', 'TruongBan'].includes(role) ? (
          // No QR code yet, but user has permissions to create one
          <div>
            <h3 className="text-lg font-semibold mb-4">Tạo mã QR điểm danh</h3>
            <button
              onClick={generateQR}
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors mb-4"
            >
              {loading ? 'Đang tạo...' : 'Tạo mã QR mới'}
            </button>
          </div>
        ) : (
          <div>
            <h3 className="text-lg font-semibold mb-4">Quét mã QR để điểm danh</h3>
            {!isLoggedIn ? (
              <div className="mt-4 text-sm text-gray-600">
                <p className="mb-2">Bạn cần đăng nhập để điểm danh</p>
                <button
                  onClick={handleAttendClick}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
                >
                  Đăng nhập ngay
                </button>
              </div>
            ) : !isScanning ? (
              <div>
                <button
                  onClick={() => setIsScanning(true)}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors"
                >
                  Bắt đầu quét mã QR
                </button>
              </div>
            ) : (
              <div className="relative">
                <div id="qr-reader" className="w-full max-w-md mx-auto"></div>
                <button
                  onClick={() => {
                    setIsScanning(false);
                    if (scannerRef.current) {
                      scannerRef.current.clear();
                      scannerRef.current = null;
                    }
                  }}
                  className="mt-4 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
                >
                  Dừng quét mã
                </button>
              </div>
            )}
          </div>
        )}
        {error && <p className="text-red-500 mt-4">{error}</p>}
        {scanResult && <p className="text-green-500 mt-4">{scanResult}</p>}
      </div>
    </div>
  );
});

QRAttendance.displayName = 'QRAttendance';
export default QRAttendance;
