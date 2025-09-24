import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({ select: { id: true, email: true, name: true, role: true, createdAt: true } });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const userId = req.params.id ? Number(req.params.id) : req.user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        member: {
          select: {
            phone: true,
            faculty: true,
            class: true
          }
        }
      }
    });
    if (!user) return res.status(404).json({ message: 'Không tìm thấy user' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { name, role } = req.body;
    const user = await prisma.user.update({ where: { id: Number(req.params.id) }, data: { name, role } });
    res.json({ message: 'Cập nhật thành công', user });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const userId = Number(req.params.id);

    // Kiểm tra role hợp lệ
    const validRoles = ['Admin', 'BCN', 'TruongBan', 'ThanhVien'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: 'Role không hợp lệ' });
    }

    // Không cho phép Admin tự hạ cấp quyền của chính mình
    if (userId === req.user.id) {
      return res.status(403).json({ message: 'Không thể thay đổi role của chính mình' });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        email: true,
        name: true,
        role: true
      }
    });

    res.json({ 
      message: 'Cập nhật role thành công',
      user 
    });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ message: 'Không tìm thấy user' });
    }
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, email, phone, faculty, class: className } = req.body;
    
    // Cập nhật thông tin user
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name,
        email,
        member: {
          update: {
            phone,
            faculty,
            class: className
          }
        }
      },
      include: {
        member: true
      }
    });
    
    res.json({ message: 'Cập nhật hồ sơ thành công', user });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Xóa user thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};
