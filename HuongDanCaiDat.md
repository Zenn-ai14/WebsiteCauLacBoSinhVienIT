# CLB IT Management Website

## Mục đích
Hệ thống quản lý toàn diện Câu lạc bộ Sinh viên IT - Trường Đại học Đà Lạt. Cung cấp nền tảng số hóa hoàn chỉnh để quản lý thành viên, sự kiện, tài liệu, diễn đàn thảo luận, điểm danh QR, quỹ CLB, thông báo, báo cáo chi tiết và hệ thống phân quyền linh hoạt.

## Công nghệ sử dụng
### Backend
- **Runtime:** Node.js 18+, Express.js
- **Database:** PostgreSQL với Prisma ORM
- **Authentication:** JWT tokens, bcrypt password hashing
- **Security:** Helmet, CORS, input validation
- **File Handling:** Multer for uploads
- **API:** RESTful APIs với error handling

### Frontend  
- **Framework:** React 18 với Vite
- **Styling:** Tailwind CSS với gradient designs
- **Routing:** React Router v6
- **HTTP Client:** Axios với interceptors
- **UI/UX:** Glass-morphism, backdrop blur effects
- **Responsive:** Mobile-first design

### DevOps & Tools
- **Containerization:** Docker & Docker Compose
- **Database Management:** Prisma Studio
- **Development:** Hot reload, source maps
- **Deployment:** Production builds with optimization

## Tính năng chính

### 🔐 Xác thực & Phân quyền
- Đăng ký/Đăng nhập với JWT authentication
- Phân quyền đa cấp: Admin, BCN (Ban Chấp Nhành), TruongBan, Member
- Middleware bảo mật với role-based access control
- Auto-refresh tokens và session management

### 👥 Quản lý Thành viên
- CRUD operations cho thành viên
- Hệ thống phân quyền linh hoạt
- Theo dõi hoạt động và lịch sử tham gia
- Import/Export danh sách thành viên (Excel)
- Profile management với avatar upload

### 📅 Quản lý Sự kiện
- Tạo và quản lý sự kiện CLB
- Hệ thống phê duyệt sự kiện
- Theo dõi lượt tham gia và feedback
- Tích hợp điểm danh QR code
- Thông báo tự động khi có sự kiện mới

### 📱 Điểm danh QR Code
- Tạo mã QR động cho từng sự kiện
- Quét mã QR để điểm danh nhanh chóng
- Theo dõi thời gian checkin/checkout
- Báo cáo điểm danh chi tiết
- Phát hiện duplicate checkin

### 💰 Quản lý Quỹ CLB
- Theo dõi thu chi tài chính
- Phân loại các khoản thu/chi
- Báo cáo tài chính định kỳ
- Minh bạch hóa việc sử dụng quỹ
- Export báo cáo tài chính PDF

### 💬 Diễn đàn Thảo luận
- Tạo và quản lý bài viết
- Hệ thống comment và tương tác
- Phê duyệt bài viết trước khi xuất bản
- Tìm kiếm và lọc nội dung
- Role-based content management

### 📚 Thư viện Tài liệu
- Upload và chia sẻ tài liệu học tập
- Phân loại theo danh mục
- Hệ thống tìm kiếm và filter
- Download tracking và analytics
- Hỗ trợ multiple file formats

### 📢 Hệ thống Thông báo
- Thông báo real-time
- Push notifications
- Email notifications (tương lai)
- Phân loại thông báo theo độ ưu tiên
- Lịch sử thông báo đã đọc/chưa đọc

### 📊 Dashboard & Báo cáo
- Dashboard tổng quan cho Admin
- Thống kê realtime về hoạt động CLB
- Báo cáo chi tiết theo thời gian
- Data visualization với charts
- Export reports (PDF, Excel)

### 🎨 Giao diện Hiện đại
- Modern UI/UX với gradient design system
- Glass-morphism và backdrop blur effects
- Responsive design cho mọi thiết bị
- Dark/Light theme support (tương lai)
- Accessibility compliance

## Cấu trúc dự án
```
📁 CLB-IT-Management/
├── 📁 server/                 # Backend API
│   ├── 📁 src/
│   │   ├── 📁 controllers/    # Business logic
│   │   ├── 📁 middlewares/    # Auth, validation, error handling
│   │   ├── 📁 routes/         # API endpoints
│   │   ├── 📁 services/       # External services
│   │   └── 📁 utils/          # Helper functions
│   ├── 📁 prisma/             # Database schema & migrations
│   └── 📁 uploads/            # File storage
├── 📁 client/                 # Frontend React App
│   ├── 📁 src/
│   │   ├── 📁 components/     # Reusable UI components
│   │   ├── 📁 pages/          # Route components
│   │   ├── 📁 services/       # API calls
│   │   └── 📁 utils/          # Frontend utilities
│   └── 📁 public/             # Static assets
└── 📁 docs/                   # Documentation
```

## Hướng dẫn cài đặt & triển khai

