import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedBlogData() {
  try {
    console.log('🌱 Seeding blog data...');

    // Create categories
    const categories = await Promise.all([
      prisma.category.upsert({
        where: { slug: 'tin-tuc' },
        update: {},
        create: {
          name: 'Tin tức',
          slug: 'tin-tuc',
          description: 'Tin tức và thông báo từ CLB',
          color: '#3b82f6'
        }
      }),
      prisma.category.upsert({
        where: { slug: 'ky-thuat' },
        update: {},
        create: {
          name: 'Kỹ thuật',
          slug: 'ky-thuat',
          description: 'Các bài viết về kỹ thuật lập trình',
          color: '#10b981'
        }
      }),
      prisma.category.upsert({
        where: { slug: 'su-kien' },
        update: {},
        create: {
          name: 'Sự kiện',
          slug: 'su-kien',
          description: 'Thông tin về các sự kiện của CLB',
          color: '#f59e0b'
        }
      }),
      prisma.category.upsert({
        where: { slug: 'huong-dan' },
        update: {},
        create: {
          name: 'Hướng dẫn',
          slug: 'huong-dan',
          description: 'Các hướng dẫn học tập và thực hành',
          color: '#ef4444'
        }
      })
    ]);

    console.log('✅ Categories created:', categories.length);

    // Get first member as author
    const firstMember = await prisma.member.findFirst();
    if (!firstMember) {
      console.log('❌ No members found. Please create a member first.');
      return;
    }

    // Create sample posts
    const posts = await Promise.all([
      prisma.post.upsert({
        where: { slug: 'chao-mung-den-voi-clb-it' },
        update: {},
        create: {
          title: 'Chào mừng đến với CLB IT',
          slug: 'chao-mung-den-voi-clb-it',
          excerpt: 'Giới thiệu về CLB IT và các hoạt động sắp tới của chúng ta.',
          content: `
            <h2>Chào mừng các bạn đến với CLB IT!</h2>
            <p>CLB IT là nơi tập hợp những người đam mê công nghệ thông tin, lập trình và khám phá những điều mới mẻ trong thế giới số.</p>
            
            <h3>Các hoạt động chính của CLB:</h3>
            <ul>
              <li>Các buổi workshop về lập trình</li>
              <li>Chia sẻ kiến thức và kinh nghiệm</li>
              <li>Tham gia các cuộc thi lập trình</li>
              <li>Xây dựng các dự án thực tế</li>
            </ul>
            
            <p>Hãy cùng nhau học hỏi và phát triển nhé! 💻✨</p>
          `,
          featuredImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1471&q=80',
          categoryId: categories[0].id,
          authorId: firstMember.id,
          status: 'published',
          publishedAt: new Date(),
          views: 125,
          tags: JSON.stringify(['giới thiệu', 'CLB IT', 'thông báo'])
        }
      }),
      prisma.post.upsert({
        where: { slug: 'huong-dan-hoc-react-cho-nguoi-moi-bat-dau' },
        update: {},
        create: {
          title: 'Hướng dẫn học React cho người mới bắt đầu',
          slug: 'huong-dan-hoc-react-cho-nguoi-moi-bat-dau',
          excerpt: 'Bài viết hướng dẫn chi tiết về cách bắt đầu học React từ những kiến thức cơ bản nhất.',
          content: `
            <h2>React là gì?</h2>
            <p>React là một thư viện JavaScript được phát triển bởi Facebook để xây dựng giao diện người dùng, đặc biệt là cho các ứng dụng web.</p>
            
            <h3>Các khái niệm cơ bản:</h3>
            <h4>1. Components</h4>
            <p>Components là những khối xây dựng cơ bản của React. Mỗi component là một function hoặc class trả về JSX.</p>
            
            <pre><code>function Welcome(props) {
  return &lt;h1&gt;Hello, {props.name}&lt;/h1&gt;;
}</code></pre>
            
            <h4>2. JSX</h4>
            <p>JSX cho phép bạn viết HTML trong JavaScript.</p>
            
            <h4>3. Props và State</h4>
            <p>Props là cách truyền data giữa các components, State là data nội bộ của component.</p>
            
            <p>Hãy bắt đầu với một dự án nhỏ và từ từ học thêm! 🚀</p>
          `,
          featuredImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80',
          categoryId: categories[3].id,
          authorId: firstMember.id,
          status: 'published',
          publishedAt: new Date(Date.now() - 86400000), // 1 day ago
          views: 89,
          tags: JSON.stringify(['React', 'JavaScript', 'tutorial', 'frontend'])
        }
      }),
      prisma.post.upsert({
        where: { slug: 'workshop-nodejs-thang-9' },
        update: {},
        create: {
          title: 'Workshop Node.js - Tháng 9/2025',
          slug: 'workshop-nodejs-thang-9',
          excerpt: 'Thông báo về workshop Node.js sắp diễn ra tại CLB IT vào cuối tháng 9.',
          content: `
            <h2>Workshop Node.js - Building REST APIs</h2>
            <p><strong>Thời gian:</strong> 15h00 - 17h00, Thứ 7, 28/09/2025</p>
            <p><strong>Địa điểm:</strong> Phòng máy tính A101</p>
            
            <h3>Nội dung workshop:</h3>
            <ul>
              <li>Giới thiệu về Node.js và npm</li>
              <li>Xây dựng REST API với Express.js</li>
              <li>Kết nối với cơ sở dữ liệu MongoDB</li>
              <li>Authentication với JWT</li>
              <li>Testing và Deploy</li>
            </ul>
            
            <h3>Yêu cầu:</h3>
            <ul>
              <li>Có kiến thức cơ bản về JavaScript</li>
              <li>Mang theo laptop cá nhân</li>
              <li>Cài đặt Node.js và VS Code trước khi đến</li>
            </ul>
            
            <p><strong>Đăng ký:</strong> Liên hệ BTC qua Facebook page của CLB</p>
            <p>Số lượng có hạn, đăng ký sớm để không bỏ lỡ! 📝</p>
          `,
          featuredImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80',
          categoryId: categories[2].id,
          authorId: firstMember.id,
          status: 'published',
          publishedAt: new Date(Date.now() - 172800000), // 2 days ago
          views: 234,
          tags: JSON.stringify(['workshop', 'Node.js', 'API', 'backend'])
        }
      }),
      prisma.post.upsert({
        where: { slug: 'tips-debug-javascript-hieu-qua' },
        update: {},
        create: {
          title: 'Tips debug JavaScript hiệu quả',
          slug: 'tips-debug-javascript-hieu-qua',
          excerpt: 'Những mẹo hay giúp bạn debug JavaScript code nhanh chóng và hiệu quả hơn.',
          content: `
            <h2>Debug JavaScript như một pro!</h2>
            <p>Debug là một kỹ năng quan trọng mà mọi developer cần có. Dưới đây là những tips hữu ích:</p>
            
            <h3>1. Sử dụng console.log() một cách thông minh</h3>
            <pre><code>// Thay vì chỉ log giá trị
console.log(user);

// Hãy log với label
console.log('User data:', user);

// Hoặc dùng object shorthand
console.log({user, isLoggedIn, token});</code></pre>
            
            <h3>2. Debugger statement</h3>
            <pre><code>function calculateTotal(items) {
  let total = 0;
  debugger; // Code sẽ dừng ở đây khi dev tools mở
  for (let item of items) {
    total += item.price;
  }
  return total;
}</code></pre>
            
            <h3>3. Sử dụng console.table()</h3>
            <pre><code>const users = [
  {name: 'Alice', age: 25},
  {name: 'Bob', age: 30}
];
console.table(users); // Hiển thị dưới dạng bảng</code></pre>
            
            <h3>4. Network tab trong DevTools</h3>
            <p>Kiểm tra các API calls, response status, và timing.</p>
            
            <h3>5. Break on exceptions</h3>
            <p>Bật tính năng này để tự động dừng khi có lỗi xảy ra.</p>
            
            <p>Happy debugging! 🐛➡️✨</p>
          `,
          featuredImage: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1074&q=80',
          categoryId: categories[1].id,
          authorId: firstMember.id,
          status: 'published',
          publishedAt: new Date(Date.now() - 259200000), // 3 days ago
          views: 156,
          tags: JSON.stringify(['JavaScript', 'debug', 'tips', 'development'])
        }
      }),
      prisma.post.upsert({
        where: { slug: 'ket-qua-cuoc-thi-lap-trinh-2025' },
        update: {},
        create: {
          title: 'Kết quả cuộc thi lập trình 2025',
          slug: 'ket-qua-cuoc-thi-lap-trinh-2025',
          excerpt: 'Công bố kết quả và vinh danh các đội tham gia cuộc thi lập trình thường niên của CLB.',
          content: `
            <h2>🏆 Kết quả cuộc thi lập trình CLB IT 2025</h2>
            <p>Sau 2 tuần thi đấu căng thẳng, cuộc thi lập trình thường niên của CLB IT đã khép lại với nhiều thành tích ấn tượng!</p>
            
            <h3>🥇 Giải Nhất</h3>
            <p><strong>Team: CodeMasters</strong></p>
            <ul>
              <li>Nguyễn Văn A - Trưởng nhóm</li>
              <li>Trần Thị B</li>
              <li>Lê Văn C</li>
            </ul>
            <p><em>Dự án: Hệ thống quản lý thư viện thông minh với AI chatbot</em></p>
            
            <h3>🥈 Giải Nhì</h3>
            <p><strong>Team: ByteBuilders</strong></p>
            <ul>
              <li>Phạm Văn D - Trưởng nhóm</li>
              <li>Hoàng Thị E</li>
            </ul>
            <p><em>Dự án: App quản lý chi tiêu cá nhân với ML prediction</em></p>
            
            <h3>🥉 Giải Ba</h3>
            <p><strong>Team: AlgoWizards</strong></p>
            <ul>
              <li>Võ Văn F - Trưởng nhóm</li>
              <li>Đặng Thị G</li>
              <li>Bùi Văn H</li>
            </ul>
            <p><em>Dự án: Platform học lập trình interactive</em></p>
            
            <h3>🎯 Các giải thưởng khác:</h3>
            <ul>
              <li><strong>Best UI/UX:</strong> Team PixelPerfect</li>
              <li><strong>Most Creative:</strong> Team InnovatorsHub</li>
              <li><strong>Best Teamwork:</strong> Team SyncSquad</li>
            </ul>
            
            <p>Xin chúc mừng tất cả các đội đã tham gia! Hẹn gặp lại các bạn ở cuộc thi năm sau! 🎉</p>
          `,
          featuredImage: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1476&q=80',
          categoryId: categories[0].id,
          authorId: firstMember.id,
          status: 'published',
          publishedAt: new Date(Date.now() - 345600000), // 4 days ago
          views: 312,
          tags: JSON.stringify(['cuộc thi', 'kết quả', 'lập trình', 'CLB IT'])
        }
      }),
      prisma.post.upsert({
        where: { slug: 'gioi-thieu-git-va-github' },
        update: {},
        create: {
          title: 'Giới thiệu Git và GitHub cho newbie',
          slug: 'gioi-thieu-git-va-github',
          excerpt: 'Hướng dẫn sử dụng Git và GitHub từ cơ bản đến nâng cao dành cho người mới bắt đầu.',
          content: `
            <h2>Git và GitHub - Công cụ không thể thiếu của developer</h2>
            
            <h3>Git là gì?</h3>
            <p>Git là một hệ thống quản lý phiên bản phân tán (Version Control System) giúp theo dõi những thay đổi trong code.</p>
            
            <h3>GitHub là gì?</h3>
            <p>GitHub là một nền tảng lưu trữ code online sử dụng Git, nơi các developer có thể chia sẻ và cộng tác.</p>
            
            <h3>Các lệnh Git cơ bản:</h3>
            <pre><code># Khởi tạo repository
git init

# Thêm file vào staging area
git add .

# Commit changes
git commit -m "Your commit message"

# Xem trạng thái
git status

# Xem lịch sử commit
git log

# Tạo branch mới
git branch feature-name
git checkout feature-name

# Hoặc tạo và chuyển luôn
git checkout -b feature-name

# Merge branch
git checkout main
git merge feature-name</code></pre>
            
            <h3>Workflow cơ bản:</h3>
            <ol>
              <li>Clone repository về máy</li>
              <li>Tạo branch cho feature mới</li>
              <li>Code và commit thường xuyên</li>
              <li>Push branch lên GitHub</li>
              <li>Tạo Pull Request</li>
              <li>Review và merge</li>
            </ol>
            
            <h3>Tips hay:</h3>
            <ul>
              <li>Commit message nên ngắn gọn, rõ ràng</li>
              <li>Commit thường xuyên, đừng để quá nhiều changes</li>
              <li>Sử dụng .gitignore để loại bỏ file không cần thiết</li>
              <li>Học cách giải quyết conflict</li>
            </ul>
            
            <p>Hãy thực hành thường xuyên để thành thạo Git! 💪</p>
          `,
          featuredImage: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1488&q=80',
          categoryId: categories[3].id,
          authorId: firstMember.id,
          status: 'published',
          publishedAt: new Date(Date.now() - 432000000), // 5 days ago
          views: 198,
          tags: JSON.stringify(['Git', 'GitHub', 'version control', 'tutorial'])
        }
      })
    ]);

    console.log('✅ Posts created:', posts.length);
    console.log('🎉 Blog data seeding completed successfully!');

  } catch (error) {
    console.error('❌ Error seeding blog data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedBlogData();
