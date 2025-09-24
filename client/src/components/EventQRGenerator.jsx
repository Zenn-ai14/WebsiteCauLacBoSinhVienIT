import React, { useState, useEffect } from 'react';
import { Card, CardBody, CardHeader, Button, Spinner, Alert } from '@nextui-org/react';
import { QrCode, Download, RefreshCw } from 'lucide-react';
import QRCode from 'qrcode';
import api from '../services/api';

const EventQRGenerator = ({ eventId, eventTitle, onClose }) => {
  const [qrData, setQrData] = useState(null);
  const [qrImage, setQrImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateQR = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.post(`/events/${eventId}/qr-attendance`);
      const qrDataString = response.data.qrData;
      
      // Tạo QR code image
      const qrImageUrl = await QRCode.toDataURL(qrDataString, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      setQrData(response.data);
      setQrImage(qrImageUrl);
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi khi tạo mã QR');
    }
    
    setLoading(false);
  };

  const downloadQR = () => {
    if (!qrImage) return;

    const link = document.createElement('a');
    link.download = `QR-${eventTitle}-${new Date().getTime()}.png`;
    link.href = qrImage;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyQRData = async () => {
    if (!qrData?.qrData) return;
    
    try {
      await navigator.clipboard.writeText(qrData.qrData);
      alert('Đã copy dữ liệu QR vào clipboard!');
    } catch (err) {
      console.error('Lỗi khi copy:', err);
    }
  };

  useEffect(() => {
    if (eventId) {
      generateQR();
    }
  }, [eventId]);

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold">Mã QR Điểm Danh</h3>
            <p className="text-sm text-gray-600">{eventTitle}</p>
          </div>
          {onClose && (
            <Button
              isIconOnly
              variant="light"
              onClick={onClose}
              size="sm"
            >
              ✕
            </Button>
          )}
        </CardHeader>
        
        <CardBody className="text-center space-y-4">
          {loading && (
            <div className="flex flex-col items-center space-y-2">
              <Spinner size="lg" />
              <p>Đang tạo mã QR...</p>
            </div>
          )}

          {error && (
            <Alert color="danger">
              {error}
            </Alert>
          )}

          {qrImage && qrData && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <img 
                  src={qrImage} 
                  alt="QR Code điểm danh"
                  className="border-2 border-gray-200 rounded-lg"
                />
              </div>

              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>Sự kiện:</strong> {qrData.eventTitle}</p>
                <p><strong>Trạng thái:</strong> 
                  <span className={`ml-1 px-2 py-1 rounded text-xs ${
                    qrData.eventStatus === 'ongoing' ? 'bg-green-100 text-green-800' :
                    qrData.eventStatus === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {qrData.eventStatus === 'ongoing' ? 'Đang diễn ra' :
                     qrData.eventStatus === 'upcoming' ? 'Sắp diễn ra' : 'Đã kết thúc'}
                  </span>
                </p>
                <p><strong>Thời gian bắt đầu:</strong> {new Date(qrData.eventStart).toLocaleString('vi-VN')}</p>
                <p><strong>Thời gian kết thúc:</strong> {new Date(qrData.eventEnd).toLocaleString('vi-VN')}</p>
                <p><strong>Tạo lúc:</strong> {new Date(qrData.generatedAt).toLocaleString('vi-VN')}</p>
              </div>

              <div className="space-y-2">
                <Button
                  color="primary"
                  fullWidth
                  startContent={<Download />}
                  onClick={downloadQR}
                >
                  Tải xuống QR Code
                </Button>

                <Button
                  variant="bordered"
                  fullWidth
                  onClick={copyQRData}
                >
                  Copy dữ liệu QR
                </Button>

                <Button
                  variant="bordered"
                  fullWidth
                  startContent={<RefreshCw />}
                  onClick={generateQR}
                  disabled={loading}
                >
                  Tạo lại QR Code
                </Button>
              </div>

              {qrData.message && (
                <Alert 
                  color={qrData.eventStatus === 'ongoing' ? 'success' : 'warning'}
                  className="text-left"
                >
                  {qrData.message}
                </Alert>
              )}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default EventQRGenerator;
