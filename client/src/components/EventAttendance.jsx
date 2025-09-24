import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function EventAttendance({ event, onSuccess, showAttendanceList = false }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attendanceList, setAttendanceList] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (showAttendanceList && event.id) {
      fetchAttendanceList();
    }
  }, [showAttendanceList, event.id]);

  const fetchAttendanceList = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/attendances/event/${event.id}/list`);
      setAttendanceList(response.data.attendances);
      
      // Tính toán thống kê - chỉ lấy những người đã điểm danh
      const attendedList = response.data.attendances || [];
      const totalAttendees = attendedList.length;
      const members = attendedList.filter(a => a.member && a.member.user).length;
      const guests = attendedList.filter(a => !a.member || !a.member.user).length;
      
      setStats({
        totalAttendees,
        members,
        guests
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách điểm danh');
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    if (!attendanceList.length) return;
    
    const csvData = [
      ['Email', 'Tên', 'Thời gian điểm danh'],
      ...attendanceList.map(attendance => [
        attendance.email,
        attendance.member?.name || attendance.user?.name || 'Khách',
        new Date(attendance.time).toLocaleString('vi-VN')
      ])
    ];

    const csvContent = csvData.map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Danh-sach-diem-danh-${event.title}-${new Date().toLocaleDateString('vi-VN')}.csv`;
    link.click();
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <div className="mb-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-800">{event.title}</h3>
            <p className="text-gray-600 mt-1">{event.description}</p>
            <div className="flex gap-2 mt-2">
              <span className="text-sm text-gray-500">
                🕒 {new Date(event.startTime).toLocaleString()}
              </span>
              {event.location && (
                <span className="text-sm text-gray-500">
                  📍 {event.location}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Thống kê nhanh */}
      {stats && (
        <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">{stats.totalAttendees}</div>
            <div className="text-xs text-gray-600">Tổng đăng ký</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">{stats.totalAttendees}</div>
            <div className="text-xs text-gray-600">Đã điểm danh</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-red-600">{stats.totalAttendees === 0 ? '0%' : '0%'}</div>
            <div className="text-xs text-gray-600">Tỷ lệ tham gia</div>
          </div>
        </div>
      )}

      {/* Danh sách đã điểm danh */}
      {showAttendanceList && (
        <div className="mt-4 border-t pt-4">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-md font-semibold">Đã điểm danh ({attendanceList.length})</h4>
            {attendanceList.length > 0 && (
              <button
                onClick={exportToCSV}
                className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
              >
                Xuất CSV
              </button>
            )}
          </div>
          
          {loading ? (
            <div className="text-center py-4">
              <span className="text-gray-500">Đang tải...</span>
            </div>
          ) : attendanceList.length > 0 ? (
            <div className="max-h-64 overflow-y-auto">
              <div className="space-y-2">
                {attendanceList.map(attendance => (
                  <div key={attendance.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {attendance.member?.name || attendance.user?.name || 'Khách'}
                      </div>
                      <div className="text-sm text-gray-600">
                        {attendance.email}
                      </div>
                    </div>
                    <div className="text-right text-sm text-gray-500">
                      {new Date(attendance.time).toLocaleString('vi-VN')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500">
              Chưa có ai điểm danh
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="mt-3 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
