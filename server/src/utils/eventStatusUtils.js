import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const updateEventStatus = async () => {
  const now = new Date();
  
  // Update completed events
  await prisma.event.updateMany({
    where: {
      endTime: {
        lt: now
      },
      status: {
        not: 'cancelled'
      }
    },
    data: {
      status: 'completed'
    }
  });

  // Update ongoing events
  await prisma.event.updateMany({
    where: {
      startTime: {
        lte: now
      },
      endTime: {
        gt: now
      },
      status: 'upcoming'
    },
    data: {
      status: 'ongoing'
    }
  });
};
