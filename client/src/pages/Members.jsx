import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import MemberForm from '../components/MemberForm';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';

export default function Members() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editMember, setEditMember] = useState(null);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('management'); // 'management', 'members', 'stats'
  const [memberStats, setMemberStats] = useState([]);
  const [loadingStats, setLoadingStats] = useState(false);

  // Lấy thống kê tần suất tham gia của thành viên
  const fetchMemberStats = async () => {
    try {
      setLoadingStats(true);
      const memberStatsPromises = members.map(async (member) => {
        try {
          const response = await api.get(`/attendances/member/${member.id}/frequency`);
          return {
            member: member,
            stats: response.data
          };
        } catch (err) {
          console.error(`Error fetching stats for member ${member.id}:`, err);
          return {
            member: member,
            stats: { totalAttendances: 0, attendances: [], monthlyFrequency: [] }
          };
        }
      });
      
      const results = await Promise.all(memberStatsPromises);
      setMemberStats(results.sort((a, b) => b.stats.totalAttendances - a.stats.totalAttendances));
    } catch (err) {
      setError('Không thể tải thống kê thành viên');
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'stats' && members.length > 0 && memberStats.length === 0) {
      fetchMemberStats();
    }
  }, [activeTab, members]);

  // Lấy thông tin người dùng hiện tại
  const fetchCurrentUser = async () => {
    try {
      const res = await api.get('/auth/me');
      setCurrentUser(res.data);
    } catch (err) {
      console.error('Error fetching current user:', err);
      setError('Không thể lấy thông tin người dùng');
      navigate('/login');
    }
  };

  // Lấy danh sách thành viên
  const fetchMembers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/members');
      setMembers(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách thành viên');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchMembers();
    }
  }, [currentUser]);

  const handleAdd = () => {
    setEditMember(null);
    setShowForm(true);
  };
  const handleEdit = m => {
    setEditMember(m);
    setShowForm(true);
  };
  const handleDelete = async id => {
    if (window.confirm('Bạn có chắc muốn xóa thành viên này?')) {
      await api.delete(`/members/${id}`);
      setToast('Đã xóa thành viên!');
      fetchMembers();
      setTimeout(() => setToast(''), 2000);
    }
  };
  const handleSubmit = async form => {
    try {
      if (editMember) {
        await api.put(`/members/${editMember.id}`, form);
        setToast('Đã cập nhật thành viên!');
      } else {
        await api.post('/members', form);
        setToast('Đã thêm thành viên!');
      }
      setShowForm(false);
      fetchMembers();
      setTimeout(() => setToast(''), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      // Kiểm tra quyền Admin
      if (currentUser?.role !== 'Admin') {
        setError('Bạn không có quyền thay đổi vai trò thành viên');
        return;
      }

      // Không cho phép Admin tự thay đổi role của mình
      if (userId === currentUser.id) {
        setError('Không thể thay đổi vai trò của chính mình');
        return;
      }

      await api.put(`/users/${userId}/role`, { role: newRole });
      setToast('Đã cập nhật quyền thành công!');
      fetchMembers();
      setTimeout(() => setToast(''), 2000);
    } catch (err) {
      console.error('Error updating role:', err);
      const errorMessage = err.response?.data?.message || 'Không thể cập nhật quyền';
      setError(errorMessage);
      setTimeout(() => setError(''), 3000);
    }
  };

  const filtered = members.filter(m =>
    m.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.user?.email?.toLowerCase().includes(search.toLowerCase())
  );

  // Phân chia thành viên theo vai trò
  const managementMembers = filtered.filter(m => 
    ['Admin', 'BCN', 'TruongBan'].includes(m.user?.role)
  );
  
  const regularMembers = filtered.filter(m => 
    m.user?.role === 'ThanhVien' || !['Admin', 'BCN', 'TruongBan'].includes(m.user?.role)
  );

  const currentList = activeTab === 'management' ? managementMembers : regularMembers;

  // Hàm xuất Excel
  const exportToExcel = () => {
    try {
      // Chuẩn bị dữ liệu cho Excel
      const dataToExport = currentList.map((m, index) => ({
        'STT': index + 1,
        'Họ và tên': m.user?.name || '',
        'Email': m.user?.email || '',
        'Vai trò': m.user?.role === 'Admin' ? 'Quản trị viên' :
                  m.user?.role === 'BCN' ? 'Ban chấp nhành' :
                  m.user?.role === 'TruongBan' ? 'Trưởng ban' :
                  'Thành viên',
        'Số điện thoại': m.phone || '',
        'Khoa': m.faculty || '',
        'Lớp': m.class || '',
        'Ngày tham gia': new Date(m.createdAt).toLocaleDateString('vi-VN')
      }));

      // Tạo workbook
      const ws = XLSX.utils.json_to_sheet(dataToExport);
      const wb = XLSX.utils.book_new();
      
      // Đặt tên sheet theo tab đang active
      const sheetName = activeTab === 'management' ? 'Ban quản trị' : 'Thành viên';
      XLSX.utils.book_append_sheet(wb, ws, sheetName);

      // Tạo tên file với timestamp
      const now = new Date();
      const timestamp = now.toLocaleDateString('vi-VN').replace(/\//g, '-');
      const fileName = `${sheetName}_${timestamp}.xlsx`;

      // Xuất file
      XLSX.writeFile(wb, fileName);
      
      setToast(`Đã xuất file Excel: ${fileName}`);
      setTimeout(() => setToast(''), 3000);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      setError('Không thể xuất file Excel');
      setTimeout(() => setError(''), 3000);
    }
  };

  if (loading) return <div className="p-6">Đang tải...</div>;

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-2">
        <h2 className="text-2xl font-bold text-blue-800">Danh sách thành viên</h2>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Tìm kiếm tên hoặc email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border rounded px-3 py-1 focus:outline-none focus:ring w-56"
          />
          <button
            onClick={exportToExcel}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 shadow flex items-center gap-2"
            title="Xuất file Excel"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Xuất Excel
          </button>
          <button
            onClick={handleAdd}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 shadow"
          >
            + Thêm thành viên
          </button>
        </div>
      </div>

      {/* Tabs for switching between management, members and stats */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('management')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'management'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Ban quản trị ({managementMembers.length})
            </button>
            <button
              onClick={() => setActiveTab('members')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'members'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Thành viên ({regularMembers.length})
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'stats'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📊 Thống kê tham gia
            </button>
          </nav>
        </div>
      </div>

      {/* Tab content */}
      {activeTab === 'stats' ? (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Thống kê tần suất tham gia sự kiện</h3>
            
            {loadingStats ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Đang tải thống kê...</p>
              </div>
            ) : memberStats.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-blue-100">
                    <tr>
                      <th className="px-3 py-2 text-left">Hạng</th>
                      <th className="px-3 py-2 text-left">Thành viên</th>
                      <th className="px-3 py-2 text-left">Email</th>
                      <th className="px-3 py-2 text-left">Khoa</th>
                      <th className="px-3 py-2 text-center">Số sự kiện tham gia</th>
                      <th className="px-3 py-2 text-center">Tần suất (6 tháng gần nhất)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {memberStats.map((item, index) => (
                      <tr key={item.member.id} className="hover:bg-gray-50">
                        <td className="px-3 py-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                            index === 0 ? 'bg-yellow-500 text-white' :
                            index === 1 ? 'bg-gray-400 text-white' :
                            index === 2 ? 'bg-orange-500 text-white' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {index + 1}
                          </div>
                        </td>
                        <td className="px-3 py-3 font-medium">{item.member.user?.name}</td>
                        <td className="px-3 py-3 text-gray-600">{item.member.user?.email}</td>
                        <td className="px-3 py-3 text-gray-600">{item.member.faculty || 'Không có'}</td>
                        <td className="px-3 py-3 text-center">
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                            {item.stats.totalAttendances} sự kiện
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center space-x-1">
                            {item.stats.monthlyFrequency?.map((month, i) => (
                              <div
                                key={i}
                                className={`w-3 h-6 rounded-sm ${
                                  month.attendances === 0 ? 'bg-gray-200' :
                                  month.attendances <= 2 ? 'bg-yellow-300' :
                                  month.attendances <= 4 ? 'bg-orange-400' :
                                  'bg-green-500'
                                }`}
                                title={`Tháng ${month.month}/${month.year}: ${month.attendances} sự kiện`}
                              ></div>
                            )) || <span className="text-gray-400">Không có dữ liệu</span>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Chưa có dữ liệu thống kê
              </div>
            )}
          </div>

          {/* Biểu đồ tổng quan */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <h4 className="font-semibold text-gray-700 mb-2">Thành viên tích cực nhất</h4>
              {memberStats.length > 0 && (
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {memberStats[0]?.stats.totalAttendances || 0}
                  </div>
                  <div className="text-sm text-gray-600">
                    {memberStats[0]?.member.user?.name}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <h4 className="font-semibold text-gray-700 mb-2">Trung bình tham gia</h4>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {memberStats.length > 0 ? 
                    Math.round(memberStats.reduce((sum, item) => sum + item.stats.totalAttendances, 0) / memberStats.length * 10) / 10 :
                    0
                  }
                </div>
                <div className="text-sm text-gray-600">sự kiện/thành viên</div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <h4 className="font-semibold text-gray-700 mb-2">Thành viên chưa tham gia</h4>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {memberStats.filter(item => item.stats.totalAttendances === 0).length}
                </div>
                <div className="text-sm text-gray-600">người</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Existing table for management and members tabs
        <div className="overflow-x-auto rounded shadow bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-blue-100">
            <tr>
              <th className="px-3 py-2 text-left">Tên</th>
              <th className="px-3 py-2 text-left">Email</th>
              <th className="px-3 py-2 text-left">Vai trò</th>
              <th className="px-3 py-2 text-left">Ngày tham gia</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {currentList.length > 0 ? (
              currentList.map(m => (
                <tr key={m.id} className="border-b hover:bg-blue-50">
                  <td className="px-3 py-2 font-medium">{m.user?.name}</td>
                  <td className="px-3 py-2">{m.user?.email}</td>
                  <td className="px-3 py-2">
                    {currentUser?.role === 'Admin' ? (
                      <select
                        value={m.user?.role}
                        onChange={(e) => handleRoleChange(m.user?.id, e.target.value)}
                        className="w-full p-1 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={m.user?.id === currentUser?.id}
                      >
                        <option value="ThanhVien">Thành viên</option>
                        <option value="TruongBan">Trưởng ban</option>
                        <option value="BCN">BCN</option>
                        <option value="Admin">Admin</option>
                      </select>
                    ) : (
                      <span className={`inline-block px-2 py-1 rounded text-white text-xs font-medium ${
                        m.user?.role === 'Admin' ? 'bg-red-500' :
                        m.user?.role === 'BCN' ? 'bg-purple-500' :
                        m.user?.role === 'TruongBan' ? 'bg-orange-500' :
                        'bg-gray-500'
                      }`}>
                        {m.user?.role === 'Admin' ? 'Quản trị viên' :
                         m.user?.role === 'BCN' ? 'Ban chấp nhành' :
                         m.user?.role === 'TruongBan' ? 'Trưởng ban' :
                         'Thành viên'}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2">{new Date(m.createdAt).toLocaleDateString()}</td>
                  <td className="px-3 py-2 flex gap-2">
                    <button
                      onClick={() => handleEdit(m)}
                      className="px-2 py-1 bg-yellow-400 text-white rounded hover:bg-yellow-500"
                    >Sửa</button>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                    >Xóa</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="px-3 py-8 text-center text-gray-500">
                  {activeTab === 'management' ? 
                    'Không có thành viên ban quản trị nào.' : 
                    'Không có thành viên thường nào.'
                  }
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      )}
      
      {showForm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded shadow-lg p-6 w-full max-w-md relative">
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-red-500 text-xl"
              onClick={() => setShowForm(false)}
              title="Đóng"
            >×</button>
            <MemberForm
              member={editMember}
              onSubmit={handleSubmit}
              onClose={() => setShowForm(false)}
            />
          </div>
        </div>

      )}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-blue-700 text-white px-6 py-3 rounded shadow-lg animate-fade-in z-50">
          {toast}
        </div>
      )}
      {error && (
        <div className="fixed bottom-6 right-24 bg-red-600 text-white px-6 py-3 rounded shadow-lg animate-fade-in z-50">
          {error}
        </div>
      )}
    </div>
  );
}
