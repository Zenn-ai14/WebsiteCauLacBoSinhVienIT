import React, { useState } from 'react';

export default function MemberForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial || { name: '', email: '', phone: '', faculty: '', class: '' });
  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const handleSubmit = e => {
    e.preventDefault();
    onSubmit(form);
  };
  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input name="name" value={form.name} onChange={handleChange} placeholder="Tên" className="w-full p-2 border rounded" required />
      <input name="email" value={form.email} onChange={handleChange} placeholder="Email" className="w-full p-2 border rounded" required />
      <input name="phone" value={form.phone} onChange={handleChange} placeholder="SĐT" className="w-full p-2 border rounded" />
      <input name="faculty" value={form.faculty} onChange={handleChange} placeholder="Khoa" className="w-full p-2 border rounded" />
      <input name="class" value={form.class} onChange={handleChange} placeholder="Lớp" className="w-full p-2 border rounded" />
      <div className="flex gap-2">
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Lưu</button>
        <button type="button" onClick={onCancel} className="bg-gray-300 px-4 py-2 rounded">Hủy</button>
      </div>
    </form>
  );
}
