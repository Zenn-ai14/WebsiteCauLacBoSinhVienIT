import { PrismaClient } from '@prisma/client';
import { createHash } from 'crypto';

const prisma = new PrismaClient();

async function main() {
  // Create a simple hash for the password (this is just for demo purposes)
  const hashedPassword = createHash('sha256').update('admin123').digest('hex');

  const admin = await prisma.user.create({
    data: {
      email: 'admin@clbsvit.com',
      password: hashedPassword,
      name: 'Administrator',
      role: 'Admin',
    },
  });

  console.log('Admin account created:', admin);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
