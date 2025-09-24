import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const registerEvent = async (req, res) => {
  try {
    const { memberId, eventId } = req.body;
    const registration = await prisma.registration.create({ data: { memberId, eventId, status: 'pending' } });
    res.status(201).json({ message: 'Đăng ký thành công', registration });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const approveRegistration = async (req, res) => {
  try {
    const registration = await prisma.registration.update({ where: { id: Number(req.params.id) }, data: { status: 'approved' } });
    res.json({ message: 'Duyệt đăng ký thành công', registration });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const rejectRegistration = async (req, res) => {
  try {
    const registration = await prisma.registration.update({ where: { id: Number(req.params.id) }, data: { status: 'rejected' } });
    res.json({ message: 'Từ chối đăng ký thành công', registration });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const getRegistrationsByEvent = async (req, res) => {
  try {
    const registrations = await prisma.registration.findMany({ where: { eventId: Number(req.params.eventId) }, include: { member: true } });
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const getRegistrationsByMember = async (req, res) => {
  try {
    const registrations = await prisma.registration.findMany({ where: { memberId: Number(req.params.memberId) }, include: { event: true } });
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};
