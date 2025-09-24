import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Lấy tất cả giao dịch
export const getAllTransactions = async (req, res) => {
  try {
    const transactions = await prisma.fund.findMany({
      orderBy: { date: 'desc' }
    });
    
    res.json(transactions);
  } catch (err) {
    console.error('Error fetching transactions:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Tạo giao dịch mới
export const createTransaction = async (req, res) => {
  try {
    const { type, amount, description } = req.body;
    const userId = req.user?.id;

    // Validate input
    if (!type || !amount) {
      return res.status(400).json({ message: 'Type và amount là bắt buộc' });
    }

    if (!['in', 'out'].includes(type)) {
      return res.status(400).json({ message: 'Type phải là "in" hoặc "out"' });
    }

    if (amount <= 0) {
      return res.status(400).json({ message: 'Số tiền phải lớn hơn 0' });
    }

    const transaction = await prisma.fund.create({
      data: {
        type,
        amount: parseFloat(amount),
        description: description || '',
        createdBy: userId
      }
    });

    res.status(201).json({
      message: 'Tạo giao dịch thành công',
      transaction
    });
  } catch (err) {
    console.error('Error creating transaction:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Cập nhật giao dịch
export const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, amount, description } = req.body;

    // Validate input
    if (type && !['in', 'out'].includes(type)) {
      return res.status(400).json({ message: 'Type phải là "in" hoặc "out"' });
    }

    if (amount && amount <= 0) {
      return res.status(400).json({ message: 'Số tiền phải lớn hơn 0' });
    }

    const transaction = await prisma.fund.update({
      where: { id: parseInt(id) },
      data: {
        ...(type && { type }),
        ...(amount && { amount: parseFloat(amount) }),
        ...(description !== undefined && { description })
      }
    });

    res.json({
      message: 'Cập nhật giao dịch thành công',
      transaction
    });
  } catch (err) {
    console.error('Error updating transaction:', err);
    if (err.code === 'P2025') {
      return res.status(404).json({ message: 'Không tìm thấy giao dịch' });
    }
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Xóa giao dịch
export const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.fund.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Xóa giao dịch thành công' });
  } catch (err) {
    console.error('Error deleting transaction:', err);
    if (err.code === 'P2025') {
      return res.status(404).json({ message: 'Không tìm thấy giao dịch' });
    }
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Thống kê quỹ
export const getFundStatistics = async (req, res) => {
  try {
    // Tổng thu (in)
    const totalIncome = await prisma.fund.aggregate({
      where: { type: 'in' },
      _sum: { amount: true }
    });

    // Tổng chi (out)
    const totalExpense = await prisma.fund.aggregate({
      where: { type: 'out' },
      _sum: { amount: true }
    });

    // Số dư hiện tại
    const balance = (totalIncome._sum.amount || 0) - (totalExpense._sum.amount || 0);

    // Thống kê theo tháng hiện tại
    const currentMonth = new Date();
    const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0, 23, 59, 59);

    const monthlyIncome = await prisma.fund.aggregate({
      where: {
        type: 'in',
        date: {
          gte: startOfMonth,
          lte: endOfMonth
        }
      },
      _sum: { amount: true }
    });

    const monthlyExpense = await prisma.fund.aggregate({
      where: {
        type: 'out',
        date: {
          gte: startOfMonth,
          lte: endOfMonth
        }
      },
      _sum: { amount: true }
    });

    // Thống kê giao dịch gần đây
    const recentTransactions = await prisma.fund.findMany({
      take: 5,
      orderBy: { date: 'desc' }
    });

    // Số lượng giao dịch
    const transactionCount = await prisma.fund.count();

    res.json({
      totalIncome: totalIncome._sum.amount || 0,
      totalExpense: totalExpense._sum.amount || 0,
      balance,
      monthlyIncome: monthlyIncome._sum.amount || 0,
      monthlyExpense: monthlyExpense._sum.amount || 0,
      monthlyBalance: (monthlyIncome._sum.amount || 0) - (monthlyExpense._sum.amount || 0),
      transactionCount,
      recentTransactions
    });
  } catch (err) {
    console.error('Error fetching fund statistics:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Thống kê theo tháng cụ thể
export const getMonthlyStatistics = async (req, res) => {
  try {
    const { year, month } = req.query;
    
    let targetDate;
    if (year && month) {
      targetDate = new Date(parseInt(year), parseInt(month) - 1, 1);
    } else {
      targetDate = new Date();
    }
    
    const startOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
    const endOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0, 23, 59, 59);

    const monthlyTransactions = await prisma.fund.findMany({
      where: {
        date: {
          gte: startOfMonth,
          lte: endOfMonth
        }
      },
      orderBy: { date: 'desc' }
    });

    const monthlyIncome = monthlyTransactions
      .filter(t => t.type === 'in')
      .reduce((sum, t) => sum + t.amount, 0);

    const monthlyExpense = monthlyTransactions
      .filter(t => t.type === 'out')
      .reduce((sum, t) => sum + t.amount, 0);

    res.json({
      month: `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}`,
      income: monthlyIncome,
      expense: monthlyExpense,
      balance: monthlyIncome - monthlyExpense,
      transactions: monthlyTransactions
    });
  } catch (err) {
    console.error('Error fetching monthly statistics:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// Giữ lại tương thích với code cũ
export const getAllFunds = getAllTransactions;
export const createFund = createTransaction;
export const deleteFund = deleteTransaction;
export const getReport = getFundStatistics;