### 📋 Yêu cầu hệ thống
- **Node.js:** v18+ (LTS recommended)
- **npm:** v8+ hoặc yarn v1.22+
- **PostgreSQL:** v13+ hoặc Docker
- **Git:** Latest version
- **Memory:** Minimum 4GB RAM
- **Storage:** 2GB available space

### 🚀 Cài đặt nhanh

#### 1. Clone repository
```bash
git clone https://github.com/your-repo/clb-it-management.git
cd clb-it-management
```

#### 2. Thiết lập Database
**Option A: Sử dụng Docker (Recommended)**
```bash
# Khởi động PostgreSQL với Docker Compose
docker-compose up -d

# Database sẽ chạy tại localhost:5432
# Username: postgres, Password: password, Database: clb_it_db
```

**Option B: PostgreSQL thủ công**
```bash
# Tạo database mới
createdb clb_it_db

# Cập nhật connection string trong server/.env
DATABASE_URL="postgresql://username:password@localhost:5432/clb_it_db"
```

#### 3. Cấu hình Backend
```bash
cd server

# Cài đặt dependencies
npm install

# Tạo file environment variables
cp .env.example .env

# Cập nhật các biến environment cần thiết:
# DATABASE_URL, JWT_SECRET, PORT, CORS_ORIGIN

# Chạy database migrations
npx prisma migrate deploy

# Tạo Prisma client
npx prisma generate

# Khởi động development server
npm run dev
```

#### 4. Cấu hình Frontend
```bash
cd ../client

# Cài đặt dependencies
npm install

# Tạo file environment variables
cp .env.example .env

# Cập nhật VITE_API_URL nếu cần (mặc định: http://localhost:5001)

# Khởi động development server
npm run dev
```

### 🔧 Cấu hình Environment Variables

#### Server (.env)
```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/clb_it_db"

# JWT
JWT_SECRET="your-super-secret-jwt-key-min-32-characters"
JWT_EXPIRES_IN="7d"

# Server
PORT=5001
NODE_ENV="development"

# CORS
CORS_ORIGIN="http://localhost:5173"

# File Upload
MAX_FILE_SIZE="10485760" # 10MB in bytes
UPLOAD_DIR="./uploads"
```

#### Client (.env)
```env
# API Configuration
VITE_API_URL="http://localhost:5001/api"
VITE_APP_NAME="CLB Sinh viên IT"
VITE_APP_VERSION="2.0.0"
```

### 👤 Tạo tài khoản Admin đầu tiên

#### Option 1: Sử dụng Prisma Studio (Recommended)
```bash
cd server
npx prisma studio

# Truy cập http://localhost:5555
# 1. Vào bảng "User" → Add record
# 2. Điền thông tin admin
# 3. Sử dụng mật khẩu đã hash (xem Option 2)
# 4. Set role = "Admin"
```

#### Option 2: Hash mật khẩu trước khi nhập
```bash
# Tạo hash cho mật khẩu
node -e "
const bcrypt = require('bcrypt');
bcrypt.hash('admin123', 10).then(hash => {
  console.log('Hashed password:', hash);
});
"
```

#### Option 3: Sử dụng seed script
```bash
cd server
npm run seed

# Script sẽ tạo admin user với:
# Email: admin@clb-it.edu.vn
# Password: admin123
# Role: Admin
```

### 🌐 Truy cập ứng dụng
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5001
- **Prisma Studio:** http://localhost:5555
- **API Documentation:** http://localhost:5001/api-docs (Swagger)

### 🏗️ Build cho Production

#### Backend
```bash
cd server
npm run build
npm start
```

#### Frontend  
```bash
cd client
npm run build

# Files sẽ được build tại ./dist/
# Deploy dist/ folder lên web server
```

### 🐳 Triển khai với Docker

#### Development
```bash
# Chạy toàn bộ stack
docker-compose -f docker-compose.dev.yml up -d

# Chỉ chạy database
docker-compose up -d postgres
```

#### Production
```bash
# Build và chạy production containers
docker-compose -f docker-compose.prod.yml up -d

# Scale services nếu cần
docker-compose -f docker-compose.prod.yml up -d --scale api=3
```

## 🛠️ Lệnh hữu ích

### Database Management
```bash
# Mở Prisma Studio để quản lý dữ liệu trực quan
npx prisma studio

# Reset database (⚠️ Xóa toàn bộ dữ liệu)
npx prisma migrate reset

# Áp dụng migration mới
npx prisma migrate deploy

# Tạo migration từ schema changes
npx prisma migrate dev --name migration_name

# Generate Prisma client sau khi thay đổi schema
npx prisma generate

# Xem database schema hiện tại
npx prisma db pull
```

### Development
```bash
# Backend development với hot reload
cd server && npm run dev

# Frontend development
cd client && npm run dev

# Chạy cả frontend và backend cùng lúc (từ root)
npm run dev

# Lint code
npm run lint

# Format code với Prettier
npm run format

# Run tests
npm run test
```

