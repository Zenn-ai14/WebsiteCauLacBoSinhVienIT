# Tài liệu phân tích và thiết kế hệ thống - Website Quản lý CLB IT

## PHẦN I: PHÂN TÍCH NGHIỆP VỤ VÀ YÊU CẦU

### 1. PHÂN TÍCH NGHIỆP VỤ (Business Analysis)

#### 1.1. Bối cảnh nghiệp vụ
**Câu lạc bộ IT** là một tổ chức sinh viên cần quản lý hiệu quả các hoạt động và thành viên. Trước đây, việc quản lý được thực hiện thủ công qua Excel, giấy tờ, dẫn đến nhiều bất cập:

- **Khó khăn trong theo dõi**: Danh sách thành viên không đồng bộ
- **Điểm danh thủ công**: Mất thời gian, dễ sai sót  
- **Quản lý sự kiện phức tạp**: Đăng ký, duyệt, thống kê thủ công
- **Thiếu minh bạch**: Thông tin không được chia sẻ kịp thời
- **Báo cáo khó khăn**: Tốn nhiều thời gian tổng hợp dữ liệu
- **Giao tiếp không hiệu quả**: Thiếu diễn đàn trao đổi tương tác
- **Quản lý tài liệu phân tán**: Tài liệu không được tập trung hóa

#### 1.2. Mục tiêu nghiệp vụ
1. **Số hóa quy trình quản lý**: Chuyển từ thủ công sang tự động
2. **Tăng hiệu quả điểm danh**: Sử dụng công nghệ QR Code
3. **Minh bạch hoạt động**: Thông tin accessible cho mọi thành viên
4. **Quản lý phân quyền**: Đảm bảo bảo mật theo cấp độ
5. **Tự động hóa báo cáo**: Thống kê real-time
6. **Tạo diễn đàn tương tác**: Nơi thành viên chia sẻ và thảo luận
7. **Quản lý tài liệu tập trung**: Lưu trữ và chia sẻ tài liệu hiệu quả
8. **Hệ thống thông báo thông minh**: Cập nhật tin tức tự động

#### 1.3. Stakeholders (Các bên liên quan)
- **Admin**: Quản trị viên hệ thống, toàn quyền
- **BCN (Ban Chấp Nhành)**: Lãnh đạo CLB, quản lý chiến lược
- **Trưởng Ban**: Quản lý các hoạt động được phân công
- **Thành Viên**: Tham gia hoạt động, cập nhật thông tin cá nhân
- **Khách (Guest)**: Xem thông tin công khai

#### 1.4. Quy trình nghiệp vụ chính

##### **Quy trình Quản lý Thành Viên:**
```mermaid
flowchart TD
    A[Sinh viên đăng ký] --> B{Kiểm tra thông tin}
    B -->|Hợp lệ| C[Tạo tài khoản]
    B -->|Không hợp lệ| D[Từ chối đăng ký]
    C --> E[Gửi email xác nhận]
    E --> F[Kích hoạt tài khoản]
    F --> G[Cập nhật thông tin cá nhân]
    G --> H[Tham gia hoạt động CLB]
```

##### **Quy trình Quản lý Sự kiện:**
```mermaid
flowchart TD
    A[Tạo sự kiện] --> B[Thiết lập thông tin]
    B --> C[Tạo QR Code tự động]
    C --> D[Phát hành sự kiện]
    D --> E[Thành viên đăng ký]
    E --> F{Cần duyệt?}
    F -->|Có| G[BCN/Admin duyệt]
    F -->|Không| H[Tự động approve]
    G --> I{Kết quả duyệt}
    I -->|Approve| J[Thông báo được duyệt]
    I -->|Reject| K[Thông báo từ chối]
    H --> J
    J --> L[Sự kiện diễn ra]
    L --> M[Điểm danh QR/Manual]
    M --> N[Tạo báo cáo thống kê]
```

##### **Quy trình Quản lý Diễn đàn:**
```mermaid
flowchart TD
    A[Thành viên tạo bài viết] --> B[Bài viết ở trạng thái pending]
    B --> C[Admin/BCN xem xét]
    C --> D{Phê duyệt?}
    D -->|Có| E[Bài viết được công khai]
    D -->|Không| F[Bài viết bị từ chối]
    E --> G[Thành viên có thể bình luận]
    G --> H[Tác giả có thể sửa/xóa]
    H --> I{Ai sửa?}
    I -->|Tác giả| J[Không cần duyệt lại]
    I -->|Admin/BCN| K[Cần duyệt lại]
```

### 2. USE CASE DIAGRAM VÀ ĐẶCIFICATION

#### 2.1. Use Case Diagram tổng quan
```mermaid
graph TB
    subgraph "HỆ THỐNG QUẢN LÝ CLB IT"
        UC1[Đăng nhập/Đăng ký]
        UC2[Quản lý Profile]
        UC3[Xem danh sách sự kiện]
        UC4[Đăng ký sự kiện]
        UC5[Điểm danh QR Code]
        UC6[Tạo sự kiện]
        UC7[Quản lý thành viên]
        UC8[Duyệt đăng ký]
        UC9[Xem thống kê]
        UC10[Quản lý quỹ]
        UC11[Gửi thông báo]
        UC12[Xem báo cáo]
        UC13[Export dữ liệu]
        UC14[Quản lý tài liệu]
        UC15[Tạo bài viết diễn đàn]
        UC16[Duyệt bài viết]
        UC17[Bình luận bài viết]
        UC18[Quản lý danh mục tài liệu]
    end
    
    Guest[Khách]
    Member[Thành viên]
    Leader[Trưởng ban]
    BCN[Ban chấp hành]
    Admin[Quản trị viên]
    
    Guest --> UC1
    Guest --> UC3
    
    Member --> UC1
    Member --> UC2
    Member --> UC3
    Member --> UC4
    Member --> UC5
    Member --> UC15
    Member --> UC17
    
    Leader --> UC6
    Leader --> UC8
    Leader --> UC9
    
    BCN --> UC6
    BCN --> UC7
    BCN --> UC8
    BCN --> UC9
    BCN --> UC10
    BCN --> UC11
    BCN --> UC12
    BCN --> UC13
    BCN --> UC16
    BCN --> UC18
    
    Admin --> UC7
    Admin --> UC10
    Admin --> UC11
    Admin --> UC12
    Admin --> UC13
    Admin --> UC14
    Admin --> UC16
    Admin --> UC18
```

