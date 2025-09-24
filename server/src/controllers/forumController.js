import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Lấy tất cả bài viết đã được phê duyệt
export const getAllPosts = async (req, res) => {
  try {
    const posts = await prisma.forumPost.findMany({
      where: { status: 'approved' },
      include: {
        author: {
          include: {
            user: {
              select: {
                name: true,
                role: true
              }
            }
          }
        },
        comments: {
          include: {
            author: {
              include: {
                user: {
                  select: {
                    name: true,
                    role: true
                  }
                }
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Lấy bài viết theo ID
export const getPostById = async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    
    const post = await prisma.forumPost.findUnique({
      where: { id: postId },
      include: {
        author: {
          include: {
            user: {
              select: {
                name: true,
                role: true
              }
            }
          }
        },
        comments: {
          include: {
            author: {
              include: {
                user: {
                  select: {
                    name: true,
                    role: true
                  }
                }
              }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!post) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    }

    // Nếu người dùng đã đăng nhập, kiểm tra quyền xem bài viết chưa được phê duyệt
    if (req.user) {
      // Chỉ cho phép xem bài viết đã được phê duyệt, trừ admin và tác giả
      if (post.status !== 'approved' && 
          req.user.role !== 'Admin' && 
          post.authorId !== req.user.member?.id) {
        return res.status(403).json({ message: 'Bài viết chưa được phê duyệt' });
      }
    } else {
      // Nếu chưa đăng nhập, chỉ cho phép xem bài viết đã được phê duyệt
      if (post.status !== 'approved') {
        return res.status(403).json({ message: 'Bài viết chưa được phê duyệt' });
      }
    }

    // Tăng số lượt xem
    await prisma.forumPost.update({
      where: { id: postId },
      data: { views: { increment: 1 } }
    });

    res.json(post);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Tạo bài viết mới
export const createPost = async (req, res) => {
  try {
    const { title, content } = req.body;
    const authorId = req.user.member.id;
    const userRole = req.user.role;

    if (!title || !content) {
      return res.status(400).json({ message: 'Tiêu đề và nội dung là bắt buộc' });
    }

    // Admin và BCN tự động approved, các role khác pending
    const isAutoApproved = userRole === 'Admin' || userRole === 'BCN';
    const postStatus = isAutoApproved ? 'approved' : 'pending';

    const postData = {
      title,
      content,
      authorId,
      status: postStatus
    };

    // Nếu auto approved, thêm thông tin approve
    if (isAutoApproved) {
      postData.approvedBy = req.user.id;
      postData.approvedAt = new Date();
    }

    const post = await prisma.forumPost.create({
      data: postData,
      include: {
        author: {
          include: {
            user: {
              select: {
                name: true,
                role: true
              }
            }
          }
        }
      }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId: req.user.id,
        action: `Tạo bài viết diễn đàn: ${title}${isAutoApproved ? ' (auto-approved)' : ''}`
      }
    });

    const responseMessage = isAutoApproved 
      ? 'Tạo bài viết thành công và đã được phê duyệt tự động.'
      : 'Tạo bài viết thành công. Bài viết sẽ được hiển thị sau khi được phê duyệt.';

    res.status(201).json({
      message: responseMessage,
      post,
      autoApproved: isAutoApproved
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Cập nhật bài viết (chỉ tác giả)
export const updatePost = async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const { title, content } = req.body;
    const userId = req.user.id;
    const memberId = req.user.member.id;

    const post = await prisma.forumPost.findUnique({
      where: { id: postId },
      include: { author: true }
    });

    if (!post) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    }

    // Chỉ tác giả hoặc admin/BCN mới có thể sửa
    if (post.authorId !== memberId && req.user.role !== 'Admin' && req.user.role !== 'BCN') {
      return res.status(403).json({ message: 'Bạn không có quyền chỉnh sửa bài viết này' });
    }

    // Xác định xem có cần phê duyệt lại không
    const isAuthorEditing = post.authorId === memberId;
    const isAdminOrBCN = req.user.role === 'Admin' || req.user.role === 'BCN';
    
    let updateData = {
      title: title || post.title,
      content: content || post.content
    };

    if (isAuthorEditing) {
      // Tác giả sửa - giữ nguyên status
      updateData.status = post.status;
    } else if (isAdminOrBCN) {
      // Admin/BCN sửa - auto approve
      updateData.status = 'approved';
      updateData.approvedBy = userId;
      updateData.approvedAt = new Date();
    } else {
      // Người khác sửa - reset về pending (trường hợp này không nên xảy ra do check permission ở trên)
      updateData.status = 'pending';
      updateData.approvedBy = null;
      updateData.approvedAt = null;
    }
    
    const updatedPost = await prisma.forumPost.update({
      where: { id: postId },
      data: updateData,
      include: {
        author: {
          include: {
            user: {
              select: {
                name: true,
                role: true
              }
            }
          }
        }
      }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId,
        action: `Cập nhật bài viết diễn đàn: ${post.title}`
      }
    });

    res.json({
      message: 'Cập nhật bài viết thành công. Bài viết cần được phê duyệt lại.',
      post: updatedPost
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Xóa bài viết
export const deletePost = async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const userId = req.user.id;
    const memberId = req.user.member.id;

    const post = await prisma.forumPost.findUnique({
      where: { id: postId }
    });

    if (!post) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    }

    // Chỉ tác giả hoặc admin/BCN mới có thể xóa
    if (post.authorId !== memberId && req.user.role !== 'Admin' && req.user.role !== 'BCN') {
      return res.status(403).json({ message: 'Bạn không có quyền xóa bài viết này' });
    }

    await prisma.forumPost.delete({
      where: { id: postId }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId,
        action: `Xóa bài viết diễn đàn: ${post.title}`
      }
    });

    res.json({ message: 'Xóa bài viết thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Phê duyệt bài viết (chỉ admin)
export const approvePost = async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const adminId = req.user.id;

    const post = await prisma.forumPost.findUnique({
      where: { id: postId }
    });

    if (!post) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    }

    const updatedPost = await prisma.forumPost.update({
      where: { id: postId },
      data: {
        status: 'approved',
        approvedBy: adminId,
        approvedAt: new Date()
      },
      include: {
        author: {
          include: {
            user: {
              select: {
                name: true,
                role: true
              }
            }
          }
        }
      }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId: adminId,
        action: `Phê duyệt bài viết diễn đàn: ${post.title}`
      }
    });

    res.json({
      message: 'Phê duyệt bài viết thành công',
      post: updatedPost
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Từ chối bài viết (chỉ admin)
export const rejectPost = async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const adminId = req.user.id;

    const post = await prisma.forumPost.findUnique({
      where: { id: postId }
    });

    if (!post) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    }

    const updatedPost = await prisma.forumPost.update({
      where: { id: postId },
      data: {
        status: 'rejected'
      }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId: adminId,
        action: `Từ chối bài viết diễn đàn: ${post.title}`
      }
    });

    res.json({
      message: 'Từ chối bài viết thành công',
      post: updatedPost
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Lấy danh sách bài viết chờ phê duyệt (chỉ admin)
export const getPendingPosts = async (req, res) => {
  try {
    const posts = await prisma.forumPost.findMany({
      where: { status: 'pending' },
      include: {
        author: {
          include: {
            user: {
              select: {
                name: true,
                role: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Thêm comment vào bài viết
export const addComment = async (req, res) => {
  try {
    const postId = parseInt(req.params.postId);
    const { content } = req.body;
    const authorId = req.user.member.id;

    if (!content) {
      return res.status(400).json({ message: 'Nội dung bình luận là bắt buộc' });
    }

    // Kiểm tra bài viết có tồn tại và đã được phê duyệt
    const post = await prisma.forumPost.findUnique({
      where: { id: postId }
    });

    if (!post) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    }

    if (post.status !== 'approved') {
      return res.status(403).json({ message: 'Không thể bình luận trên bài viết chưa được phê duyệt' });
    }

    const comment = await prisma.forumComment.create({
      data: {
        content,
        postId,
        authorId
      },
      include: {
        author: {
          include: {
            user: {
              select: {
                name: true,
                role: true
              }
            }
          }
        }
      }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId: req.user.id,
        action: `Bình luận bài viết diễn đàn: ${post.title}`
      }
    });

    res.status(201).json({
      message: 'Thêm bình luận thành công',
      comment
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Xóa comment
export const deleteComment = async (req, res) => {
  try {
    const commentId = parseInt(req.params.commentId);
    const userId = req.user.id;
    const memberId = req.user.member.id;

    const comment = await prisma.forumComment.findUnique({
      where: { id: commentId },
      include: {
        post: true
      }
    });

    if (!comment) {
      return res.status(404).json({ message: 'Không tìm thấy bình luận' });
    }

    // Chỉ tác giả hoặc admin mới có thể xóa
    if (comment.authorId !== memberId && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Bạn không có quyền xóa bình luận này' });
    }

    await prisma.forumComment.delete({
      where: { id: commentId }
    });

    // Ghi log hoạt động
    await prisma.activityLog.create({
      data: {
        userId,
        action: `Xóa bình luận trong bài viết: ${comment.post.title}`
      }
    });

    res.json({ message: 'Xóa bình luận thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};
