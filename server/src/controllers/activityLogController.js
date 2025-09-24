import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const logActivity = async (userId, action) => {
  await prisma.activityLog.create({ data: { userId, action } });
};

export const getLogs = async (req, res) => {
  try {
    const logs = await prisma.activityLog.findMany({ include: { user: true }, orderBy: { createdAt: 'desc' } });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};