#### 2.2. Chi tiết Use Cases quan trọng

##### **UC5: Điểm danh QR Code**
**Tác nhân chính**: Thành viên
**Mục tiêu**: Điểm danh tham gia sự kiện bằng QR Code
**Tiền điều kiện**: 
- Thành viên đã đăng nhập
- Đã đăng ký và được duyệt tham gia sự kiện
- Sự kiện đang diễn ra

**Luồng chính**:
1. Thành viên mở camera điện thoại
2. Quét QR Code được hiển thị tại sự kiện
3. Hệ thống xác thực QR Code
4. Hệ thống kiểm tra thời gian sự kiện
5. Hệ thống kiểm tra tư cách tham gia
6. Hệ thống ghi nhận điểm danh
7. Hiển thị thông báo thành công

**Luồng thay thế**:
- 3a. QR Code không hợp lệ: Hiển thị lỗi
- 4a. Ngoài thời gian sự kiện: Từ chối điểm danh
- 5a. Chưa đăng ký sự kiện: Yêu cầu đăng ký
- 6a. Đã điểm danh trước đó: Thông báo đã điểm danh

##### **UC6: Tạo sự kiện**
**Tác nhân chính**: BCN, Trưởng ban
**Mục tiêu**: Tạo sự kiện mới cho CLB
**Tiền điều kiện**: Có quyền tạo sự kiện

**Luồng chính**:
1. Nhập thông tin sự kiện (tên, mô tả, thời gian, địa điểm, quota)
2. Chọn loại sự kiện và mức độ ưu tiên
3. Thiết lập quyền truy cập (public/private)
4. Hệ thống tạo QR Code tự động
5. Lưu sự kiện vào database
6. Gửi thông báo đến thành viên
7. Hiển thị thông báo tạo thành công

##### **UC15: Tạo bài viết diễn đàn**
**Tác nhân chính**: Thành viên, BCN, Admin
**Mục tiêu**: Tạo bài viết mới trên diễn đàn CLB
**Tiền điều kiện**: Đã đăng nhập

**Luồng chính**:
1. Thành viên nhập tiêu đề và nội dung bài viết
2. Hệ thống lưu bài viết với trạng thái "pending"
3. Gửi thông báo cho Admin/BCN về bài viết mới
4. Admin/BCN xem xét và phê duyệt
5. Bài viết được hiển thị công khai

**Luồng thay thế**:
- 4a. Bài viết bị từ chối: Thông báo lý do cho tác giả
- 4b. Bài viết cần chỉnh sửa: Yêu cầu tác giả sửa

##### **UC16: Duyệt bài viết diễn đàn**
**Tác nhân chính**: Admin, BCN
**Mục tiêu**: Kiểm duyệt và phê duyệt bài viết
**Tiền điều kiện**: Có quyền quản lý diễn đàn

**Luồng chính**:
1. Xem danh sách bài viết chờ duyệt
2. Đọc nội dung bài viết
3. Đánh giá tính phù hợp
4. Phê duyệt hoặc từ chối
5. Gửi thông báo kết quả cho tác giả

##### **UC17: Sửa/Xóa bài viết với logic phân quyền**
**Tác nhân chính**: Tác giả, Admin, BCN
**Mục tiêu**: Chỉnh sửa hoặc xóa bài viết với quyền phù hợp
**Tiền điều kiện**: Đã đăng nhập, có quyền chỉnh sửa

**Luồng chính**:
1. Kiểm tra quyền chỉnh sửa
2. Nếu là tác giả: Sửa trực tiếp, không cần duyệt lại
3. Nếu là Admin/BCN sửa bài khác: Cần duyệt lại
4. Cập nhật bài viết và ghi log hoạt động

##### **UC18: Quản lý tài liệu và danh mục**
**Tác nhân chính**: Admin, BCN
**Mục tiêu**: Quản lý tài liệu và phân loại danh mục
**Tiền điều kiện**: Có quyền quản lý tài liệu

**Luồng chính**:
1. Tạo/sửa/xóa danh mục tài liệu
2. Upload tài liệu vào danh mục
3. Quản lý quyền truy cập tài liệu
4. Theo dõi lượt xem và tải về

### 3. ERD (ENTITY RELATIONSHIP DIAGRAM) - Cập nhật 2025

#### 3.1. ERD Chi tiết với tất cả chức năng đã implement

