
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const menu = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠', allowedRoles: ['ThanhVien', 'TruongBan', 'BCN', 'Admin'] },
  { to: '/members', label: 'Thành viên', icon: '👥', allowedRoles: ['Admin', 'BCN'] },
  { to: '/events', label: 'Sự kiện', icon: '📅', allowedRoles: ['Admin', 'BCN'] },
  { to: '/archived-events', label: 'Kho lưu trữ', icon: '📦', allowedRoles: ['Admin', 'BCN'] },
  { to: '/forum', label: 'Diễn đàn', icon: '💬', allowedRoles: ['ThanhVien', 'TruongBan', 'BCN', 'Admin'] },
  { to: '/forum-admin', label: 'Quản lý diễn đàn', icon: '🛠️', allowedRoles: ['Admin', 'BCN'] },
  { to: '/posts', label: 'Bài viết', icon: '📝', allowedRoles: ['ThanhVien', 'TruongBan', 'BCN', 'Admin'] },
  { to: '/admin/posts', label: 'Quản lý bài viết', icon: '✏️', allowedRoles: ['Admin', 'BCN'] },
  { to: '/attendance', label: 'Điểm danh', icon: '✅', allowedRoles: ['ThanhVien', 'TruongBan', 'BCN', 'Admin'] },
  { to: '/funds', label: 'Quỹ/Thu-chi', icon: '💰', allowedRoles: ['Admin', 'BCN'] },
  { to: '/notifications', label: 'Thông báo', icon: '🔔', allowedRoles: ['ThanhVien', 'TruongBan', 'BCN', 'Admin'] },
  { to: '/reports', label: 'Báo cáo', icon: '📊', allowedRoles: ['Admin', 'BCN'] },
  { to: '/documents', label: 'Tài liệu', icon: '📄', allowedRoles: ['ThanhVien', 'TruongBan', 'BCN', 'Admin'] },
  { to: '/profile', label: 'Hồ sơ', icon: '🙍‍♂️', allowedRoles: ['ThanhVien', 'TruongBan', 'BCN', 'Admin'] },
];

export default function Sidebar() {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user')) || {};
  const userRole = user.role || 'user';

  const filteredMenu = menu.filter(item => item.allowedRoles.includes(userRole));

  return (
    <aside className="w-64 bg-gradient-to-b from-blue-700 to-blue-500 min-h-screen p-0 shadow-lg flex flex-col fixed top-0 left-0">
      <div className="h-20 flex items-center justify-center text-white text-2xl font-bold tracking-wide border-b border-blue-400 select-none">
        <span className="mr-2">💻</span> CLB IT
      </div>
      <nav className="flex-1 flex flex-col gap-1 p-3 overflow-y-auto">
        {filteredMenu.map(item => (
          <Link
            key={item.to}
            to={item.to}
            className={`flex items-center gap-3 px-4 py-2 rounded-lg text-base font-medium transition-all duration-150
              ${location.pathname === item.to
                ? 'bg-white text-blue-700 shadow'
                : 'text-white hover:bg-blue-400/60 hover:text-white'}`}
          >
            <span className="text-xl">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="text-xs text-blue-100 text-center py-3 border-t border-blue-400 select-none">
        © {new Date().getFullYear()} CLB IT
      </div>
    </aside>
  );
}
