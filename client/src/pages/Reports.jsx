import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function Reports() {
  const [attendance, setAttendance] = useState([]);
  const [finance, setFinance] = useState({ thu: 0, chi: 0 });
  const [members, setMembers] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/reports/attendance'),
      api.get('/reports/finance'),
      api.get('/reports/member')
    ]).then(([a, f, m]) => {
      setAttendance(a.data);
      setFinance(f.data);
      setMembers(m.data.total);
      setLoading(false);
    });
  }, []);

  if (loading) return <div>Đang tải...</div>;

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Báo cáo - Thống kê</h2>
      <div className="mb-4">Tổng thành viên: <b>{members}</b></div>
      <div className="mb-4">Tổng thu: <b>{finance.thu}</b> | Tổng chi: <b>{finance.chi}</b></div>
      <div>
        <h3 className="font-semibold mb-2">Điểm danh gần đây</h3>
        <ul className="bg-white rounded shadow divide-y">
          {attendance.slice(0, 10).map(a => (
            <li key={a.id} className="p-2">
              {a.member?.user?.name} - {a.event?.title} ({new Date(a.time).toLocaleString()})
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