```mermaid
erDiagram
    USER {
        int id PK
        string email UK "Email đăng nhập"
        string password "Mật khẩu hash bcrypt"
        string name "Họ tên người dùng"
        string role "Admin/BCN/TruongBan/ThanhVien"
        datetime createdAt
        datetime updatedAt
    }
    
    MEMBER {
        int id PK
        int userId FK "1-1 với User"
        string phone "Số điện thoại"
        string faculty "Khoa/Ngành"
        string class "Lớp học"
        datetime joinDate "Ngày gia nhập CLB"
        datetime createdAt
        datetime updatedAt
    }
    
    EVENT {
        int id PK
        string title "Tên sự kiện"
        text description "Mô tả chi tiết"
        datetime startTime "Thời gian bắt đầu"
        datetime endTime "Thời gian kết thúc"
        string location "Địa điểm tổ chức"
        int quota "Số lượng tối đa"
        string qrCode UK "Mã QR điểm danh unique"
        datetime qrExpiry "Thời hạn QR code"
        string status "upcoming/ongoing/completed"
        string type "Loại sự kiện"
        string priority "Mức độ ưu tiên"
        boolean isPublic "Công khai hay riêng tư"
        boolean isArchived "Đã lưu trữ hay chưa"
        int createdBy FK "User tạo sự kiện"
        datetime createdAt
        datetime updatedAt
    }
    
    REGISTRATION {
        int id PK
        int memberId FK "Member đăng ký"
        int eventId FK "Event được đăng ký"
        string status "pending/approved/rejected"
        datetime createdAt "Thời gian đăng ký"
        datetime updatedAt
    }
    
    ATTENDANCE {
        int id PK
        int eventId FK "Sự kiện điểm danh"
        int memberId FK "Member điểm danh"
        int userId FK "User điểm danh (nullable)"
        string email "Email điểm danh (nullable)"
        datetime time "Thời gian điểm danh"
        datetime date "Ngày điểm danh"
        datetime createdAt
    }
    
    FUND {
        int id PK
        string type "in/out - Thu/Chi"
        decimal amount "Số tiền giao dịch"
        text description "Mô tả giao dịch"
        datetime date "Ngày giao dịch"
        int createdBy FK "User tạo giao dịch"
        datetime createdAt
        datetime updatedAt
    }
    
    NOTIFICATION {
        int id PK
        string title "Tiêu đề thông báo"
        text content "Nội dung thông báo"
        boolean isPublic "Thông báo công khai"
        int createdBy FK "User tạo thông báo"
        datetime createdAt
        datetime updatedAt
    }
    
    ACTIVITY_LOG {
        int id PK
        int userId FK "User thực hiện hành động"
        text action "Mô tả hành động"
        json metadata "Dữ liệu bổ sung"
        datetime createdAt "Thời gian thực hiện"
    }
    
    DOCUMENT_CATEGORY {
        int id PK
        string name UK "Tên danh mục"
        string slug UK "URL slug"
        text description "Mô tả danh mục"
        datetime createdAt
        datetime updatedAt
    }
    
    DOCUMENT {
        int id PK
        string title "Tiêu đề tài liệu"
        text description "Mô tả tài liệu"
        string fileUrl "Đường dẫn file"
        string fileName "Tên file gốc"
        string fileType "Loại file"
        int fileSize "Kích thước file"
        string tags "Tags phân cách bằng dấu phẩy"
        int views "Lượt xem"
        int downloads "Lượt tải"
        int categoryId FK "Danh mục tài liệu"
        int uploadedById FK "Member upload"
        datetime createdAt
        datetime updatedAt
    }
    
    CATEGORY {
        int id PK
        string name UK "Tên category cho forum"
        string slug UK "URL slug"
        string color "Màu hiển thị"
        text description "Mô tả category"
        datetime createdAt
        datetime updatedAt
    }
    
    POST {
        int id PK
        string title "Tiêu đề bài viết"
        string slug UK "URL slug"
        text content "Nội dung bài viết"
        text excerpt "Tóm tắt bài viết"
        string status "draft/published/archived"
        string featuredImage "Ảnh đại diện"
        string tags "Tags phân cách dấu phẩy"
        int views "Lượt xem"
        int authorId FK "Tác giả bài viết"
        int categoryId FK "Category bài viết"
        datetime publishedAt "Thời gian publish"
        datetime createdAt
        datetime updatedAt
    }
    
    FORUM_POST {
        int id PK
        string title "Tiêu đề bài diễn đàn"
        text content "Nội dung bài viết"
        string status "pending/approved/rejected"
        int views "Lượt xem"
        boolean isPinned "Bài viết ghim"
        boolean isLocked "Khóa bình luận"
        int authorId FK "Tác giả"
        int approvedBy "ID admin phê duyệt"
        datetime approvedAt "Thời gian phê duyệt"
        string rejectionReason "Lý do từ chối"
        datetime createdAt
        datetime updatedAt
    }
    
    FORUM_COMMENT {
        int id PK
        text content "Nội dung bình luận"
        int postId FK "Bài viết được comment"
        int authorId FK "Tác giả comment"
        int parentId FK "Comment cha (nullable)"
        boolean isDeleted "Đã xóa hay chưa"
        datetime createdAt
        datetime updatedAt
    }
    
    %% Core Relationships
    USER ||--|| MEMBER : "has profile"
    USER ||--o{ ACTIVITY_LOG : "creates logs"
    USER ||--o{ FUND : "manages finances"
    USER ||--o{ NOTIFICATION : "creates notifications"
    USER ||--o{ EVENT : "creates events"
    
    %% Member Activities
    MEMBER ||--o{ REGISTRATION : "registers for"
    MEMBER ||--o{ ATTENDANCE : "attends events"
    MEMBER ||--o{ DOCUMENT : "uploads documents"
    MEMBER ||--o{ FORUM_POST : "creates forum posts"
    MEMBER ||--o{ FORUM_COMMENT : "writes comments"
    MEMBER ||--o{ POST : "authors blog posts"
    
    %% Event Management
    EVENT ||--o{ REGISTRATION : "receives registrations"
    EVENT ||--o{ ATTENDANCE : "tracks attendance"
    
    %% Registration & Attendance
    REGISTRATION }o--|| MEMBER : "belongs to member"
    REGISTRATION }o--|| EVENT : "for specific event"
    ATTENDANCE }o--|| MEMBER : "member attendance"
    ATTENDANCE }o--|| EVENT : "event attendance"
    
    %% Document System
    DOCUMENT_CATEGORY ||--o{ DOCUMENT : "categorizes documents"
    DOCUMENT }o--|| MEMBER : "uploaded by member"
    
    %% Forum System
    FORUM_POST ||--o{ FORUM_COMMENT : "has comments"
    FORUM_POST }o--|| MEMBER : "authored by member"
    FORUM_COMMENT }o--|| MEMBER : "written by member"
    FORUM_COMMENT }o--|| FORUM_POST : "belongs to post"
    FORUM_COMMENT ||--o{ FORUM_COMMENT : "nested comments"
    
    %% Blog System
    CATEGORY ||--o{ POST : "contains posts"
    POST }o--|| MEMBER : "authored by member"
    
    %% Financial Management  
    FUND }o--|| USER : "managed by user"
```

#### 3.2. Giải thích mối quan hệ chi tiết

##### **Quan hệ 1-1 (One-to-One):**
- **User ↔ Member**: Mỗi user có duy nhất 1 member profile
  - Đảm bảo tính toàn vẹn dữ liệu người dùng
  - User chứa thông tin đăng nhập, Member chứa thông tin cá nhân

##### **Quan hệ 1-nhiều (One-to-Many):**

**User làm chủ sở hữu:**
- **User → ActivityLog**: 1 user có nhiều log hoạt động
- **User → Fund**: 1 user quản lý nhiều giao dịch tài chính  
- **User → Notification**: 1 user tạo nhiều thông báo
- **User → Event**: 1 user tạo nhiều sự kiện

