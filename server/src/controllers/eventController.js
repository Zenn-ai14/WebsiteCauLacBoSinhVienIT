import { PrismaClient } from '@prisma/client';
import { generateQRToken, isQRExpired } from '../utils/qrCodeUtils.js';

const prisma = new PrismaClient();

export const getAllEvents = async (req, res) => {
  try {
    console.log('Getting all events...');
    
    // First, let's test a simple query
    const events = await prisma.event.findMany({
      orderBy: { 
        createdAt: 'desc' 
      }
    });
    
    console.log(`Found ${events.length} events`);
    
    // Check if any event has isArchived field
    const sampleEvent = events[0];
    if (sampleEvent) {
      console.log('Sample event isArchived value:', sampleEvent.isArchived);
      console.log('Sample event fields:', Object.keys(sampleEvent));
    }
    
    // Filter out archived events safely
    const nonArchivedEvents = events.filter(event => event.isArchived !== true);
    
    console.log(`Returning ${nonArchivedEvents.length} non-archived events`);
    res.json(nonArchivedEvents);
  } catch (err) {
    console.error('Error in getAllEvents:', err);
    console.error('Full error stack:', err.stack);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const getEventById = async (req, res) => {
  try {
    const event = await prisma.event.findUnique({ where: { id: Number(req.params.id) } });
    if (!event) return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const createEvent = async (req, res) => {
  try {
    const { name, description, startTime, endTime, quota, location } = req.body;
    const userId = req.user.id;

    // Tạo QR code với thời gian hết hạn dài (mặc định 1 năm)
    // QR code check will be restricted by event time instead
    const qrCode = generateQRToken();
    const qrExpiry = new Date();
    qrExpiry.setFullYear(qrExpiry.getFullYear() + 1); // Valid for a year

    const event = await prisma.event.create({ 
      data: { 
        title: name,
        description, 
        startTime: new Date(startTime), 
        endTime: new Date(endTime), 
        quota: parseInt(quota),
        location,
        autoClose: true,
        qrCode,
        qrExpiry,
        status: 'upcoming',
        type: 'GENERAL',
        priority: 'NORMAL',
        isPublic: true,
        createdBy: userId
      }
    });

    // Lấy thông tin người tạo
    const creator = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true }
    });

    // Tạo thông báo về sự kiện mới
    await prisma.notification.create({
      data: {
        title: "Sự kiện mới: " + name,
        content: `Sự kiện "${name}" đã được tạo bởi ${creator.name}.\nThời gian: ${new Date(startTime).toLocaleDateString()} - ${new Date(endTime).toLocaleDateString()}\nĐịa điểm: ${location}\n${description || ""}`,
        isPublic: true,
        createdBy: userId
      }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId,
        action: `Tạo sự kiện mới: ${name}`
      }
    });
    
    res.status(201).json({ message: 'Tạo sự kiện thành công', event });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const { title, description, startTime, endTime, quota } = req.body;
    const event = await prisma.event.update({ where: { id: Number(req.params.id) }, data: { title, description, startTime: new Date(startTime), endTime: new Date(endTime), quota } });
    res.json({ message: 'Cập nhật sự kiện thành công', event });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};



export const deleteEvent = async (req, res) => {
  try {
    const eventId = Number(req.params.id);
    const userId = req.user.id;

    // Kiểm tra sự kiện tồn tại
    const event = await prisma.event.findUnique({
      where: { id: eventId }
    });

    if (!event) {
      return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
    }

    // Kiểm tra quyền xóa (chỉ admin, BCN hoặc người tạo mới được xóa)
    if (event.createdBy !== userId && req.user.role !== 'Admin' && req.user.role !== 'BCN') {
      return res.status(403).json({ message: 'Bạn không có quyền xóa sự kiện này' });
    }

    // Lấy thông tin người xóa
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true }
    });

    // Sử dụng transaction để đảm bảo tính toàn vẹn dữ liệu
    await prisma.$transaction(async (tx) => {
      // Kiểm tra xem có attendances liên quan không
      const attendanceCount = await tx.attendance.count({
        where: { eventId: eventId }
      });

      const registrationCount = await tx.registration.count({
        where: { eventId: eventId }
      });

      // Xóa các dữ liệu liên quan trước khi xóa sự kiện
      if (attendanceCount > 0) {
        await tx.attendance.deleteMany({
          where: { eventId: eventId }
        });
      }

      if (registrationCount > 0) {
        await tx.registration.deleteMany({
          where: { eventId: eventId }
        });
      }

      // Xóa sự kiện
      await tx.event.delete({ 
        where: { id: eventId } 
      });

      // Tạo thông báo về việc xóa sự kiện
      await tx.notification.create({
        data: {
          title: "Sự kiện đã bị xóa",
          content: `Sự kiện "${event.title}" đã bị xóa bởi ${user.name}${attendanceCount > 0 ? ` (Đã xóa ${attendanceCount} bản ghi điểm danh)` : ''}${registrationCount > 0 ? ` (Đã xóa ${registrationCount} đăng ký)` : ''}`,
          isPublic: true,
          createdBy: userId
        }
      });

      // Ghi log hoạt động
      await tx.activityLog.create({
        data: {
          userId: userId,
          action: `Xóa sự kiện: ${event.title}${attendanceCount > 0 || registrationCount > 0 ? ` (có dữ liệu liên quan: ${attendanceCount} điểm danh, ${registrationCount} đăng ký)` : ''}`
        }
      });
    });

    res.json({ message: 'Xóa sự kiện thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Generate QR code with embedded eventId for attendance
export const generateEventQRWithId = async (req, res) => {
  try {
    const eventId = Number(req.params.id);

    const event = await prisma.event.findUnique({
      where: { id: eventId }
    });

    if (!event) {
      return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
    }

    // Kiểm tra quyền tạo QR (chỉ admin, BCN hoặc người tạo)
    if (event.createdBy !== req.user.id && req.user.role !== 'Admin' && req.user.role !== 'BCN') {
      return res.status(403).json({ message: 'Bạn không có quyền tạo mã QR cho sự kiện này' });
    }

    // Tạo QR data chứa eventId
    const qrData = {
      eventId: eventId,
      eventTitle: event.title,
      timestamp: new Date().toISOString()
    };

    // Chuyển đổi thành JSON string để embed vào QR code
    const qrCodeData = JSON.stringify(qrData);

    // Kiểm tra trạng thái sự kiện
    const now = new Date();
    const startTime = new Date(event.startTime);
    const endTime = new Date(event.endTime);

    let qrMessage = 'Mã QR điểm danh đã được tạo';
    if (now < startTime) {
      qrMessage += '. Lưu ý: Sự kiện chưa bắt đầu.';
    } else if (now > endTime) {
      qrMessage += '. Lưu ý: Sự kiện đã kết thúc.';
    }

    // Cập nhật trạng thái sự kiện
    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: { 
        status: now >= startTime && now <= endTime ? 'ongoing' : 
                now < startTime ? 'upcoming' : 'completed'
      }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId: req.user.id,
        action: `Tạo mã QR điểm danh cho sự kiện: ${event.title}`
      }
    });

    res.json({
      message: qrMessage,
      qrData: qrCodeData,
      eventId: eventId,
      eventTitle: event.title,
      eventStatus: updatedEvent.status,
      eventStart: event.startTime,
      eventEnd: event.endTime,
      generatedAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('Error generating attendance QR:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Generate new QR code for event
export const generateEventQR = async (req, res) => {
  try {
    const eventId = Number(req.params.id);
    const { validityMinutes = 1440 } = req.body; // QR code valid for 24 hours by default

    const event = await prisma.event.findUnique({
      where: { id: eventId }
    });

    if (!event) {
      return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
    }

    // Kiểm tra quyền tạo QR (chỉ admin, BCN hoặc người tạo)
    if (event.createdBy !== req.user.id && req.user.role !== 'Admin' && req.user.role !== 'BCN') {
      return res.status(403).json({ message: 'Bạn không có quyền tạo mã QR cho sự kiện này' });
    }

    // Kiểm tra trạng thái sự kiện
    const now = new Date();
    const startTime = new Date(event.startTime);
    const endTime = new Date(event.endTime);

    // No time restriction on QR code generation
    // But inform user of event timing
    let qrMessage = '';
    if (now < startTime) {
      qrMessage = 'Lưu ý: Sự kiện chưa bắt đầu. Mã QR chỉ hoạt động trong thời gian sự kiện.';
    } else if (now > endTime) {
      qrMessage = 'Lưu ý: Sự kiện đã kết thúc. Mã QR không thể sử dụng để điểm danh.';
    }

    // Tạo QR code mới
    const qrCode = generateQRToken();
    const qrExpiry = new Date(Date.now() + validityMinutes * 60000);

    // Cập nhật sự kiện với QR code mới và trạng thái
    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: { 
        qrCode, 
        qrExpiry,
        status: now >= startTime ? 'ongoing' : 'upcoming'
      }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId: req.user.id,
        action: `Tạo mã QR mới cho sự kiện: ${event.title}`
      }
    });

    res.json({
      message: qrMessage || 'Đã tạo mã QR mới',
      qrCode: updatedEvent.qrCode,
      expiresAt: updatedEvent.qrExpiry,
      eventStatus: updatedEvent.status,
      eventStart: event.startTime,
      eventEnd: event.endTime
    });
  } catch (err) {
    console.error('Error generating QR:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Verify QR code and mark attendance
export const verifyQRAndAttend = async (req, res) => {
  try {
    const { qrCode } = req.body;
    const memberId = req.user.member.id;

    const event = await prisma.event.findUnique({
      where: { qrCode },
      include: {
        registrations: {
          where: { memberId, status: 'approved' }
        }
      }
    });

    if (!event) {
      return res.status(404).json({ message: 'Mã QR không hợp lệ' });
    }

    if (isQRExpired(event.qrExpiry)) {
      return res.status(400).json({ message: 'Mã QR đã hết hạn' });
    }
    
    // Check if scanning is happening during event time
    const now = new Date();
    const eventStart = new Date(event.startTime);
    const eventEnd = new Date(event.endTime);
    
    if (now < eventStart) {
      return res.status(400).json({ message: 'Sự kiện chưa bắt đầu' });
    }
    
    if (now > eventEnd) {
      return res.status(400).json({ message: 'Sự kiện đã kết thúc' });
    }

    if (event.registrations.length === 0) {
      return res.status(403).json({ message: 'Bạn chưa đăng ký sự kiện này' });
    }

    // Check if already attended
    const existingAttendance = await prisma.attendance.findFirst({
      where: { eventId: event.id, memberId }
    });

    if (existingAttendance) {
      return res.status(400).json({ message: 'Bạn đã điểm danh rồi' });
    }

    // Mark attendance
    const attendance = await prisma.attendance.create({
      data: {
        eventId: event.id,
        memberId,
      }
    });

    res.json({
      message: 'Điểm danh thành công',
      attendance
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Get event attendance statistics
export const getEventAttendance = async (req, res) => {
  try {
    const eventId = Number(req.params.id);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        registrations: {
          where: { status: 'approved' },
          include: { member: { include: { user: true } } }
        },
        attendances: {
          include: { member: { include: { user: true } } }
        }
      }
    });

    if (!event) {
      return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
    }

    const stats = {
      totalRegistered: event.registrations.length,
      totalAttended: event.attendances.length,
      attendanceRate: event.registrations.length > 0 
        ? (event.attendances.length / event.registrations.length * 100).toFixed(1)
        : 0,
      attendees: event.attendances.map(att => ({
        id: att.member.userId,
        name: att.member.user.name,
        time: att.time
      })),
      notAttended: event.registrations
        .filter(reg => !event.attendances.some(att => att.memberId === reg.memberId))
        .map(reg => ({
          id: reg.member.userId,
          name: reg.member.user.name
        }))
    };

    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Tạo QR code cho điểm danh sự kiện
export const generateEventQRCode = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    // Kiểm tra sự kiện tồn tại
    const event = await prisma.event.findUnique({
      where: { id: parseInt(eventId) }
    });

    if (!event) {
      return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
    }

    // Kiểm tra quyền tạo QR (admin, BCN hoặc người tạo sự kiện)
    if (event.createdBy !== userId && req.user.role !== 'Admin' && req.user.role !== 'BCN') {
      return res.status(403).json({ message: 'Bạn không có quyền tạo QR cho sự kiện này' });
    }

    // Tạo QR data với eventId
    const qrData = JSON.stringify({
      eventId: parseInt(eventId),
      eventTitle: event.title,
      timestamp: new Date().toISOString()
    });

    // Cập nhật QR code và thời gian hết hạn
    const qrExpiry = new Date(event.endTime);
    qrExpiry.setHours(qrExpiry.getHours() + 2); // QR hết hạn 2 giờ sau khi sự kiện kết thúc

    const updatedEvent = await prisma.event.update({
      where: { id: parseInt(eventId) },
      data: {
        qrCode: qrData,
        qrExpiry: qrExpiry
      }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId,
        action: `Tạo QR code điểm danh cho sự kiện: ${event.title}`
      }
    });

    res.json({
      message: 'Tạo QR code thành công',
      qrData: qrData,
      qrExpiry: qrExpiry,
      event: {
        id: updatedEvent.id,
        title: updatedEvent.title,
        startTime: updatedEvent.startTime,
        endTime: updatedEvent.endTime
      }
    });

  } catch (err) {
    console.error('Lỗi tạo QR code:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Lấy thông tin QR code của sự kiện
export const getEventQRCode = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await prisma.event.findUnique({
      where: { id: parseInt(eventId) },
      select: {
        id: true,
        title: true,
        startTime: true,
        endTime: true,
        qrCode: true,
        qrExpiry: true,
        status: true
      }
    });

    if (!event) {
      return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
    }

    // Kiểm tra QR có hết hạn không
    const isExpired = event.qrExpiry && new Date() > new Date(event.qrExpiry);

    res.json({
      event,
      qrData: event.qrCode,
      isExpired,
      canAttend: !isExpired && new Date() >= new Date(event.startTime)
    });

  } catch (err) {
    console.error('Lỗi lấy QR code:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Archive completed events
export const archiveCompletedEvents = async (req, res) => {
  try {
    const userId = req.user.id;

    // Chỉ admin và BCN mới được phép archive
    if (req.user.role !== 'Admin' && req.user.role !== 'BCN') {
      return res.status(403).json({ message: 'Không có quyền thực hiện hành động này' });
    }

    // Tìm tất cả sự kiện đã kết thúc nhưng chưa được archive
    const completedEvents = await prisma.event.findMany({
      where: {
        status: 'completed',
        isArchived: false
      }
    });

    if (completedEvents.length === 0) {
      return res.json({ 
        message: 'Không có sự kiện đã kết thúc nào để archive',
        archivedCount: 0
      });
    }

    // Archive tất cả sự kiện đã kết thúc
    const result = await prisma.event.updateMany({
      where: {
        status: 'completed',
        isArchived: false
      },
      data: {
        isArchived: true,
        updatedAt: new Date()
      }
    });

    // Tạo thông báo
    await prisma.notification.create({
      data: {
        title: "Sự kiện đã được đưa vào kho lưu trữ",
        content: `${result.count} sự kiện đã kết thúc được đưa vào kho lưu trữ bởi ${req.user.name}`,
        isPublic: false,
        createdBy: userId
      }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId: userId,
        action: `Archive ${result.count} sự kiện đã kết thúc`
      }
    });

    res.json({
      message: `Đã đưa ${result.count} sự kiện vào kho lưu trữ thành công`,
      archivedCount: result.count,
      events: completedEvents.map(e => ({ id: e.id, title: e.title }))
    });

  } catch (err) {
    console.error('Lỗi archive events:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Archive a specific event
export const archiveEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    
    // Chỉ admin và BCN mới được phép archive
    if (!user || !['Admin', 'BCN'].includes(user.role)) {
      return res.status(403).json({ message: 'Không có quyền thực hiện hành động này' });
    }

    // Kiểm tra sự kiện có tồn tại không
    const event = await prisma.event.findUnique({
      where: { id: parseInt(id) }
    });

    if (!event) {
      return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
    }

    if (event.isArchived) {
      return res.status(400).json({ message: 'Sự kiện đã được đưa vào kho lưu trữ' });
    }

    // Archive sự kiện
    const archivedEvent = await prisma.event.update({
      where: { id: parseInt(id) },
      data: { 
        isArchived: true,
        updatedAt: new Date()
      }
    });

    // Ghi log hoạt động nếu có bảng activityLog
    try {
      await prisma.activityLog.create({
        data: {
          userId: user.id,
          action: `Archive sự kiện: ${event.title}`,
          timestamp: new Date()
        }
      });
    } catch (logError) {
      console.log('Cannot log activity (table may not exist):', logError.message);
    }

    res.json({
      message: 'Đã đưa sự kiện vào kho lưu trữ thành công',
      event: {
        id: archivedEvent.id,
        title: archivedEvent.title,
        isArchived: archivedEvent.isArchived
      }
    });

  } catch (err) {
    console.error('Lỗi archive event:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Get archived events
export const getArchivedEvents = async (req, res) => {
  try {
    const archivedEvents = await prisma.event.findMany({
      where: { 
        isArchived: true 
      },
      orderBy: { 
        updatedAt: 'desc' 
      },
      include: {
        attendances: {
          select: {
            id: true
          }
        }
      }
    });

    // Thêm thống kê cho từng sự kiện
    const eventsWithStats = archivedEvents.map(event => ({
      ...event,
      attendanceCount: event.attendances.length
    }));

    res.json(eventsWithStats);
  } catch (err) {
    console.error('Lỗi lấy archived events:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Restore event from archive
export const restoreEvent = async (req, res) => {
  try {
    const eventId = Number(req.params.id);
    
    console.log('Attempting to restore event:', eventId);
    
    // Kiểm tra sự kiện tồn tại và đã được lưu trữ
    const event = await prisma.event.findUnique({
      where: { id: eventId }
    });

    console.log('Found event:', event ? event.title : 'not found');

    if (!event) {
      return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
    }

    if (!event.isArchived) {
      return res.status(400).json({ message: 'Sự kiện này chưa được lưu trữ' });
    }

    // Khôi phục sự kiện
    const restoredEvent = await prisma.event.update({
      where: { id: eventId },
      data: { 
        isArchived: false,
        updatedAt: new Date()
      }
    });

    // Thử log hoạt động nếu có thể
    try {
      await prisma.activityLog.create({
        data: {
          userId: req.user.id,
          action: 'RESTORE_EVENT',
          details: `Khôi phục sự kiện: ${event.title}`,
          targetId: eventId.toString(),
          targetType: 'Event'
        }
      });
    } catch (logError) {
      console.log('Activity log creation failed:', logError.message);
      // Bỏ qua lỗi này nếu table không tồn tại
    }

    console.log('Event restored successfully');
    res.json({ 
      message: 'Khôi phục sự kiện thành công', 
      event: restoredEvent 
    });
  } catch (err) {
    console.error('Lỗi khôi phục sự kiện:', err);
    console.error('Error stack:', err.stack);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Permanent delete event
export const permanentDeleteEvent = async (req, res) => {
  try {
    const eventId = Number(req.params.id);
    
    console.log('Attempting to delete event:', eventId);
    
    // Kiểm tra sự kiện tồn tại và đã được lưu trữ
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        attendances: true,
        registrations: true
      }
    });

    console.log('Found event:', event ? event.title : 'not found');

    if (!event) {
      return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
    }

    if (!event.isArchived) {
      return res.status(400).json({ message: 'Chỉ có thể xóa vĩnh viễn sự kiện đã được lưu trữ' });
    }

    // Sử dụng transaction để đảm bảo tính toàn vẹn dữ liệu
    await prisma.$transaction(async (tx) => {
      console.log('Starting transaction...');
      
      // Xóa attendances trước
      if (event.attendances.length > 0) {
        console.log('Deleting attendances...');
        await tx.attendance.deleteMany({
          where: { eventId: eventId }
        });
      }

      // Xóa registrations trước
      if (event.registrations.length > 0) {
        console.log('Deleting registrations...');
        await tx.registration.deleteMany({
          where: { eventId: eventId }
        });
      }

      // Thử xóa activity logs nếu table tồn tại
      try {
        console.log('Trying to delete activity logs...');
        await tx.activityLog.deleteMany({
          where: {
            targetId: eventId.toString(),
            targetType: 'Event'
          }
        });
      } catch (logError) {
        console.log('Activity log deletion failed (table might not exist):', logError.message);
        // Bỏ qua lỗi này nếu table không tồn tại
      }

      // Xóa sự kiện
      console.log('Deleting event...');
      await tx.event.delete({
        where: { id: eventId }
      });

      // Thử log hoạt động xóa nếu có thể
      try {
        await tx.activityLog.create({
          data: {
            userId: req.user.id,
            action: 'PERMANENT_DELETE_EVENT',
            details: `Xóa vĩnh viễn sự kiện: ${event.title}`,
            targetId: eventId.toString(),
            targetType: 'Event'
          }
        });
      } catch (logError) {
        console.log('Activity log creation failed:', logError.message);
        // Bỏ qua lỗi này nếu table không tồn tại
      }
    });

    console.log('Event deleted successfully');
    res.json({ message: 'Đã xóa sự kiện vĩnh viễn thành công' });
  } catch (err) {
    console.error('Lỗi xóa vĩnh viễn sự kiện:', err);
    console.error('Error stack:', err.stack);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};
