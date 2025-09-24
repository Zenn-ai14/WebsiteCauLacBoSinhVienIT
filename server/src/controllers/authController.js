import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        member: {
          select: {
            id: true,
            phone: true
          }
        }
      }
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const register = async (req, res) => {
  try {
    const { email, password, name, role, phone } = req.body;
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ message: 'Email đã tồn tại' });
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name, role }
    });
    // Tạo member tương ứng
    await prisma.member.create({
      data: {
        userId: user.id,
        phone: phone || null
      }
    });
    res.status(201).json({ message: 'Đăng ký thành công', user });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ 
      where: { email },
      include: { member: true }
    });
    if (!user) return res.status(400).json({ message: 'Sai email hoặc mật khẩu' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Sai email hoặc mật khẩu' });
    
    // Kiểm tra xem người dùng có member không
    if (!user.member) {
      await prisma.member.create({
        data: {
          userId: user.id
        }
      });
      // Lấy lại thông tin user sau khi tạo member
      const updatedUser = await prisma.user.findUnique({
        where: { id: user.id },
        include: { member: true }
      });
      user.member = updatedUser.member;
    }

    const token = jwt.sign(
      { 
        id: user.id, 
        role: user.role,
        memberId: user.member.id
      }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' }
    );
    
    res.json({ 
      token, 
      user: { 
        id: user.id, 
        email: user.email, 
        name: user.name, 
        role: user.role,
        member: user.member
      } 
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};