**Member tham gia hoạt động:**
- **Member → Registration**: 1 thành viên đăng ký nhiều sự kiện
- **Member → Attendance**: 1 thành viên có nhiều lần điểm danh
- **Member → Document**: 1 thành viên upload nhiều tài liệu
- **Member → ForumPost**: 1 thành viên tạo nhiều bài diễn đàn
- **Member → ForumComment**: 1 thành viên viết nhiều comment
- **Member → Post**: 1 thành viên viết nhiều bài blog

**Event quản lý tham gia:**
- **Event → Registration**: 1 sự kiện có nhiều đăng ký
- **Event → Attendance**: 1 sự kiện có nhiều lần điểm danh

**Hệ thống phân cấp:**
- **DocumentCategory → Document**: 1 danh mục chứa nhiều tài liệu
- **Category → Post**: 1 category chứa nhiều bài blog
- **ForumPost → ForumComment**: 1 bài diễn đàn có nhiều comment
- **ForumComment → ForumComment**: 1 comment có nhiều comment con (nested)

##### **Quan hệ nhiều-nhiều (Many-to-Many) qua bảng trung gian:**

**Member ↔ Event (qua Registration):**
- Thành viên có thể đăng ký nhiều sự kiện
- Sự kiện có thể có nhiều thành viên đăng ký
- Bảng Registration lưu trạng thái: pending/approved/rejected

**Member ↔ Event (qua Attendance):**
- Thành viên có thể điểm danh nhiều sự kiện
- Sự kiện có thể có nhiều thành viên điểm danh
- Bảng Attendance lưu thời gian điểm danh chính xác

##### **Quan hệ đặc biệt:**

**Self-referencing (Tự tham chiếu):**
- **ForumComment → ForumComment**: Comment có thể reply comment khác
- Tạo cấu trúc cây comment nested vô hạn cấp

**Nullable Foreign Keys:**
- **Attendance.userId**: Có thể null nếu điểm danh bằng email
- **ForumComment.parentId**: Null nếu là comment gốc
- **ForumPost.approvedBy**: Null nếu chưa được duyệt

##### **Business Logic trong mối quan hệ:**

**Event Lifecycle:**
```
Event → Registration → Approval → Attendance → Statistics
```

**Forum Workflow:**
```
Member → ForumPost → Approval → Public → Comments → Nested Replies
```

**Document Management:**
```
Member → Document → Category → Access Control → View Tracking
```

**Financial Tracking:**
```
User → Fund Transaction → Type (in/out) → Reporting
```

### 4. SRS (SOFTWARE REQUIREMENTS SPECIFICATION)

#### 4.1. Giới thiệu
**Tên dự án**: Hệ thống Quản lý Câu lạc bộ IT
**Phiên bản**: 1.0
**Ngày**: Tháng 9, 2025
**Tác giả**: Nhóm phát triển CLB IT

#### 4.2. Mô tả tổng quan
Hệ thống web-based để quản lý các hoạt động của Câu lạc bộ IT, bao gồm quản lý thành viên, sự kiện, điểm danh, quỹ và báo cáo.

#### 4.3. Yêu cầu chức năng (Functional Requirements)

##### **FR1: Quản lý người dùng và xác thực**
- FR1.1: Đăng ký tài khoản mới
- FR1.2: Đăng nhập/Đăng xuất
- FR1.3: Quên mật khẩu
- FR1.4: Cập nhật thông tin cá nhân
- FR1.5: Phân quyền theo vai trò (Admin, BCN, TruongBan, ThanhVien)

##### **FR2: Quản lý thành viên**
- FR2.1: Xem danh sách thành viên
- FR2.2: Tìm kiếm thành viên
- FR2.3: Thêm/Sửa/Xóa thành viên (Admin/BCN)
- FR2.4: Phân loại thành viên theo vai trò
- FR2.5: Export danh sách thành viên (Excel)

##### **FR3: Quản lý sự kiện**
- FR3.1: Tạo sự kiện mới
- FR3.2: Chỉnh sửa thông tin sự kiện
- FR3.3: Xóa sự kiện
- FR3.4: Xem danh sách sự kiện
- FR3.5: Tìm kiếm sự kiện
- FR3.6: Tạo QR Code tự động cho mỗi sự kiện

##### **FR4: Đăng ký và điểm danh**
- FR4.1: Đăng ký tham gia sự kiện
- FR4.2: Duyệt/Từ chối đăng ký (BCN/TruongBan)
- FR4.3: Điểm danh bằng QR Code
- FR4.4: Điểm danh thủ công (Admin/BCN)
- FR4.5: Xem lịch sử điểm danh

##### **FR5: Thống kê và báo cáo**
- FR5.1: Thống kê điểm danh theo sự kiện
- FR5.2: Báo cáo hoạt động thành viên
- FR5.3: Thống kê tài chính
- FR5.4: Export báo cáo (Excel/PDF)

##### **FR6: Quản lý quỹ**
- FR6.1: Ghi nhận thu chi
- FR6.2: Phân loại khoản thu chi
- FR6.3: Xem báo cáo tài chính
- FR6.4: Quản lý ngân sách sự kiện

##### **FR7: Hệ thống thông báo**
- FR7.1: Tạo thông báo mới
- FR7.2: Gửi thông báo đến thành viên
- FR7.3: Thông báo tự động (đăng ký, điểm danh)
- FR7.4: Phân loại thông báo (public/private)

##### **FR8: Hệ thống diễn đàn**
- FR8.1: Tạo bài viết mới
- FR8.2: Hệ thống phê duyệt bài viết (Admin/BCN)
- FR8.3: Bình luận trên bài viết
- FR8.4: Sửa/xóa bài viết (tác giả và admin)
- FR8.5: Tìm kiếm và lọc bài viết
- FR8.6: Thống kê lượt xem bài viết
- FR8.7: Logic phê duyệt có điều kiện (tác giả sửa không cần duyệt lại)

