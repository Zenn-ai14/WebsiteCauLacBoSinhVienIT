import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    faculty: '',
    class: ''
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await api.get('/users/me');
        setProfile(res.data);
        setForm({
          name: res.data.name || '',
          email: res.data.email || '',
          phone: res.data.member?.phone || '',
          faculty: res.data.member?.faculty || '',
          class: res.data.member?.class || ''
        });
      } catch (err) {
        setError('Không thể tải hồ sơ');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  );
  
  if (error) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
        {error}
      </div>
    </div>
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      await api.put('/users/me', form);
      const res = await api.get('/users/me');
      setProfile(res.data);
      setSuccess('Cập nhật hồ sơ thành công!');
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi cập nhật hồ sơ');
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const InfoItem = ({ label, value, icon }) => (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 mb-2">
        <div className="text-xl text-blue-500 flex-shrink-0">{icon}</div>
        <div className="text-sm font-medium text-gray-500">{label}</div>
      </div>
      <div className="text-gray-900 font-medium pl-9 break-all">{value || '—'}</div>
    </div>
  );

  return (
    <div className="py-8 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-gradient-to-r from-blue-600 to-blue-400 rounded-2xl shadow-lg p-6 md:p-8 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="text-white">
              <h1 className="text-3xl font-bold mb-2">{profile.name}</h1>
              <p className="text-blue-100">
                <span className="inline-flex items-center bg-blue-500/30 px-3 py-1 rounded-full text-sm">
                  {profile.role}
                </span>
              </p>
            </div>
            <button
              onClick={() => setEditing(!editing)}
              className={`px-6 py-2.5 rounded-lg transition-colors font-medium ${
                editing
                  ? 'bg-white text-blue-600 hover:bg-gray-100'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              {editing ? 'Hủy' : 'Chỉnh sửa hồ sơ'}
            </button>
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

        {editing ? (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Họ và tên
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Khoa
                  </label>
                  <input
                    type="text"
                    name="faculty"
                    value={form.faculty}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Lớp
                  </label>
                  <input
                    type="text"
                    name="class"
                    value={form.class}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <InfoItem label="Họ và tên" value={profile.name} icon="👤" />
            <InfoItem label="Email" value={profile.email} icon="📧" />
            <InfoItem label="Số điện thoại" value={profile.member?.phone} icon="📱" />
            <InfoItem label="Vai trò" value={profile.role} icon="🎭" />
            <InfoItem label="Khoa" value={profile.member?.faculty} icon="🏛️" />
            <InfoItem label="Lớp" value={profile.member?.class} icon="👥" />
          </div>
        )}
      </div>
    </div>
  );
}
