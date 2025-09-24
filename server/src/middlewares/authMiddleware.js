import jwt from 'jsonwebtoken';

import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('Auth failed: No Bearer token found', {
      authHeader: authHeader ? authHeader.substring(0, 20) + '...' : 'null'
    });
    return res.status(401).json({ message: 'Không có token xác thực' });
  }

  const token = authHeader.split(' ')[1];
  
  if (!token) {
    console.log('Auth failed: Empty token');
    return res.status(401).json({ message: 'Token trống' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Token decoded successfully for user:', decoded.id);
    
    // Lấy thông tin user kèm member
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: { member: true }
    });

    if (!user) {
      console.log('Auth failed: User not found with id:', decoded.id);
      return res.status(401).json({ message: 'Người dùng không tồn tại' });
    }

    // Tự động tạo member nếu chưa có
    if (!user.member) {
      console.log('Creating member for user:', user.id);
      const member = await prisma.member.create({
        data: {
          userId: user.id
        }
      });
      user.member = member;
    }

    req.user = user;
    next();
  } catch (err) {
    console.log('Auth failed: Token verification error:', err.message);
    res.status(401).json({ message: 'Token không hợp lệ', error: err.message });
  }
};

// Optional authentication - không bắt buộc phải đăng nhập
export const optionalAuthenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // Nếu không có token, tiếp tục mà không set req.user
    req.user = null;
    return next();
  }
  
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Lấy thông tin user kèm member
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: { member: true }
    });

    if (user) {
      // Tự động tạo member nếu chưa có
      if (!user.member) {
        const member = await prisma.member.create({
          data: {
            userId: user.id
          }
        });
        user.member = member;
      }
      req.user = user;
    } else {
      req.user = null;
    }
  } catch (err) {
    // Nếu token không hợp lệ, tiếp tục mà không set req.user
    req.user = null;
  }
  
  next();
};

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Không đủ quyền truy cập' });
  }
  next();
};