##### **FR9: Quản lý tài liệu nâng cao**
- FR9.1: Tạo và quản lý danh mục tài liệu
- FR9.2: Upload tài liệu với metadata
- FR9.3: Tìm kiếm tài liệu theo tags/danh mục
- FR9.4: Thống kê lượt xem/tải tài liệu
- FR9.5: Phân quyền truy cập tài liệu theo role

##### **FR10: Hệ thống điều hướng thông minh**
- FR10.1: Navigation bar có điều kiện theo role
- FR10.2: Ẩn/hiện nút chức năng dựa trên quyền
- FR10.3: Dashboard button chỉ hiện với Admin/BCN/TruongBan
- FR10.4: Add event button chỉ hiện với Admin/BCN/TruongBan
- FR10.5: Forum admin panel chỉ hiện với Admin/BCN

#### 4.4. Yêu cầu phi chức năng (Non-Functional Requirements)

##### **NFR1: Hiệu suất (Performance)**
- NFR1.1: Thời gian tải trang < 3 giây
- NFR1.2: Hỗ trợ đồng thời 100 users
- NFR1.3: Thời gian phản hồi API < 1 giây
- NFR1.4: QR Code scanning < 2 giây

##### **NFR2: Bảo mật (Security)**
- NFR2.1: Mã hóa mật khẩu (bcrypt)
- NFR2.2: JWT authentication
- NFR2.3: HTTPS encryption
- NFR2.4: Input validation
- NFR2.5: SQL injection prevention
- NFR2.6: Role-based access control

##### **NFR3: Khả năng sử dụng (Usability)**
- NFR3.1: Giao diện responsive (mobile-friendly)
- NFR3.2: Hỗ trợ các trình duyệt chính
- NFR3.3: Thông báo lỗi rõ ràng
- NFR3.4: QR Code dễ quét
- NFR3.5: Navigation intuitive

##### **NFR4: Độ tin cậy (Reliability)**
- NFR4.1: Uptime 99.5%
- NFR4.2: Data backup hàng ngày
- NFR4.3: Error logging
- NFR4.4: Graceful error handling

##### **NFR5: Khả năng mở rộng (Scalability)**
- NFR5.1: Database design cho 10,000+ users
- NFR5.2: Microservices architecture ready
- NFR5.3: Caching strategy
- NFR5.4: Load balancing capability

##### **NFR6: Tương thích (Compatibility)**
- NFR6.1: Chrome, Firefox, Safari, Edge
- NFR6.2: iOS Safari, Android Chrome
- NFR6.3: Windows, macOS, Linux
- NFR6.4: Screen readers support

##### **NFR7: Xử lý lỗi và An toàn dữ liệu (Error Handling & Data Safety)**
- NFR7.1: Safe navigation operators (?.) để tránh runtime errors
- NFR7.2: Graceful error handling cho API calls
- NFR7.3: Defensive programming practices
- NFR7.4: Comprehensive error logging
- NFR7.5: Fallback UI cho missing data
- NFR7.6: Conditional rendering để tránh null reference errors

#### 4.5. Ràng buộc thiết kế (Design Constraints)

##### **DC1: Công nghệ**
- Frontend: React 18+
- Backend: Node.js 18+, Express.js
- Database: PostgreSQL 14+
- ORM: Prisma
- Authentication: JWT

##### **DC2: Triển khai**
- Docker containerization
- Cloud deployment ready
- Environment variables
- CI/CD pipeline support

##### **DC3: Dữ liệu**
- UTF-8 encoding
- JSON API responses
- RESTful API design
- Database normalization

#### 4.6. Yêu cầu giao diện (Interface Requirements)

##### **IR1: User Interface**
- Modern, clean design
- Tailwind CSS framework
- Responsive layout (mobile-first)
- Accessibility compliance (WCAG 2.1)
- Dark/Light theme support

##### **IR2: API Interface**
- RESTful endpoints
- JSON request/response
- HTTP status codes
- API versioning
- Rate limiting

##### **IR3: Database Interface**
- Prisma ORM
- Connection pooling
- Migration system
- Backup/Restore procedures

#### 4.7. Yêu cầu Quality Assurance

##### **QA1: Testing Requirements**
- Unit testing coverage > 80%
- Integration testing
- End-to-end testing
- Security testing
- Performance testing
- Mobile device testing

##### **QA2: Documentation**
- API documentation (Swagger/OpenAPI)
- User manual
- Technical documentation
- Deployment guide
- Troubleshooting guide

## PHẦN II: KIẾN TRÚC VÀ TRIỂN KHAI

### 1. TỔNG QUAN KIẾN TRÚC HỆ THỐNG

### 1.1. Kiến trúc tổng thể
Hệ thống được xây dựng theo mô hình **Client-Server** với kiến trúc **3-tier** mở rộng:

```
┌─────────────────┐    HTTP/API     ┌─────────────────┐    Database     ┌─────────────────┐
│   Frontend      │ <-------------> │    Backend      │ <-------------> │   PostgreSQL    │
│   (React 18)    │     REST API    │   (Node.js)     │   Prisma ORM    │   Database      │
│   + Vite        │     + JWT       │   + Express     │                 │   + Advanced    │
│   + Tailwind    │     Auth        │   + Middleware  │                 │   Relations     │
└─────────────────┘                 └─────────────────┘                 └─────────────────┘
        │                                   │
        │                                   │
        ▼                                   ▼
┌─────────────────┐                 ┌─────────────────┐
│   Browser       │                 │   File Storage  │
│   localStorage  │                 │   (Documents)   │
│   + QR Scanner  │                 │   + Utils       │
└─────────────────┘                 └─────────────────┘
```

### 1.2. Công nghệ sử dụng
- **Frontend**: React 18, Vite, Tailwind CSS, React Router
- **Backend**: Node.js, Express.js, Prisma ORM
- **Database**: PostgreSQL với quan hệ phức tạp
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet.js, CORS, bcrypt
- **QR Code**: react-qr-code, html5-qrcode
- **Export**: xlsx (Excel export)
- **File Upload**: Multer (document management)
- **Error Handling**: Safe navigation operators, defensive programming

## 2. CẤU TRÚC CƠ SỞ DỮ LIỆU

### 2.1. Mô hình quan hệ thực thể (ERD)

