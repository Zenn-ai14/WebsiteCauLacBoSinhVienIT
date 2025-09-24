
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import authRouter from './routes/authRoutes.js';
import userRouter from './routes/userRoutes.js';
import memberRouter from './routes/memberRoutes.js';
import eventRouter from './routes/eventRoutes.js';
import registrationRouter from './routes/registrationRoutes.js';
import attendanceRouter from './routes/attendanceRoutes.js';
import fundRouter from './routes/fundRoutes.js';
import notificationRouter from './routes/notificationRoutes.js';
import reportRouter from './routes/reportRoutes.js';
import qrRouter from './routes/qrRoutes.js';
import backupRouter from './routes/backupRoutes.js';
import activityLogRouter from './routes/activityLogRoutes.js';
import documentRouter from './routes/documentRoutes.js';
import forumRouter from './routes/forumRoutes.js';
import postRouter from './routes/postRoutes.js';
import startEventStatusScheduler from './utils/eventScheduler.js';

dotenv.config();
const app = express();
const prisma = new PrismaClient();


app.use(express.json());
app.use(cors());
app.use(helmet());

// API routes
app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/members', memberRouter);
app.use('/api/events', eventRouter);
app.use('/api/registrations', registrationRouter);
app.use('/api/attendances', attendanceRouter);
app.use('/api/funds', fundRouter);
app.use('/api/notifications', notificationRouter);
app.use('/api/reports', reportRouter);
app.use('/api/qr', qrRouter);
app.use('/api/backup', backupRouter);
app.use('/api/activity-logs', activityLogRouter);
app.use('/api/documents', documentRouter);
app.use('/api/forum', forumRouter);
app.use('/api', postRouter);
// ...other routes

app.get('/', (req, res) => {
  res.json({ message: 'CLB IT Management API is running!' });
});

const PORT = process.env.PORT || 5000;

// Start the event status scheduler
startEventStatusScheduler();
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
