import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const getAllNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany();
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const createNotification = async (req, res) => {
  try {
    const { title, content, isPublic, createdBy } = req.body;
    const notification = await prisma.notification.create({ data: { title, content, isPublic, createdBy } });
    res.status(201).json({ message: 'Tạo thông báo thành công', notification });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    await prisma.notification.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Xóa thông báo thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};