```
User (1) -------- (1) Member
  │                    │
  │                    │ (1)
  │                    │
  │                    ▼ (n)
  │              Registration -------- (n) Event (1)
  │                    │                     │
  │                    │                     │
  │                    ▼                     ▼
  │              Attendance ←-----------------┘
  │
  ▼
ActivityLog, Notification, Fund, Document
```

### 2.2. Các bảng chính và chức năng

#### **User Table** - Bảng người dùng
```sql
- id: Primary Key
- email: Email đăng nhập (unique)
- password: Mật khẩu đã hash (bcrypt)
- name: Họ tên
- role: Vai trò (Admin, BCN, TruongBan, ThanhVien)
```

#### **Member Table** - Bảng thành viên CLB
```sql
- id: Primary Key
- userId: Foreign Key → User.id (1-1)
- phone: Số điện thoại
- faculty: Khoa/Ngành
- class: Lớp
- joinDate: Ngày gia nhập
```

#### **Event Table** - Bảng sự kiện
```sql
- id: Primary Key
- title: Tên sự kiện
- description: Mô tả
- startTime, endTime: Thời gian bắt đầu/kết thúc
- location: Địa điểm
- quota: Số lượng tối đa
- qrCode: Mã QR điểm danh
- qrExpiry: Thời gian hết hạn QR
- status: Trạng thái (upcoming, ongoing, completed)
- type: Loại sự kiện
- priority: Mức độ ưu tiên
- isPublic: Công khai hay riêng tư
```

#### **Registration Table** - Bảng đăng ký sự kiện
```sql
- id: Primary Key
- memberId: FK → Member.id
- eventId: FK → Event.id
- status: Trạng thái (pending, approved, rejected)
- createdAt: Thời gian đăng ký
```

#### **Attendance Table** - Bảng điểm danh
```sql
- id: Primary Key
- eventId: FK → Event.id
- memberId: FK → Member.id
- time: Thời gian điểm danh
```

## 3. LUỒNG HOẠT ĐỘNG CỦA HỆ THỐNG

### 3.1. Quá trình xác thực và phân quyền

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Database
    
    U->>F: Nhập email/password
    F->>B: POST /api/auth/login
    B->>D: Tìm user trong DB
    D-->>B: Trả về user data
    B->>B: Verify password (bcrypt)
    B->>B: Tạo JWT token
    B-->>F: Trả về token + user info
    F->>F: Lưu token vào localStorage
    F-->>U: Chuyển hướng đến dashboard
```

#### **Middleware xác thực**:
1. **authenticate**: Kiểm tra JWT token trong header
2. **authorize**: Kiểm tra quyền truy cập theo role

#### **Phân quyền 4 cấp độ**:
- **Admin**: Toàn quyền quản trị
- **BCN** (Ban chấp nhành): Quản lý sự kiện, thành viên
- **TruongBan**: Quản lý sự kiện được giao
- **ThanhVien**: Tham gia sự kiện, cập nhật thông tin cá nhân

### 3.2. Quy trình quản lý sự kiện

```mermaid
flowchart TD
    A[Tạo sự kiện] --> B[Tạo QR Code tự động]
    B --> C[Phát hành sự kiện]
    C --> D[Thành viên đăng ký]
    D --> E{Cần duyệt?}
    E -->|Có| F[Admin/BCN duyệt]
    E -->|Không| G[Tự động approved]
    F --> H[Approved/Rejected]
    H --> I[Sự kiện bắt đầu]
    G --> I
    I --> J[Điểm danh QR/Manual]
    J --> K[Tạo thống kê]
    K --> L[Kết thúc sự kiện]
```

#### **Quy trình quét QR**:
```mermaid
sequenceDiagram
    participant U as User Mobile
    participant F as Frontend
    participant B as Backend
    participant D as Database
    
    U->>F: Quét QR Code
    F->>F: Kiểm tra đăng nhập
    F->>B: POST /api/events/attend/qr {qrCode}
    B->>D: Tìm event theo qrCode
    B->>B: Kiểm tra QR expiry
    B->>B: Kiểm tra thời gian sự kiện
    B->>D: Kiểm tra đã đăng ký chưa
    B->>D: Kiểm tra đã điểm danh chưa
    B->>D: Tạo record attendance
    B->>D: Tạo notification
    B->>D: Ghi activity log
    B-->>F: Trả về kết quả
    F-->>U: Thông báo điểm danh thành công
```

#### **Validation rules**:
1. User phải đăng nhập
2. QR Code phải hợp lệ và chưa hết hạn
3. Phải trong thời gian diễn ra sự kiện
4. Phải đã đăng ký và được approve
5. Chưa điểm danh trước đó

## 4. KIẾN TRÚC FRONTEND

### 4.1. Cấu trúc thư mục React (Cập nhật 2025)
```
client/src/
├── components/          # Các component tái sử dụng
│   ├── AttendanceStats.jsx
│   ├── EventAttendance.jsx  
│   ├── QRAttendance.jsx
│   ├── MemberForm.jsx
│   ├── ForumAdmin.jsx       # Quản lý diễn đàn
│   ├── Sidebar.jsx          # Navigation sidebar
│   └── ProtectedRoute.jsx   # Route protection
├── pages/               # Các trang chính  
│   ├── Dashboard.jsx
│   ├── Events.jsx
│   ├── EventDetail.jsx
│   ├── Members.jsx
│   ├── Profile.jsx
│   ├── Forum.jsx            # Trang diễn đàn
│   ├── ForumPost.jsx        # Chi tiết bài viết
│   ├── Documents.jsx        # Quản lý tài liệu
│   ├── Notifications.jsx
│   ├── QRScanPage.jsx
│   └── Reports.jsx
├── services/            # API services
│   └── api.js
├── context/             # React Context
│   └── EventContext.jsx
└── App.jsx             # Main app component
```

### 4.2. Mối liên hệ giữa Components, Pages, Controllers, Routes và Utils

#### **Luồng dữ liệu hoàn chỉnh từ Frontend đến Backend:**

```mermaid
graph TD
    A[User Interface] --> B[Pages]
    B --> C[Components]
    C --> D[API Services]
    D --> E[Backend Routes]
    E --> F[Controllers]
    F --> G[Utils/Helpers]
    F --> H[Database via Prisma]
    H --> I[Return Response]
    I --> J[Update Frontend State]
