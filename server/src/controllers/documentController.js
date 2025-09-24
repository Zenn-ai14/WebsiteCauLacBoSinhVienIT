import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// Lấy tất cả tài liệu
export const getAllDocuments = async (req, res) => {
  try {
    const documents = await prisma.document.findMany({
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        category: true,
        uploadedBy: {
          select: {
            user: {
              select: {
                name: true
              }
            }
          }
        }
      }
    });
    
    // Chuyển đổi dữ liệu trả về để dễ đọc hơn
    const formattedDocuments = documents.map(doc => ({
      ...doc,
      uploader: doc.uploadedBy?.user?.name || 'Unknown',
      uploadedBy: undefined // Loại bỏ thông tin chi tiết không cần thiết
    }));
    
    res.json(documents);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

//Đã di chuyển xuống dưới

// Cập nhật lượt xem tài liệu
export const updateDocumentViews = async (req, res) => {
  try {
    const documentId = Number(req.params.id);
    const document = await prisma.document.findUnique({
      where: { id: documentId }
    });

    if (!document) {
      return res.status(404).json({ message: 'Không tìm thấy tài liệu' });
    }

    await prisma.document.update({
      where: { id: documentId },
      data: { views: document.views + 1 }
    });
    
    res.json({ message: 'Cập nhật lượt xem thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Lấy danh sách tài liệu theo danh mục
export const getDocumentsByCategory = async (req, res) => {
  try {
    const categoryId = Number(req.params.categoryId);
    const documents = await prisma.document.findMany({
      where: {
        categoryId: categoryId
      },
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        category: true,
        uploadedBy: {
          select: {
            user: {
              select: {
                name: true
              }
            }
          }
        }
      }
    });
    
    // Định dạng lại dữ liệu trước khi trả về
    const formattedDocuments = documents.map(doc => ({
      ...doc,
      uploader: doc.uploadedBy?.user?.name || 'Unknown',
      uploadedBy: undefined
    }));
    
    res.json(formattedDocuments);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Lấy chi tiết một tài liệu
export const getDocumentById = async (req, res) => {
  try {
    const documentId = Number(req.params.id);
    const document = await prisma.document.findUnique({
      where: {
        id: documentId
      },
      include: {
        category: true,
        uploadedBy: {
          include: {
            user: true
          }
        }
      }
    });

    if (!document) {
      return res.status(404).json({ message: 'Không tìm thấy tài liệu' });
    }

    // Cập nhật số lượt xem
    await prisma.document.update({
      where: { id: documentId },
      data: { views: document.views + 1 }
    });
    
    res.json(document);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Tạo tài liệu mới
export const createDocument = async (req, res) => {
  try {
    const { title, description, fileUrl, categoryId, tags } = req.body;
    
    console.log('User info:', req.user);
    console.log('Request body:', req.body);
    
    // Kiểm tra dữ liệu đầu vào
    if (!title || !fileUrl || !categoryId) {
      console.log('Missing required fields:', { title: !!title, fileUrl: !!fileUrl, categoryId: !!categoryId });
      return res.status(400).json({
        message: 'Vui lòng điền đầy đủ thông tin bắt buộc'
      });
    }

    // Kiểm tra categoryId có hợp lệ không
    const categoryExists = await prisma.documentCategory.findUnique({
      where: { id: Number(categoryId) }
    });
    
    if (!categoryExists) {
      console.log('Category not found:', categoryId);
      return res.status(400).json({
        message: 'Danh mục không tồn tại'
      });
    }

    // Đảm bảo user có member record
    let memberId = req.user.member?.id;
    if (!memberId) {
      console.log('Creating member for user:', req.user.id);
      // Tạo member nếu chưa có
      const newMember = await prisma.member.create({
        data: {
          userId: req.user.id
        }
      });
      memberId = newMember.id;
    }

    console.log('Creating document with data:', {
      title,
      description: description || '',
      fileUrl,
      categoryId: Number(categoryId),
      tags: Array.isArray(tags) ? tags.join(', ') : (tags || ''),
      uploadedById: memberId,
      views: 0
    });

    const document = await prisma.document.create({
      data: {
        title,
        description: description || '',
        fileUrl,
        categoryId: Number(categoryId),
        tags: Array.isArray(tags) ? tags.join(', ') : (tags || ''),
        uploadedById: memberId,
        views: 0
      }
    });

    console.log('Document created successfully:', document.id);

    // Lấy thông tin người tạo
    const creator = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { name: true }
    });

    // Tạo thông báo về tài liệu mới
    await prisma.notification.create({
      data: {
        title: "Tài liệu mới: " + title,
        content: `Tài liệu "${title}" đã được thêm vào thư viện bởi ${creator.name}.\n${description || ""}`,
        isPublic: true,
        createdBy: req.user.id
      }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId: req.user.id,
        action: `Thêm tài liệu mới: ${title}`
      }
    });
    
    res.status(201).json({ message: 'Tạo tài liệu thành công', document });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Cập nhật tài liệu
export const updateDocument = async (req, res) => {
  try {
    const documentId = Number(req.params.id);
    const { title, description, fileUrl, categoryId, tags } = req.body;
    const memberId = req.user.member.id;
    
    // Kiểm tra quyền cập nhật (người tạo hoặc admin)
    const document = await prisma.document.findUnique({
      where: { id: documentId },
      include: { uploadedBy: true }
    });

    if (!document) {
      return res.status(404).json({ message: 'Không tìm thấy tài liệu' });
    }

    if (document.uploadedById !== memberId && req.user.role !== 'Admin' && req.user.role !== 'BCN') {
      return res.status(403).json({ message: 'Bạn không có quyền cập nhật tài liệu này' });
    }

    const updatedDocument = await prisma.document.update({
      where: { id: documentId },
      data: {
        title,
        description,
        fileUrl: fileUrl || document.fileUrl,
        categoryId: Number(categoryId),
        tags
      }
    });
    
    res.json({ message: 'Cập nhật tài liệu thành công', document: updatedDocument });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Xóa tài liệu
export const deleteDocument = async (req, res) => {
  try {
    const documentId = Number(req.params.id);
    const memberId = req.user.member.id;
    
    // Kiểm tra quyền xóa (người tạo hoặc admin)
    const document = await prisma.document.findUnique({
      where: { id: documentId },
      include: { uploadedBy: true }
    });

    if (!document) {
      return res.status(404).json({ message: 'Không tìm thấy tài liệu' });
    }

    if (document.uploadedById !== memberId && req.user.role !== 'Admin' && req.user.role !== 'BCN') {
      return res.status(403).json({ message: 'Bạn không có quyền xóa tài liệu này' });
    }

    await prisma.document.delete({
      where: { id: documentId }
    });
    
    res.json({ message: 'Xóa tài liệu thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Lấy danh mục tài liệu
export const getAllCategories = async (req, res) => {
  try {
    const categories = await prisma.documentCategory.findMany({
      orderBy: {
        name: 'asc'
      }
    });
    
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Tạo danh mục mới
export const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    const category = await prisma.documentCategory.create({
      data: {
        name,
        description
      }
    });
    
    res.status(201).json({ message: 'Tạo danh mục thành công', category });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Cập nhật danh mục
export const updateCategory = async (req, res) => {
  try {
    const categoryId = Number(req.params.id);
    const { name, description } = req.body;

    const category = await prisma.documentCategory.update({
      where: { id: categoryId },
      data: {
        name,
        description
      }
    });
    
    res.json({ message: 'Cập nhật danh mục thành công', category });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Xóa danh mục
export const deleteCategory = async (req, res) => {
  try {
    const categoryId = Number(req.params.id);

    // Kiểm tra xem danh mục có tài liệu không
    const documentsCount = await prisma.document.count({
      where: {
        categoryId
      }
    });

    if (documentsCount > 0) {
      return res.status(400).json({ 
        message: 'Không thể xóa danh mục này vì đang có tài liệu sử dụng' 
      });
    }

    await prisma.documentCategory.delete({
      where: { id: categoryId }
    });
    
    res.json({ message: 'Xóa danh mục thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};