### Production
```bash
# Build production
npm run build

# Start production server
npm start

# Check application health
curl http://localhost:5001/health
```

### Docker Commands
```bash
# Khởi động toàn bộ stack
docker-compose up -d

# Chỉ khởi động database
docker-compose up -d postgres

# Xem logs
docker-compose logs -f

# Restart services
docker-compose restart

# Dọn dẹp containers và volumes
docker-compose down -v
```

## 🔍 API Endpoints

### Authentication
- `POST /api/auth/register` - Đăng ký tài khoản
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/logout` - Đăng xuất
- `POST /api/auth/refresh` - Refresh token

### Members Management
- `GET /api/members` - Danh sách thành viên
- `POST /api/members` - Tạo thành viên mới
- `PUT /api/members/:id` - Cập nhật thành viên
- `DELETE /api/members/:id` - Xóa thành viên

### Events Management
- `GET /api/events` - Danh sách sự kiện
- `POST /api/events` - Tạo sự kiện mới
- `PUT /api/events/:id` - Cập nhật sự kiện
- `DELETE /api/events/:id` - Xóa sự kiện

### Forum Management
- `GET /api/forum` - Danh sách bài viết
- `POST /api/forum` - Tạo bài viết mới
- `PUT /api/forum/:id` - Cập nhật bài viết
- `DELETE /api/forum/:id` - Xóa bài viết

### Documents Management
- `GET /api/documents` - Danh sách tài liệu
- `POST /api/documents` - Upload tài liệu mới
- `PUT /api/documents/:id` - Cập nhật tài liệu
- `DELETE /api/documents/:id` - Xóa tài liệu

## 🔧 Troubleshooting

### Lỗi thường gặp

#### 1. Database Connection Error
```
Error: P1001: Can't reach database server
```
**Giải pháp:**
- Kiểm tra PostgreSQL đang chạy: `pg_isready -h localhost -p 5432`
- Kiểm tra DATABASE_URL trong .env
- Restart database: `docker-compose restart postgres`

#### 2. JWT Secret Error
```
Error: JWT_SECRET is required
```
**Giải pháp:**
- Đảm bảo JWT_SECRET có ít nhất 32 ký tự trong server/.env
- Restart server sau khi cập nhật

#### 3. Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5001
```
**Giải pháp:**
```bash
# Tìm và kill process đang dùng port
npx kill-port 5001

# Hoặc thay đổi PORT trong .env
```

#### 4. Prisma Client Error
```
Error: Prisma Client is not generated
```
**Giải pháp:**
```bash
cd server
npx prisma generate
```

#### 5. CORS Error
```
Access to fetch blocked by CORS policy
```
**Giải pháp:**
- Kiểm tra CORS_ORIGIN trong server/.env
- Đảm bảo URL frontend đúng (mặc định: http://localhost:5173)

## 📖 Documentation & Resources

### Architecture Documentation
- [Kiến trúc hệ thống](./docs/ARCHITECTURE.md)
- [Database Schema](./docs/DATABASE.md) 
- [API Reference](./docs/API.md)
- [Frontend Components](./docs/COMPONENTS.md)

### Development Guidelines
- [Coding Standards](./docs/CODING_STANDARDS.md)
- [Git Workflow](./docs/GIT_WORKFLOW.md)
- [Testing Guide](./docs/TESTING.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

### External Resources
- [Prisma Documentation](https://www.prisma.io/docs)
- [React Documentation](https://reactjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)

## 👨‍💻 Đóng góp & Phát triển

### Quy trình đóng góp
1. Fork repository
2. Tạo feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

### Code Style
- **Backend:** ESLint + Prettier với Airbnb config
- **Frontend:** ESLint + Prettier với React config
- **Database:** Prisma schema formatting
- **Commits:** Conventional Commits format

### Testing
```bash
# Backend tests
cd server && npm test

# Frontend tests  
cd client && npm test

# E2E tests
npm run test:e2e
```

## 📞 Liên hệ & Hỗ trợ

### Thông tin dự án
- **Tác giả:** Mai Xuân Trường
- **Tổ chức:** CLB Sinh viên IT - Trường Đại học Đà Lạt
- **Email:** clb.svit@dlu.edu.vn
- **Website:** https://clb-it.dlu.edu.vn

### Báo lỗi & Yêu cầu tính năng
- **GitHub Issues:** [Tạo issue mới](https://github.com/your-repo/issues/new)
- **Email:** support@clb-it.dlu.edu.vn
- **Discord:** CLB IT DLU Community

### Changelog
- **v2.0.0** (2025-09-01): Major UI/UX overhaul, forum system, document management
- **v1.5.0** (2025-08-15): QR attendance system, financial management
- **v1.0.0** (2025-07-01): Initial release with basic member and event management

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

---

**🚀 Happy Coding! Chúc bạn phát triển thành công với hệ thống quản lý CLB IT!**
