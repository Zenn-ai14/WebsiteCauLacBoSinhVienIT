import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const getAllAttendances = async (req, res) => {
  try {
    const attendances = await prisma.attendance.findMany({
      include: {
        member: {
          include: {
            user: true
          }
        },
        user: true,
        event: true
      }
    });
    res.json(attendances);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const checkIn = async (req, res) => {
  try {
    const { eventId, memberId } = req.body;
    const userId = req.user.id; // Lấy ID của người thực hiện hành động

    // Kiểm tra event và member tồn tại
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { title: true }
    });
    
    const member = await prisma.member.findUnique({
      where: { id: memberId },
      include: { user: { select: { name: true } } }
    });

    if (!event || !member) {
      return res.status(404).json({ message: 'Không tìm thấy sự kiện hoặc thành viên' });
    }

    // Tạo điểm danh
    const attendance = await prisma.attendance.create({ 
      data: { eventId, memberId } 
    });

    // Tạo thông báo
    await prisma.notification.create({
      data: {
        title: `Điểm danh: ${event.title}`,
        content: `${member.user.name} đã được điểm danh cho sự kiện ${event.title}`,
        isPublic: true,
        createdBy: userId
      }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId,
        action: `Điểm danh thành viên ${member.user.name} cho sự kiện ${event.title}`
      }
    });

    res.status(201).json({ message: 'Điểm danh thành công', attendance });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const getAttendanceByEvent = async (req, res) => {
  try {
    const attendances = await prisma.attendance.findMany({ where: { eventId: Number(req.params.eventId) }, include: { member: true } });
    res.json(attendances);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

export const getAttendanceByMember = async (req, res) => {
  try {
    const attendances = await prisma.attendance.findMany({ where: { memberId: Number(req.params.memberId) }, include: { event: true } });
    res.json(attendances);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Điểm danh bằng QR Code
export const checkInByQR = async (req, res) => {
  try {
    let { eventId, email, userId, qrData } = req.body;

    // Nếu có qrData, parse để lấy eventId
    if (qrData && !eventId) {
      try {
        const parsedQR = JSON.parse(qrData);
        eventId = parsedQR.eventId;
        
        // Validate QR code format
        if (!parsedQR.eventId || !parsedQR.code) {
          return res.status(400).json({ 
            message: 'QR code không đúng định dạng' 
          });
        }
      } catch (parseError) {
        return res.status(400).json({ 
          message: 'QR code không hợp lệ hoặc không đúng định dạng' 
        });
      }
    }

    if (!eventId) {
      return res.status(400).json({ message: 'Thiếu thông tin sự kiện' });
    }

    // Kiểm tra sự kiện tồn tại
    const event = await prisma.event.findUnique({
      where: { id: parseInt(eventId) }
    });

    if (!event) {
      return res.status(404).json({ message: 'Không tìm thấy sự kiện' });
    }

    // Kiểm tra thời gian sự kiện
    const now = new Date();
    const eventStart = new Date(event.startTime);
    const eventEnd = new Date(event.endTime);

    if (now < eventStart) {
      return res.status(400).json({ 
        message: 'Sự kiện chưa bắt đầu. Không thể điểm danh lúc này.' 
      });
    }

    if (now > eventEnd) {
      return res.status(400).json({ 
        message: 'Sự kiện đã kết thúc. Không thể điểm danh nữa.' 
      });
    }

    // Kiểm tra trạng thái sự kiện
    if (event.status !== 'ongoing') {
      return res.status(400).json({ 
        message: 'Sự kiện không trong thời gian diễn ra. Không thể điểm danh.' 
      });
    }

    // Kiểm tra email đã tồn tại trong hệ thống chưa
    const member = await prisma.member.findFirst({
      where: {
        user: {
          email: email
        }
      },
      include: {
        user: true
      }
    });

    // Kiểm tra đã điểm danh chưa
    const existingAttendance = await prisma.attendance.findFirst({
      where: {
        eventId: parseInt(eventId),
        email: email
      }
    });

    if (existingAttendance) {
      return res.status(400).json({ message: 'Bạn đã điểm danh cho sự kiện này rồi' });
    }

    let attendanceData = {
      eventId: parseInt(eventId),
      email: email,
      userId: userId ? parseInt(userId) : null,
      memberId: member ? member.id : null
    };

    // Tạo bản ghi điểm danh
    const attendance = await prisma.attendance.create({
      data: attendanceData,
      include: {
        event: true,
        member: {
          include: {
            user: true
          }
        }
      }
    });

    // Tạo thông báo nếu là thành viên trong hệ thống
    if (member) {
      await prisma.notification.create({
        data: {
          title: `Điểm danh: ${event.title}`,
          content: `${member.user.name} đã điểm danh thành công cho sự kiện ${event.title}`,
          isPublic: true,
          createdBy: userId || 1
        }
      });
    }

    const responseMessage = member 
      ? 'Điểm danh thành công!' 
      : 'Điểm danh thành công! Email này chưa có trong hệ thống thành viên.';

    res.status(201).json({ 
      message: responseMessage, 
      attendance,
      isMember: !!member
    });

  } catch (err) {
    console.error('Lỗi điểm danh QR:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Lấy danh sách người tham dự theo sự kiện (cho trang quản lý)
export const getAttendanceListByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    
    const attendances = await prisma.attendance.findMany({
      where: { 
        eventId: parseInt(eventId) 
      },
      include: {
        member: {
          include: {
            user: {
              select: {
                name: true,
                email: true
              }
            }
          }
        },
        user: {
          select: {
            name: true,
            email: true
          }
        },
        event: {
          select: {
            title: true,
            startTime: true
          }
        }
      },
      orderBy: {
        time: 'desc'
      }
    });

    // Format dữ liệu trả về
    const formattedAttendances = attendances.map(attendance => ({
      id: attendance.id,
      email: attendance.email,
      time: attendance.time,
      event: attendance.event,
      member: attendance.member ? {
        id: attendance.member.id,
        name: attendance.member.user.name,
        phone: attendance.member.phone,
        faculty: attendance.member.faculty,
        class: attendance.member.class
      } : null,
      user: attendance.user ? {
        name: attendance.user.name
      } : null,
      isMember: !!attendance.member
    }));

    res.json({
      total: formattedAttendances.length,
      attendances: formattedAttendances
    });

  } catch (err) {
    console.error('Lỗi lấy danh sách điểm danh:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Thống kê cơ bản
export const getAttendanceStats = async (req, res) => {
  try {
    // Tổng số sự kiện trong tháng hiện tại
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const eventsThisMonth = await prisma.event.count({
      where: {
        createdAt: {
          gte: startOfMonth,
          lte: endOfMonth
        }
      }
    });

    // Tổng số lượt điểm danh trong tháng
    const attendancesThisMonth = await prisma.attendance.count({
      where: {
        time: {
          gte: startOfMonth,
          lte: endOfMonth
        }
      }
    });

    // Top 10 thành viên tham gia nhiều nhất
    const topMembers = await prisma.attendance.groupBy({
      by: ['memberId'],
      where: {
        memberId: {
          not: null
        }
      },
      _count: {
        id: true
      },
      orderBy: {
        _count: {
          id: 'desc'
        }
      },
      take: 10
    });

    // Lấy thông tin chi tiết của top members
    const topMembersDetails = await Promise.all(
      topMembers.map(async (member) => {
        const memberInfo = await prisma.member.findUnique({
          where: { id: member.memberId },
          include: {
            user: {
              select: {
                name: true,
                email: true
              }
            }
          }
        });
        
        return {
          member: memberInfo,
          attendanceCount: member._count.id
        };
      })
    );

    // Thống kê theo tuần (4 tuần gần nhất)
    const weeklyStats = [];
    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - (i * 7 + weekStart.getDay()));
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);

      const weeklyAttendances = await prisma.attendance.count({
        where: {
          time: {
            gte: weekStart,
            lte: weekEnd
          }
        }
      });

      weeklyStats.push({
        week: `Tuần ${4 - i}`,
        attendances: weeklyAttendances,
        startDate: weekStart,
        endDate: weekEnd
      });
    }

    res.json({
      monthlyStats: {
        eventsThisMonth,
        attendancesThisMonth,
        month: now.getMonth() + 1,
        year: now.getFullYear()
      },
      topMembers: topMembersDetails,
      weeklyStats
    });

  } catch (err) {
    console.error('Lỗi lấy thống kê:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Thống kê tần suất tham gia của một thành viên cụ thể
export const getMemberAttendanceFrequency = async (req, res) => {
  try {
    const { memberId } = req.params;

    // Thông tin thành viên
    const member = await prisma.member.findUnique({
      where: { id: parseInt(memberId) },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    if (!member) {
      return res.status(404).json({ message: 'Không tìm thấy thành viên' });
    }

    // Tổng số sự kiện mà thành viên đã tham gia
    const totalAttendances = await prisma.attendance.count({
      where: { memberId: parseInt(memberId) }
    });

    // Danh sách sự kiện đã tham gia
    const attendances = await prisma.attendance.findMany({
      where: { memberId: parseInt(memberId) },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            startTime: true,
            location: true
          }
        }
      },
      orderBy: {
        time: 'desc'
      }
    });

    // Thống kê theo tháng (6 tháng gần nhất)
    const monthlyFrequency = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);

      const monthlyAttendances = await prisma.attendance.count({
        where: {
          memberId: parseInt(memberId),
          time: {
            gte: startOfMonth,
            lte: endOfMonth
          }
        }
      });

      monthlyFrequency.push({
        month: date.getMonth() + 1,
        year: date.getFullYear(),
        attendances: monthlyAttendances
      });
    }

    res.json({
      member,
      totalAttendances,
      attendances,
      monthlyFrequency
    });

  } catch (err) {
    console.error('Lỗi lấy thống kê thành viên:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};