```

### 4.3. Tổng kết mối quan hệ

#### **Dependency Chain:**
```
Pages → Components → API Services → Routes → Middleware → Controllers → Utils → Database
  ↑                                                                              ↓
  └──────────────────── Response Flow ←──────────────────────────────────────────┘
```

#### **Vai trò từng layer:**

1. **Pages**: Quản lý state tổng thể, routing, layout
2. **Components**: UI logic, local state, user interactions  
3. **API Services**: HTTP client, request/response handling
4. **Routes**: URL mapping, middleware application
5. **Middleware**: Authentication, authorization, validation
6. **Controllers**: Business logic, data processing
7. **Utils**: Helper functions, common operations
8. **Database**: Data persistence, relationships

#### **Data Flow Pattern:**
- **Downward**: Props từ Pages → Components
- **Upward**: Events/callbacks từ Components → Pages
- **Horizontal**: API calls từ Pages/Components → Backend
- **Bidirectional**: Real-time updates qua WebSocket (future feature)

### 4.4. State Management Pattern

**Không sử dụng Redux**, thay vào đó sử dụng:
- **React Hooks**: useState, useEffect cho local state
- **Context API**: AuthContext cho authentication state
- **Props drilling**: Truyền data qua props

## 5. KIẾN TRÚC BACKEND

### 5.1. Cấu trúc MVC mở rộng (2025)
```
server/src/
├── controllers/         # Business logic với error handling
│   ├── forumController.js        # Forum CRUD với approval logic
│   ├── eventController.js        # Event management + QR
│   ├── memberController.js       # Member management 
│   ├── documentController.js     # Document + category management
│   ├── authController.js         # Authentication enhanced
│   ├── attendanceController.js   # Attendance tracking
│   ├── notificationController.js
│   ├── reportController.js
│   └── userController.js
├── routes/              # API endpoints với middleware
│   ├── forumRoutes.js           # Forum endpoints
│   ├── eventRoutes.js           # Event endpoints  
│   ├── memberRoutes.js          # Member management
│   ├── documentRoutes.js        # Document routes
│   ├── authRoutes.js            # Auth routes
│   └── ...
├── middlewares/         # Authentication, validation, logging
│   ├── authMiddleware.js        # JWT + role checking
│   └── ...
├── utils/               # Helper functions
│   ├── qrCodeUtils.js          # QR generation/validation
│   ├── excel.js                # Excel export functionality
│   ├── pdf.js                  # PDF generation
│   ├── eventStatusUtils.js     # Event status management
│   ├── notificationHelper.js   # Notification utilities
│   └── eventScheduler.js       # Background tasks
├── prisma/              # Database schema & migrations  
│   ├── schema.prisma           # Enhanced với Forum + Document models
│   ├── migrations/             # Database migrations
│   └── seed.js                 # Sample data
└── app.js               # Express app configuration
```

### 5.2. API Design Pattern mở rộng

**RESTful API** với cấu trúc URL chuẩn và tính năng nâng cao:
```
# Forum Management
GET    /api/forum/posts              # Lấy danh sách bài viết (public)
POST   /api/forum/posts              # Tạo bài viết mới
GET    /api/forum/posts/:id          # Lấy chi tiết bài viết
PUT    /api/forum/posts/:id          # Cập nhật bài viết (conditional approval)
DELETE /api/forum/posts/:id          # Xóa bài viết

# Forum Admin
GET    /api/forum/posts/pending/list # Danh sách bài viết chờ duyệt
PUT    /api/forum/posts/:id/approve  # Phê duyệt bài viết
PUT    /api/forum/posts/:id/reject   # Từ chối bài viết

# Comments
POST   /api/forum/posts/:postId/comments    # Thêm comment
DELETE /api/forum/comments/:commentId       # Xóa comment

# Events (Enhanced)  
GET    /api/events                   # Lấy danh sách sự kiện
POST   /api/events                   # Tạo sự kiện mới
GET    /api/events/:id               # Lấy chi tiết sự kiện
PUT    /api/events/:id               # Cập nhật sự kiện
DELETE /api/events/:id               # Xóa sự kiện

POST   /api/events/:id/qr            # Tạo QR code
POST   /api/events/attend/qr         # Điểm danh qua QR
GET    /api/events/:id/attendance    # Thống kê điểm danh

# Document Management
GET    /api/documents                # Danh sách tài liệu
POST   /api/documents                # Upload tài liệu
GET    /api/documents/:id            # Chi tiết tài liệu
PUT    /api/documents/:id            # Cập nhật tài liệu
DELETE /api/documents/:id            # Xóa tài liệu

GET    /api/documents/categories     # Danh sách danh mục
POST   /api/documents/categories     # Tạo danh mục
PUT    /api/documents/categories/:id # Cập nhật danh mục
DELETE /api/documents/categories/:id # Xóa danh mục

# Enhanced Auth
POST   /api/auth/login               # Đăng nhập
POST   /api/auth/register            # Đăng ký
GET    /api/auth/me                  # Lấy thông tin user (enhanced)
```

## 6. BẢO MẬT VÀ XÁC THỰC

### 6.1. JWT Authentication Flow

```mermaid
graph LR
    A[Login Request] --> B[Validate Credentials]
    B --> C[Generate JWT Token]
    C --> D[Send to Client]
    D --> E[Store in localStorage]
    E --> F[Include in API Headers]
    F --> G[Verify on Server]
    G --> H[Grant Access]
