import { PrismaClient } from '@prisma/client';
import { generateQRToken } from '../src/utils/qrCodeUtils.js';

const prisma = new PrismaClient();

async function updateEventQRCodes() {
  try {
    console.log('🔄 Bắt đầu cập nhật QR code cho các sự kiện...');
    
    // Lấy tất cả events chưa có QR code
    const eventsWithoutQR = await prisma.event.findMany({
      where: {
        qrCode: null
      }
    });

    console.log(`📋 Tìm thấy ${eventsWithoutQR.length} sự kiện chưa có QR code`);

    if (eventsWithoutQR.length === 0) {
      console.log('✅ Tất cả sự kiện đã có QR code!');
      return;
    }

    // Cập nhật QR code cho từng event
    for (const event of eventsWithoutQR) {
      const qrCode = generateQRToken();
      const qrExpiry = new Date();
      qrExpiry.setFullYear(qrExpiry.getFullYear() + 1); // Valid for a year

      await prisma.event.update({
        where: { id: event.id },
        data: {
          qrCode,
          qrExpiry
        }
      });

      console.log(`✅ Đã cập nhật QR code cho sự kiện: ${event.title} (ID: ${event.id})`);
    }

    console.log('🎉 Hoàn thành cập nhật QR code cho tất cả sự kiện!');

    // Hiển thị danh sách events có QR code
    const allEvents = await prisma.event.findMany({
      select: {
        id: true,
        title: true,
        qrCode: true,
        qrExpiry: true
      }
    });

    console.log('\n📊 Danh sách tất cả sự kiện:');
    allEvents.forEach(event => {
      console.log(`- ${event.title} (ID: ${event.id}): ${event.qrCode ? '✅ Có QR' : '❌ Chưa có QR'}`);
    });

  } catch (error) {
    console.error('❌ Lỗi khi cập nhật QR code:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateEventQRCodes();
