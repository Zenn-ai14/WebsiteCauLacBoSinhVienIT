import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchNotifications();
  }, []);
  
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      setError('Không thể tải thông báo');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };
  
  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa thông báo này?')) {
      return;
    }
    
    try {
      await api.delete(`/notifications/${id}`);
      setSuccess('Xóa thông báo thành công!');
      setTimeout(() => setSuccess(''), 3000);
      fetchNotifications(); // Refresh the list after deletion
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể xóa thông báo');
      setTimeout(() => setError(''), 3000);
    }
  };

  // Get the current user from localStorage to check permissions
  const getCurrentUser = () => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch (e) {
      return null;
    }
  };
  
  const currentUser = getCurrentUser();
  const canDelete = currentUser && ['Admin', 'BCN'].includes(currentUser.role);

  if (loading && notifications.length === 0) return <div className="p-6 text-center">Đang tải...</div>;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-blue-800">Thông báo/Bài viết</h2>
      
      {success && (
        <div className="mb-4 bg-green-100 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {success}
        </div>
      )}
      
      {error && (
        <div className="mb-4 bg-red-100 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}
      
      {notifications.length === 0 && !loading ? (
        <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
          Không có thông báo nào.
        </div>
      ) : (
        <ul className="bg-white rounded-lg shadow divide-y">
          {notifications.map(n => (
            <li key={n.id} className="p-4 hover:bg-gray-50">
              <div className="flex justify-between">
                <div className="font-semibold text-lg">{n.title}</div>
                {canDelete && (
                  <button 
                    onClick={() => handleDelete(n.id)}
                    className="text-red-500 hover:text-red-700 text-sm flex items-center"
                    title="Xóa thông báo"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
              <div className="text-gray-700 mt-2 whitespace-pre-line">{n.content}</div>
              <div className="text-xs text-gray-500 mt-2">
                {new Date(n.createdAt).toLocaleDateString('vi-VN', {
                  day: 'numeric',
                  month: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