```

### 6.2. Password Security
- **bcrypt**: Hash password với salt rounds = 10
- **Password validation**: Frontend validation + backend verification

### 6.3. API Security
- **Helmet.js**: Set security headers
- **CORS**: Cấu hình cross-origin requests
- **Input validation**: Validate/sanitize all inputs
- **Role-based access control**: Phân quyền theo role

## 7. TÍNH NĂNG ĐẶC BIỆT VÀ CẢI TIẾN 2025

### 7.1. Hệ thống Forum với Approval Logic thông minh
- **Conditional Re-approval**: Tác giả sửa bài không cần duyệt lại, Admin/BCN sửa cần duyệt lại
- **Role-based Permissions**: Phân quyền chi tiết cho từng thao tác
- **Safe Navigation**: Sử dụng optional chaining để tránh runtime errors
- **Comment System**: Hệ thống bình luận với phân quyền xóa

### 7.2. Error Handling và Defensive Programming
- **Safe Property Access**: `post.author?.user?.name || 'Unknown User'`
- **Conditional Rendering**: Kiểm tra data trước khi render
- **Graceful Error Recovery**: User-friendly error messages
- **Runtime Error Prevention**: Comprehensive null/undefined checks

### 7.3. Role-based Navigation System
- **Smart Menu Filtering**: Menu items dựa trên role của user
- **Conditional Button Display**: Buttons chỉ hiện khi user có quyền
- **Dashboard Access Control**: Dashboard chỉ hiện với Admin/BCN/TruongBan
- **Event Creation Permissions**: Add Event button theo role

### 7.4. Real-time QR Code Generation với Security
- Tạo QR code tự động khi tạo sự kiện
- QR code có thời hạn (configurable)
- Validation theo thời gian sự kiện
- **Enhanced Security**: Token-based QR codes

### 7.5. Advanced Document Management
- **Category System**: Phân loại tài liệu theo danh mục
- **File Upload với Metadata**: Title, description, tags
- **View Tracking**: Thống kê lượt xem tài liệu
- **Role-based Access**: Phân quyền truy cập tài liệu

### 7.6. Enhanced Activity Logging
- Ghi log mọi hoạt động quan trọng
- Tracking user actions với chi tiết
- **Forum Activity Logs**: Log cho tất cả forum activities
- Audit trail cho admin với timestamp

### 7.7. Intelligent Notification System
- Thông báo tự động khi có sự kiện mới
- Thông báo điểm danh thành công
- **Forum Notifications**: Thông báo khi bài viết được approve/reject
- Public/private notifications với targeting

### 7.8. Advanced Permission Matrix
```
| Feature               | ThanhVien | TruongBan | BCN   | Admin |
|-----------------------|-----------|-----------|-------|-------|
| Dashboard Access      | ❌        | ✅        | ✅    | ✅    |
| Create Events         | ❌        | ✅        | ✅    | ✅    |  
| Forum Post Create     | ✅        | ✅        | ✅    | ✅    |
| Forum Post Edit (Own) | ✅        | ✅        | ✅    | ✅    |
| Forum Post Edit (Any) | ❌        | ❌        | ✅    | ✅    |
| Forum Admin Panel     | ❌        | ❌        | ✅    | ✅    |
| Document Upload       | ❌        | ❌        | ✅    | ✅    |
| Member Management     | ❌        | ❌        | ✅    | ✅    |
| Role Management       | ❌        | ❌        | ❌    | ✅    |
```

## 8. DEPLOYMENT VÀ SCALABILITY

### 8.1. Development Environment
```bash
# Backend
npm run dev     # Nodemon auto-restart
npx prisma db push    # Database sync
npx prisma studio     # Database GUI

# Frontend
npm run dev     # Vite dev server
npm run build   # Production build
```

### 8.2. Database Migrations
```bash
npx prisma migrate dev     # Tạo migration mới
npx prisma migrate deploy  # Deploy to production
npx prisma generate        # Generate client
```

### 8.3. Docker Deployment
- Containerized application
- PostgreSQL container
- Production-ready configuration

## KẾT LUẬN

Hệ thống Website Quản lý CLB IT đã được phát triển với kiến trúc hiện đại, scalable và bảo mật cao, bao gồm nhiều cải tiến quan trọng năm 2025. Sử dụng các công nghệ tiên tiến như React 18, Node.js, PostgreSQL kết hợp với Prisma ORM để đảm bảo hiệu suất và khả năng bảo trì tốt.

### Những điểm nổi bật của hệ thống:

**1. Forum System thông minh**: 
- Hệ thống diễn đàn với logic phê duyệt có điều kiện
- Tác giả sửa bài không cần duyệt lại, Admin/BCN sửa cần duyệt lại
- Comment system với phân quyền chi tiết

**2. Error Handling toàn diện**:
- Safe navigation operators (?.) để tránh runtime errors
- Defensive programming practices
- Graceful error recovery với user-friendly messages

**3. Role-based Access Control nâng cao**:
- Phân quyền chi tiết cho từng chức năng
- Smart navigation menu dựa trên role
- Conditional UI rendering theo permissions

**4. Advanced Document Management**:
- Hệ thống quản lý tài liệu với danh mục
- Upload files với metadata đầy đủ
- View tracking và access control

**5. QR Code Attendance System**:
- QR code attendance với enhanced security
- Real-time validation và expiration
- Comprehensive attendance statistics

**6. Database Design phức tạp**:
- Quan hệ nhiều-nhiều được tối ưu hóa
- Foreign key constraints đầy đủ
- Complex queries được tối ưu hóa

### Tính năng độc đáo:

- **Conditional Re-approval Logic**: Logic thông minh cho forum post editing
- **Safe Navigation Pattern**: Ngăn chặn runtime errors hiệu quả
- **Smart Permission Matrix**: Phân quyền multi-level chi tiết
- **Enhanced Activity Logging**: Comprehensive audit trail
- **Intelligent Notification System**: Targeted notifications

### Công nghệ và Best Practices:

- **Modern Stack**: React 18 + Node.js + PostgreSQL + Prisma
- **Security**: JWT authentication + role-based authorization + input validation
- **Performance**: Optimized queries + caching + pagination
- **Maintainability**: Clean code + comprehensive documentation + error handling
- **Scalability**: Microservices-ready architecture + connection pooling

Các tính năng đặc biệt như Forum system với conditional approval logic, role-based navigation, safe navigation patterns, và comprehensive error handling tạo nên một giải pháp quản lý CLB hoàn chỉnh, ổn định và chuyên nghiệp.

Hệ thống không chỉ đáp ứng các yêu cầu cơ bản mà còn vượt xa với những tính năng nâng cao, đảm bảo trải nghiệm người dùng mượt mà và hệ thống vận hành ổn định trong môi trường production.

**Tài liệu này được cập nhật để phản ánh chính xác trạng thái hiện tại của dự án tính đến tháng 9/2025, bao gồm tất cả các cải tiến và bug fixes gần đây.**