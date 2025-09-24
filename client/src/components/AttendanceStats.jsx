import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function AttendanceStats({ eventId, stats: propStats }) {
  const [stats, setStats] = useState(propStats);
  const [loading, setLoading] = useState(!propStats);
  const [error, setError] = useState('');
  const [generalStats, setGeneralStats] = useState(null);

  useEffect(() => {
    if (!propStats) {
      fetchGeneralStats();
    }
  }, [propStats]);

  const fetchGeneralStats = async () => {
    try {
      setLoading(true);
      const response = await api.get('/attendances/stats');
      setGeneralStats(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải thống kê');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (rate) => {
    if (rate >= 80) return 'text-green-600';
    if (rate >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="text-center">Đang tải thống kê...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="text-red-600 text-center">{error}</div>
      </div>
    );
  }

  // Nếu có stats từ props (thống kê sự kiện cụ thể)
  if (stats) {
    return (
      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Thống kê điểm danh</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-sm text-blue-600 mb-1">Tổng đăng ký</div>
              <div className="text-2xl font-bold text-blue-700">{stats.totalRegistered}</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-sm text-green-600 mb-1">Đã điểm danh</div>
              <div className="text-2xl font-bold text-green-700">{stats.totalAttended}</div>
            </div>
            <div className={`${getStatusColor(stats.attendanceRate)} bg-opacity-10 p-4 rounded-lg`}>
              <div className="text-sm mb-1">Tỷ lệ tham gia</div>
              <div className="text-2xl font-bold">{stats.attendanceRate}%</div>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-600 mb-3">Đã điểm danh ({stats.attendees.length})</h4>
            <div className="space-y-2">
              {stats.attendees.map(person => (
                <div key={person.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded">
                  <div>{person.name}</div>
                  <div className="text-sm text-gray-500">
                    {new Date(person.time).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-600 mb-3">
              Chưa điểm danh ({stats.notAttended.length})
            </h4>
            <div className="space-y-2">
              {stats.notAttended.map(person => (
                <div key={person.id} className="flex items-center py-2 px-3 bg-gray-50 rounded">
                  <div>{person.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Thống kê tổng quan
  if (generalStats) {
    return (
      <div className="space-y-6">
        {/* Thống kê tháng */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Thống kê tháng {generalStats.monthlyStats.month}/{generalStats.monthlyStats.year}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-sm text-blue-600 mb-1">Số sự kiện</div>
              <div className="text-2xl font-bold text-blue-700">{generalStats.monthlyStats.eventsThisMonth}</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-sm text-green-600 mb-1">Lượt điểm danh</div>
              <div className="text-2xl font-bold text-green-700">{generalStats.monthlyStats.attendancesThisMonth}</div>
            </div>
          </div>
        </div>

        {/* Top thành viên tích cực */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Top 10 thành viên tích cực
          </h3>
          <div className="space-y-3">
            {generalStats.topMembers.map((item, index) => (
              <div key={item.member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    index === 0 ? 'bg-yellow-500 text-white' :
                    index === 1 ? 'bg-gray-400 text-white' :
                    index === 2 ? 'bg-orange-500 text-white' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <div className="font-medium">{item.member.user.name}</div>
                    <div className="text-sm text-gray-600">{item.member.user.email}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-green-600">{item.attendanceCount}</div>
                  <div className="text-xs text-gray-500">sự kiện</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Thống kê theo tuần */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Thống kê 4 tuần gần đây
          </h3>
          <div className="space-y-3">
            {generalStats.weeklyStats.map((week, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="font-medium">{week.week}</div>
                <div className="flex items-center space-x-4">
                  <div className="text-sm text-gray-600">
                    {new Date(week.startDate).toLocaleDateString('vi-VN')} - {' '}
                    {new Date(week.endDate).toLocaleDateString('vi-VN')}
                  </div>
                  <div className="font-bold text-blue-600">{week.attendances} lượt</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
