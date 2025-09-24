import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const getAttendanceReport = async (req, res) => {
  // Dummy: tổng hợp điểm danh, cần bổ sung xuất Excel/PDF
  try {
    const data = await prisma.attendance.findMany({ include: { event: true, member: true } });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const getFinanceReport = async (req, res) => {
  // Dummy: tổng hợp thu/chi, cần bổ sung xuất Excel/PDF
  try {
    const thu = await prisma.fund.aggregate({ _sum: { amount: true }, where: { type: 'thu' } });
    const chi = await prisma.fund.aggregate({ _sum: { amount: true }, where: { type: 'chi' } });
    res.json({ thu: thu._sum.amount || 0, chi: chi._sum.amount || 0 });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const getMemberReport = async (req, res) => {
  // Dummy: tổng hợp thành viên, cần bổ sung xuất Excel/PDF
  try {
    const count = await prisma.member.count();
    res.json({ total: count });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};
