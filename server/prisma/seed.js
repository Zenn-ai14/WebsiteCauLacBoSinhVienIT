import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@example.com';
  
  // Kiểm tra xem admin đã tồn tại chưa
  const existingAdmin = await prisma.user.findUnique({
    where: {
      email: adminEmail
    }
  });

  if (!existingAdmin) {
    // Hash mật khẩu
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Tạo tài khoản admin
    const admin = await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        name: 'Administrator',
        role: 'Admin',
        member: {
          create: {
            phone: '0123456789',
            faculty: 'Ban Chủ Nhiệm',
            class: 'Admin'
          }
        }
      }
    });

    console.log('Created admin account:', admin);
  } else {
    console.log('Admin account already exists');
  }

  // Tạo các danh mục tài liệu mẫu
  const categories = [
    {
      name: 'Tài liệu học tập',
      description: 'Tài liệu phục vụ học tập: sách, bài giảng, slide...'
    },
    {
      name: 'Tài liệu chuyên ngành',
      description: 'Tài liệu chuyên ngành CNTT: sách chuyên ngành, báo cáo kỹ thuật...'
    },
    {
      name: 'Đề thi - Kiểm tra',
      description: 'Ngân hàng đề thi, kiểm tra các môn học'
    },
    {
      name: 'Dự án mẫu',
      description: 'Các dự án mẫu, source code tham khảo'
    },
    {
      name: 'Tài liệu CLB',
      description: 'Tài liệu nội bộ của CLB: quy định, hướng dẫn, biểu mẫu...'
    },
    {
      name: 'Tài liệu kỹ năng',
      description: 'Tài liệu về các kỹ năng mềm, kỹ năng nghề nghiệp'
    },
    {
      name: 'Khác',
      description: 'Các tài liệu khác'
    }
  ];

  // Tạo các danh mục
  for (const category of categories) {
    const existingCategory = await prisma.documentCategory.findFirst({
      where: {
        name: category.name
      }
    });

    if (!existingCategory) {
      await prisma.documentCategory.create({
        data: category
      });
      console.log('Created category:', category.name);
    } else {
      console.log('Category already exists:', category.name);
      console.log(`Danh mục ${category.name} đã tồn tại`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
