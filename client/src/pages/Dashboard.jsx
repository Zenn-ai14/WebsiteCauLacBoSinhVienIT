
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function Dashboard({ user }) {
  const [stats, setStats] = useState({ members: 0, events: 0, attendance: 0, fund: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const promises = [
          api.get('/reports/member').catch(() => ({ data: { total: 0 } })),
          api.get('/events').then(r => ({ data: { total: r.data.length } })).catch(() => ({ data: { total: 0 } })),
          api.get('/reports/attendance').catch(() => ({ data: { total: 0 } })),
          api.get('/reports/finance').catch(() => ({ data: { thu: 0, chi: 0 } }))
        ];
        
        const [m, e, a, f] = await Promise.all(promises);
        
        setStats({
          members: m.data.total || 0,
          events: e.data.total || 0,
          attendance: a.data.total || 0,
          fund: (f.data.thu || 0) - (f.data.chi || 0)
        });
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        setStats({ members: 0, events: 0, attendance: 0, fund: 0 });
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-100/40 via-transparent to-indigo-100/40"></div>
      <div className="absolute inset-0 bg-grid-slate-100/50 bg-grid-16"></div>

      <div className="relative max-w-7xl mx-auto p-8">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-xl">IT</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                Chào mừng trở lại!
              </h1>
              <p className="text-xl text-gray-600 font-medium">
                {user?.name || 'Thành viên'} - {user?.role || 'Member'}
              </p>
            </div>
          </div>
          <div className="h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-full w-32"></div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <StatCard 
            icon="👥" 
            label="Thành viên" 
            value={loading ? '...' : stats.members} 
            gradient="from-blue-500 to-blue-600"
            bgGradient="from-blue-50 to-blue-100"
            iconBg="from-blue-500 to-blue-600"
            loading={loading}
          />
          <StatCard 
            icon="📅" 
            label="Sự kiện" 
            value={loading ? '...' : stats.events} 
            gradient="from-emerald-500 to-emerald-600"
            bgGradient="from-emerald-50 to-emerald-100"
            iconBg="from-emerald-500 to-emerald-600"
            loading={loading}
          />
          <StatCard 
            icon="✅" 
            label="Điểm danh" 
            value={loading ? '...' : stats.attendance} 
            gradient="from-amber-500 to-amber-600"
            bgGradient="from-amber-50 to-amber-100"
            iconBg="from-amber-500 to-amber-600"
            loading={loading}
          />
          <StatCard 
            icon="💰" 
            label="Quỹ CLB" 
            value={loading ? '...' : `${stats.fund?.toLocaleString('vi-VN')} đ`} 
            gradient="from-rose-500 to-rose-600"
            bgGradient="from-rose-50 to-rose-100"
            iconBg="from-rose-500 to-rose-600"
            loading={loading}
          />
        </div>

        {/* Activity Overview */}
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8">
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Tổng quan hoạt động
              </h2>
              <p className="text-gray-600">Quản lý toàn diện CLB Sinh viên IT</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: 'Quản lý thành viên',
                description: 'Quản lý thông tin, phân quyền và hoạt động của thành viên CLB',
                icon: '👤',
                color: 'from-blue-500 to-blue-600'
              },
              {
                title: 'Tổ chức sự kiện',
                description: 'Lên kế hoạch, thực hiện và theo dõi các sự kiện, workshop',
                icon: '🎯',
                color: 'from-emerald-500 to-emerald-600'
              },
              {
                title: 'Điểm danh QR',
                description: 'Hệ thống điểm danh hiện đại với mã QR và báo cáo chi tiết',
                icon: '📱',
                color: 'from-purple-500 to-purple-600'
              },
              {
                title: 'Quản lý tài chính',
                description: 'Theo dõi thu chi, quỹ CLB và báo cáo tài chính minh bạch',
                icon: '💳',
                color: 'from-amber-500 to-amber-600'
              },
              {
                title: 'Thông báo & Tin tức',
                description: 'Gửi thông báo quan trọng và cập nhật tin tức mới nhất',
                icon: '📢',
                color: 'from-rose-500 to-rose-600'
              },
              {
                title: 'Báo cáo & Thống kê',
                description: 'Xem báo cáo chi tiết về hoạt động và hiệu quả CLB',
                icon: '📊',
                color: 'from-indigo-500 to-indigo-600'
              }
            ].map((feature, index) => (
              <div key={index} className="group p-6 bg-white/50 backdrop-blur-sm rounded-2xl border border-white/20 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                <div className="flex items-start space-x-4">
                  <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-xl flex items-center justify-center text-white text-xl shadow-lg group-hover:shadow-xl transition-shadow`}>
                    {feature.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, gradient, bgGradient, iconBg, loading }) {
  return (
    <div className={`group relative overflow-hidden bg-gradient-to-br ${bgGradient} rounded-3xl border border-white/20 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-[1.03]`}>
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      
      <div className="relative p-8 text-center">
        <div className={`mx-auto w-16 h-16 bg-gradient-to-r ${iconBg} rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg mb-4 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}>
          {icon}
        </div>
        
        <div className="space-y-2">
          <div className="text-gray-600 font-medium text-sm uppercase tracking-wider">
            {label}
          </div>
          <div className={`text-3xl font-bold bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>
            {loading ? (
              <div className="inline-flex items-center">
                <div className="w-6 h-6 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
              </div>
            ) : value}
          </div>
        </div>

        {/* Hover effect indicator */}
        <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left`}></div>
      </div>
    </div>
  );
}
