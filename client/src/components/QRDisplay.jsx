import React, { useState } from 'react';
import QRCode from 'qrcode.react';

export default function QRDisplay({ qrCode, expiryTime, onGenerate }) {
  const [loading, setLoading] = useState(false);

  const handleGenerateQR = async () => {
    try {
      setLoading(true);
      await onGenerate();
    } finally {
      setLoading(false);
    }
  };

  if (!qrCode) {
    return (
      <div className="flex flex-col items-center p-6 bg-white rounded-xl shadow-sm">
        <div className="text-gray-600 mb-4 text-center">
          Chưa có mã QR cho sự kiện này
        </div>
        <button
          onClick={handleGenerateQR}
          disabled={loading}
          className={`px-4 py-2 rounded-lg transition-colors ${
            loading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {loading ? 'Đang tạo...' : 'Tạo mã QR'}
        </button>
      </div>
    );
  }

  const isExpired = expiryTime && new Date() > new Date(expiryTime);
  const timeLeft = expiryTime ? Math.max(0, Math.floor((new Date(expiryTime) - new Date()) / 1000)) : 0;

  return (
    <div className="flex flex-col items-center p-6 bg-white rounded-xl shadow-sm">
      <div className="bg-white p-4 rounded-lg shadow-inner">
        <QRCode value={qrCode} size={200} level="H" />
      </div>
      {expiryTime && (
        <div className={`mt-4 text-center ${isExpired ? 'text-red-600' : 'text-green-600'}`}>
          {isExpired ? (
            'Mã QR đã hết hạn'
          ) : (
            `Còn hiệu lực: ${Math.floor(timeLeft / 60)}:${(timeLeft % 60).toString().padStart(2, '0')}`
          )}
        </div>
      )}
      <button
        onClick={handleGenerateQR}
        disabled={loading}
        className={`mt-4 px-4 py-2 rounded-lg transition-colors ${
          loading
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700 text-white'
        }`}
      >
        {loading ? 'Đang tạo...' : 'Tạo mã QR mới'}
      </button>
    </div>
  );
}
