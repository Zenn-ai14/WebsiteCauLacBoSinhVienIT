import { PrismaClient } from '@prisma/client';
import bcryptjs from 'bcryptjs';
import crypto from 'crypto';

const prisma = new PrismaClient();

async function main() {
  // Generate new password hash using bcryptjs
  const bcryptHashedPassword = await bcryptjs.hash('admin123', 10);
  
  // Tìm admin user bằng SHA-256 hash hiện tại
  const sha256Hash = crypto.createHash('sha256').update('admin123').digest('hex');
  
  const updatedUser = await prisma.user.update({
    where: {
      email: 'admin@clbsvit.com'
    },
    data: {
      password: bcryptHashedPassword
    }
  });

  console.log('Admin password updated:', updatedUser);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
