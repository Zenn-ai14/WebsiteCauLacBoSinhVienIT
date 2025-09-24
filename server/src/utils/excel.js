import ExcelJS from 'exceljs';

export async function exportMembersToExcel(members) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Members');
  worksheet.columns = [
    { header: 'ID', key: 'id', width: 10 },
    { header: 'Tên', key: 'name', width: 30 },
    { header: 'Email', key: 'email', width: 30 },
    { header: 'Vai trò', key: 'role', width: 15 },
    { header: 'SĐT', key: 'phone', width: 15 },
    { header: 'Khoa', key: 'faculty', width: 20 },
    { header: 'Lớp', key: 'class', width: 20 },
    { header: 'Ngày tham gia', key: 'joinDate', width: 20 },
  ];
  members.forEach(m => {
    worksheet.addRow({
      id: m.id,
      name: m.user?.name,
      email: m.user?.email,
      role: m.user?.role,
      phone: m.phone,
      faculty: m.faculty,
      class: m.class,
      joinDate: m.joinDate ? m.joinDate.toISOString().split('T')[0] : ''
    });
  });
  return workbook;
}
