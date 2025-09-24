import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const getAllMembers = async (req, res) => {
  try {
    const members = await prisma.member.findMany({ include: { user: true } });
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const getMemberById = async (req, res) => {
  try {
    const member = await prisma.member.findUnique({ where: { id: Number(req.params.id) }, include: { user: true } });
    if (!member) return res.status(404).json({ message: 'Không tìm thấy member' });
    res.json(member);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const createMember = async (req, res) => {
  try {
    const { userId, phone, faculty, class: className, joinDate } = req.body;
    const member = await prisma.member.create({ data: { userId, phone, faculty, class: className, joinDate } });
    res.status(201).json({ message: 'Tạo member thành công', member });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const updateMember = async (req, res) => {
  try {
    const { phone, faculty, class: className, joinDate } = req.body;
    const member = await prisma.member.update({ where: { id: Number(req.params.id) }, data: { phone, faculty, class: className, joinDate } });
    res.json({ message: 'Cập nhật thành công', member });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const deleteMember = async (req, res) => {
  try {
    await prisma.member.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Xóa member thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Dummy import/export (cần bổ sung xử lý file thực tế)
export const importMembers = async (req, res) => {
  res.json({ message: 'Import members (chưa triển khai)' });
};
export const exportMembers = async (req, res) => {
  res.json({ message: 'Export members (chưa triển khai)' });
};
