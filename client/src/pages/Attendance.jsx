import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import AttendanceStats from '../components/AttendanceStats';

export default function Attendance() {
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stats'); // stats, list
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState('');
  
  const itemsPerPage = 20;

  useEffect(() => {
    if (activeTab === 'list') {
      fetchAttendances();
    }
  }, [activeTab]);

  const fetchAttendances = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/attendances/all');
      setAttendances(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách điểm danh');
    } finally {
      setLoading(false);
    }
  };

  // Filter attendances based on search
  const filteredAttendances = attendances.filter(attendance =>
    attendance.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    attendance.member?.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    attendance.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    attendance.event?.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Paginate results
  const totalPages = Math.ceil(filteredAttendances.length / itemsPerPage);
  const paginatedAttendances = filteredAttendances.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const exportToCSV = () => {
    if (!filteredAttendances.length) return;
    
    const csvData = [
      ['Sự kiện', 'Email', 'Tên', 'Thời gian điểm danh', 'Là thành viên'],
      ...filteredAttendances.map(attendance => [
        attendance.event?.title || 'Không có',
        attendance.email || 'Không có',
        attendance.member?.user?.name || attendance.user?.name || 'Không có',
        new Date(attendance.time).toLocaleString('vi-VN'),
        attendance.member ? 'Có' : 'Không'
      ])
    ];

    const csvContent = csvData.map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Tat-ca-diem-danh-${new Date().toLocaleDateString('vi-VN')}.csv`;
    link.click();
  };

  if (loading && activeTab === 'list') {
    return (
      <div className="p-6">
        <div className="text-center">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Quản lý điểm danh</h2>
      
      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
        <button
          onClick={() => setActiveTab('stats')}
          className={`flex-1 py-2 px-4 rounded-md transition-colors ${
            activeTab === 'stats'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          📊 Thống kê
        </button>
        <button
          onClick={() => setActiveTab('list')}
          className={`flex-1 py-2 px-4 rounded-md transition-colors ${
            activeTab === 'list'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          📋 Danh sách
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'stats' && (
        <AttendanceStats />
      )}

      {activeTab === 'list' && (
        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-6 border-b border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                Tất cả điểm danh ({filteredAttendances.length})
              </h3>
              <button
                onClick={exportToCSV}
                disabled={!filteredAttendances.length}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400"
              >
                📥 Xuất CSV
              </button>
            </div>

            <div className="mb-4">
              <input
                type="text"
                placeholder="Tìm kiếm theo sự kiện, email, tên..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
                {error}
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-6 py-3 font-medium text-gray-700">Sự kiện</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-700">Email</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-700">Tên</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-700">Thời gian</th>
                  <th className="text-center px-6 py-3 font-medium text-gray-700">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedAttendances.map(attendance => (
                  <tr key={attendance.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">
                        {attendance.event?.title || 'Không có'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {attendance.email || 'Không có'}
                    </td>
                    <td className="px-6 py-4">
                      {attendance.member?.user?.name || attendance.user?.name ? (
                        <div>
                          <div className="font-medium text-gray-900">
                            {attendance.member?.user?.name || attendance.user?.name}
                          </div>
                          {attendance.member && (
                            <div className="text-sm text-gray-500">
                              {attendance.member.faculty} - {attendance.member.class}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-500 italic">Không có</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <div className="text-gray-900">
                          {new Date(attendance.time).toLocaleDateString('vi-VN')}
                        </div>
                        <div className="text-gray-500">
                          {new Date(attendance.time).toLocaleTimeString('vi-VN')}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        attendance.member
                          ? 'bg-green-100 text-green-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}>
                        {attendance.member ? 'Thành viên' : 'Khách'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {paginatedAttendances.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                {searchQuery ? 'Không tìm thấy kết quả phù hợp' : 'Chưa có dữ liệu điểm danh'}
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Hiển thị {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredAttendances.length)} trong tổng số {filteredAttendances.length} kết quả
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Trước
                  </button>
                  
                  {/* Page numbers */}
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    const pageNum = Math.max(1, currentPage - 2) + i;
                    if (pageNum > totalPages) return null;
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-1 border rounded ${
                          currentPage === pageNum
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => setCurrentPage(Math.min(currentPage + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Sau
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
