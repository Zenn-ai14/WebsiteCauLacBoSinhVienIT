const express = require('express');
const router = express.Router();
const prisma = require('../prisma');

// Public: Lấy danh sách sự kiện
router.get('/events', async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      orderBy: { startTime: 'desc' },
      take: 6 // chỉ lấy 6 sự kiện mới nhất cho trang chủ
    });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi lấy sự kiện' });
  }
});

// Public: Lấy danh sách thông báo
router.get('/notifications', async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5
    });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi lấy thông báo' });
  }
});

// Public: Lấy thông tin giới thiệu
router.get('/about', async (req, res) => {
  try {
    // Có thể lưu nội dung giới thiệu ở bảng riêng hoặc lấy từ bảng settings
    const about = await prisma.setting.findFirst({ where: { key: 'about' } });
    res.json({ about: about?.value || '' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi lấy thông tin giới thiệu' });
  }
});

// Public: Lấy danh sách tài liệu
router.get('/documents', async (req, res) => {
  try {
    const docs = await prisma.document.findMany({ orderBy: { createdAt: 'desc' }, take: 6 });
    res.json(docs);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi lấy tài liệu' });
  }
});

module.exports = router;
