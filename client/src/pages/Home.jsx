import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import PostCard from "../components/PostCard";
import { getFeaturedPosts } from "../services/api";

export default function Home({ user, onLogout }) {
  const [events, setEvents] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('home'); // Track active section
  const [showScrollIndicator, setShowScrollIndicator] = useState(true);

  useEffect(() => {
    // Fetch events
    const fetchEvents = async () => {
      try {
        const response = await api.get('/events');
        setEvents(response.data);
      } catch (error) {
        console.error('Error fetching events:', error);
      } finally {
        setLoading(false);
      }
    };
    
    // Fetch featured posts
    const fetchPosts = async () => {
      try {
        const response = await getFeaturedPosts(6);
        setPosts(response.data);
      } catch (error) {
        console.error('Error fetching posts:', error);
      } finally {
        setPostsLoading(false);
      }
    };
    
    fetchEvents();
    fetchPosts();

    // Hash navigation setup
    // Handle initial hash navigation when component mounts
    const hash = window.location.hash;
    // Only try to scroll if hash is a valid CSS selector (starting with '#' but not '#/')
    if (hash && hash.length > 1 && !hash.startsWith('#/')) {
      try {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      } catch (e) {
        console.error("Invalid selector:", hash);
      }
    }

    // Add smooth scrolling for all hash links
    const handleHashClick = (e) => {
      const hash = e.target.hash;
      if (hash && hash.length > 1 && !hash.startsWith('#/')) {
        e.preventDefault();
        try {
          const element = document.querySelector(hash);
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
            // Update URL without causing a scroll jump
            window.history.pushState(null, "", hash);
          }
        } catch (err) {
          console.error("Invalid selector in click handler:", hash);
        }
      }
    };

    document.addEventListener("click", handleHashClick);
    return () => document.removeEventListener("click", handleHashClick);
  }, []);

  // Smooth scroll function for arrow button
  const scrollToNextSection = () => {
    const eventsSection = document.querySelector('#events');
    if (eventsSection) {
      // Smooth scroll với offset để không bị che bởi sticky header
      const offsetTop = eventsSection.offsetTop - 80; // 80px offset cho header
      window.scrollTo({ 
        top: offsetTop,
        behavior: 'smooth'
      });
    }
  };

  // Auto-hide scroll indicator when user scrolls
  React.useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 100;
      setShowScrollIndicator(!scrolled);

      // Scroll spy - determine active section
      const sections = [
        { id: 'home', element: document.getElementById('home') },
        { id: 'about', element: document.getElementById('about') },
        { id: 'events', element: document.getElementById('events') },
        { id: 'posts', element: document.getElementById('posts') }
      ];
      
      const viewportHeight = window.innerHeight;
      const scrollTop = window.scrollY;
      const threshold = viewportHeight * 0.3; // 30% của viewport
      
      let activeSection = 'home'; // Default
      
      for (const section of sections) {
        if (section.element) {
          const rect = section.element.getBoundingClientRect();
          const elementTop = rect.top + scrollTop;
          const elementBottom = elementTop + rect.height;
          
          // Section được consider là active nếu:
          // 1. Top của section trong vùng threshold từ top của viewport
          // 2. Hoặc section đang chiếm phần lớn viewport
          if (rect.top <= threshold && rect.bottom >= threshold) {
            activeSection = section.id;
            break;
          }
        }
      }
      
      setActiveSection(activeSection);
    };

    const handleKeyDown = (e) => {
      // Space key or Arrow down key to scroll
      if (e.code === 'Space' || e.code === 'ArrowDown') {
        if (window.scrollY < 100) { // Only when at top
          e.preventDefault();
          scrollToNextSection();
        }
      }
    };

    // Initial check
    handleScroll();

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
  return (
    <div className="font-inter bg-gradient-to-br from-blue-50 via-white to-purple-50 text-gray-900 min-h-screen">
      {/* Header Navigation */}
      <header className="bg-white/80 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="h-12 w-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">💻</span>
              </div>
              <div>
                <div className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">CLB SV IT</div>
                <div className="text-sm text-gray-500">Trường Đại học Đà Lạt</div>
              </div>
            </div>
            <nav className="hidden md:flex space-x-6">
              <a 
                href="#home" 
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-sm ${
                  activeSection === 'home' 
                    ? 'text-blue-600 bg-gradient-to-r from-blue-100 to-purple-100' 
                    : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                Trang chủ
              </a>
              <a 
                href="#about" 
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeSection === 'about' 
                    ? 'text-blue-600 bg-gradient-to-r from-blue-100 to-purple-100' 
                    : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                Giới thiệu
              </a>
              <a 
                href="#events" 
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeSection === 'events' 
                    ? 'text-blue-600 bg-gradient-to-r from-blue-100 to-purple-100' 
                    : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                Sự kiện
              </a>
              <a 
                href="#posts" 
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeSection === 'posts' 
                    ? 'text-blue-600 bg-gradient-to-r from-blue-100 to-purple-100' 
                    : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                Bài viết
              </a>
              <Link to="/forum" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-blue-50">Diễn đàn</Link>
              <Link to="/documents" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-blue-50">Tài liệu</Link>
            </nav>
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">{user.name?.charAt(0)?.toUpperCase()}</span>
                    </div>
                    <span className="text-gray-700 font-medium">{user.name}</span>
                  </div>
                  {(user.role === 'Admin' || user.role === 'BCN' || user.role === 'TruongBan') && (
                    <Link 
                      to="/dashboard" 
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                    >
                      Dashboard
                    </Link>
                  )}
                  <button
                    onClick={onLogout}
                    className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <>
                  <Link to="/login" className="text-blue-600 hover:text-blue-700 text-sm font-medium px-3 py-2 rounded-lg hover:bg-blue-50 transition-all">
                    Đăng nhập
                  </Link>
                  <Link to="/register" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                    Gia nhập CLB
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
      
      {/* Hero section */}
      <div id="home" className="relative overflow-hidden">
        {/* Background gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 opacity-90"></div>
        
        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-white">
          <div className="mb-8">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full mx-auto mb-6 flex items-center justify-center shadow-2xl">
              <span className="text-3xl">💻</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Chào mừng đến với 
              <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                CLB IT DLU!
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto leading-relaxed">
              {user 
                ? `Xin chào ${user.name}! Cùng khám phá thế giới công nghệ đầy thú vị.` 
                : 'Nơi kết nối sinh viên yêu thích công nghệ - Học hỏi, chia sẻ và phát triển cùng nhau'}
            </p>
            
            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              {!user ? (
                <>
                  <Link
                    to="/register"
                    className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 flex items-center justify-center space-x-2"
                  >
                    <span>🚀</span>
                    <span>Tham gia ngay</span>
                  </Link>
                  <Link
                    to="/login"
                    className="bg-white/10 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-semibold text-lg border border-white/20 hover:bg-white/20 transition-all duration-300 flex items-center justify-center space-x-2"
                  >
                    <span>🔑</span>
                    <span>Đăng nhập</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/events"
                    className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 flex items-center justify-center space-x-2"
                  >
                    <span>📅</span>
                    <span>Xem sự kiện</span>
                  </Link>
                  <Link
                    to="/forum"
                    className="bg-white/10 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-semibold text-lg border border-white/20 hover:bg-white/20 transition-all duration-300 flex items-center justify-center space-x-2"
                  >
                    <span>💬</span>
                    <span>Tham gia thảo luận</span>
                  </Link>
                </>
              )}
            </div>

            {/* Stats section */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <div className="text-3xl font-bold text-yellow-300">100+</div>
                <div className="text-blue-100 text-sm">Thành viên</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <div className="text-3xl font-bold text-yellow-300">{events.length}</div>
                <div className="text-blue-100 text-sm">Sự kiện</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <div className="text-3xl font-bold text-yellow-300">50+</div>
                <div className="text-blue-100 text-sm">Dự án</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <div className="text-3xl font-bold text-yellow-300">24/7</div>
                <div className="text-blue-100 text-sm">Hỗ trợ</div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        {showScrollIndicator && (
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
            <div className="group flex flex-col items-center">
              {/* Pulse rings */}
              <div className="absolute inset-0 -m-2">
                <div className="absolute inset-0 rounded-full border border-white/20 animate-ping"></div>
                <div className="absolute inset-0 rounded-full border border-white/10 animate-ping" style={{animationDelay: '0.5s'}}></div>
              </div>
              
              <button 
                onClick={scrollToNextSection}
                className="relative text-white/70 hover:text-white transition-all duration-300 p-3 rounded-full hover:bg-white/10 backdrop-blur-sm border border-white/20 hover:border-white/40 animate-bounce hover:animate-none transform hover:scale-110 shadow-lg hover:shadow-xl z-10"
                aria-label="Cuộn xuống để xem thêm"
              >
                <svg className="w-6 h-6 group-hover:translate-y-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </button>
              
              <div className="text-white/50 text-xs text-center mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div>Xem thêm</div>
                <div className="text-[10px] text-white/30 mt-1">Space • ↓</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Events section */}
      <section id="events" className="py-16 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-black">
              🎉 Sự kiện sắp tới
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Tham gia các hoạt động thú vị và bổ ích của CLB IT
            </p>
          </div>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <div className="text-lg text-gray-700">Đang tải sự kiện...</div>
              </div>
            </div>
          ) : events.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {events.map(event => (
                <div key={event.id} 
                  className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-white/50 hover:border-blue-200 transform hover:-translate-y-2 overflow-hidden">
                  
                  {/* Event header with gradient */}
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
                    <h3 className="text-xl font-bold mb-2 line-clamp-2">{event.title}</h3>
                    <div className="flex items-center text-blue-100">
                      <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.414L11 9.586V6z" clipRule="evenodd"/>
                      </svg>
                      <span className="text-sm">
                        {new Date(event.startTime).toLocaleDateString('vi-VN', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Event content */}
                  <div className="p-6">
                    <p className="text-gray-600 mb-6 line-clamp-3 leading-relaxed">{event.description}</p>
                    
                    <div className="space-y-3 mb-6">
                      <div className="flex items-center text-sm text-gray-500">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                          <span>�</span>
                        </div>
                        <span className="font-medium">
                          {new Date(event.startTime).toLocaleTimeString('vi-VN', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                          <span>�</span>
                        </div>
                        <span className="font-medium">{event.location || 'Đang cập nhật'}</span>
                      </div>
                    </div>

                    {/* Event footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-xs text-gray-500 font-medium">Đang mở đăng ký</span>
                      </div>
                      <Link
                        to={`/events/${event.id}`}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex items-center space-x-1"
                      >
                        <span>Chi tiết</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white/50 backdrop-blur-sm rounded-2xl shadow-lg">
              <div className="text-6xl mb-4">📅</div>
              <div className="text-gray-500 text-xl mb-4">Chưa có sự kiện nào</div>
              <p className="text-gray-400 mb-6">Các sự kiện thú vị sẽ được cập nhật sớm!</p>
              {user && (user.role === 'Admin' || user.role === 'BCN' || user.role === 'TruongBan') && (
                <Link
                  to="/dashboard"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-medium"
                >
                  Tạo sự kiện mới
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Posts Section */}
      <section id="posts" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-black">
              📝 Bài viết nổi bật
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Khám phá những bài viết thú vị và bổ ích từ cộng đồng CLB IT
            </p>
          </div>
          
          {postsLoading ? (
            <div className="flex justify-center py-12">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                <div className="text-lg text-gray-700">Đang tải bài viết...</div>
              </div>
            </div>
          ) : posts.length > 0 ? (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {posts.map(post => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
              
              {/* View all button */}
              <div className="text-center">
                <Link
                  to="/posts"
                  className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  <span>Xem tất cả bài viết</span>
                  <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 bg-gray-50 rounded-2xl">
              <div className="text-6xl mb-4">📝</div>
              <div className="text-gray-500 text-xl mb-4">Chưa có bài viết nào</div>
              <p className="text-gray-400 mb-6">Các bài viết thú vị sẽ được cập nhật sớm!</p>
              {user && (user.role === 'Admin' || user.role === 'BCN' || user.role === 'TruongBan') && (
                <Link
                  to="/dashboard"
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-3 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-medium"
                >
                  Tạo bài viết mới
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Hero Section */}
      <section id="home" className="hero-gradient min-h-screen flex items-center justify-center px-6 py-24" style={{background: 'linear-gradient(135deg, rgba(99,102,241,0.1) 0%, rgba(168,85,247,0.1) 100%)'}}>
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-8">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-8">
              🎯 Đăng ký tham gia sự kiện mới nhất của CLB
              <span className="ml-2">→</span>
            </div>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-8">
            Câu lạc bộ
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> Sinh viên IT</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
            Nơi khơi dậy đam mê công nghệ, kết nối cộng đồng và phát triển kỹ năng chuyên môn. Cùng nhau xây dựng tương lai số cho thế hệ trẻ Việt Nam.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all transform hover:scale-105 shadow-lg">
              Gia nhập CLB ngay
            </button>
            <button className="border-2 border-gray-300 text-gray-700 hover:border-blue-600 hover:text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold transition-all">
              Tìm hiểu thêm →
            </button>
          </div>
        </div>
      </section>
      {/* Stats Section */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Những con số ấn tượng</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">CLB Sinh viên IT đã và đang phát triển mạnh mẽ với sự tham gia tích cực của các thành viên.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="stats-card rounded-2xl p-8 text-center bg-white/60 backdrop-blur border border-white/20">
              <div className="text-4xl font-bold text-blue-600 mb-2">200+</div>
              <div className="text-gray-600 font-medium">Thành viên hoạt động</div>
            </div>
            <div className="stats-card rounded-2xl p-8 text-center bg-white/60 backdrop-blur border border-white/20">
              <div className="text-4xl font-bold text-purple-600 mb-2">50+</div>
              <div className="text-gray-600 font-medium">Sự kiện đã tổ chức</div>
            </div>
            <div className="stats-card rounded-2xl p-8 text-center bg-white/60 backdrop-blur border border-white/20">
              <div className="text-4xl font-bold text-green-600 mb-2">30+</div>
              <div className="text-gray-600 font-medium">Dự án đã thực hiện</div>
            </div>
            <div className="stats-card rounded-2xl p-8 text-center bg-white/60 backdrop-blur border border-white/20">
              <div className="text-4xl font-bold text-orange-600 mb-2">5+</div>
              <div className="text-gray-600 font-medium">Năm hoạt động</div>
            </div>
          </div>
        </div>
      </section>
      {/* Features Section */}
      <section id="about" className="py-24 relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-100/20 via-transparent to-purple-100/20"></div>
        
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <div className="inline-flex items-center bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text font-semibold text-sm mb-6 tracking-wider uppercase">
              <span className="mr-2">✨</span>
              TẠI SAO CHỌN CLB SV IT?
            </div>
            <h3 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 text-transparent bg-clip-text mb-8 leading-tight">
              Phát triển toàn diện cùng cộng đồng IT
            </h3>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              CLB Sinh viên IT mang đến cho bạn môi trường học tập và phát triển lý tưởng với những hoạt động đa dạng và bổ ích.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="group p-8 bg-white/70 backdrop-blur-sm rounded-2xl border border-white/20 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300">
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg group-hover:shadow-blue-200 transition-shadow">
                  👥
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors">
                    Rèn luyện kỹ năng mềm
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    Phát triển kỹ năng giao tiếp, thuyết trình, làm việc nhóm và lãnh đạo thông qua các hoạt động thực tế.
                  </p>
                </div>
              </div>
            </div>

            <div className="group p-8 bg-white/70 backdrop-blur-sm rounded-2xl border border-white/20 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300">
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg group-hover:shadow-purple-200 transition-shadow">
                  💡
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-purple-600 transition-colors">
                    Nâng cao kỹ năng chuyên môn
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    Cập nhật kiến thức công nghệ mới, tham gia workshop, hackathon và các dự án thực tế.
                  </p>
                </div>
              </div>
            </div>

            <div className="group p-8 bg-white/70 backdrop-blur-sm rounded-2xl border border-white/20 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300">
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg group-hover:shadow-green-200 transition-shadow">
                  🤝
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-green-600 transition-colors">
                    Kết nối và giao lưu
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    Mở rộng mạng lưới quan hệ với sinh viên cùng chuyên ngành và các chuyên gia trong lĩnh vực IT.
                  </p>
                </div>
              </div>
            </div>

            <div className="group p-8 bg-white/70 backdrop-blur-sm rounded-2xl border border-white/20 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300">
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg group-hover:shadow-orange-200 transition-shadow">
                  🎉
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-orange-600 transition-colors">
                    Tạo kỷ niệm đẹp
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    Tham gia các hoạt động vui chơi, giải trí và tạo dựng những kỷ niệm đáng nhớ trong quá trình học tập.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-gradient-to-r from-gray-900 via-slate-900 to-gray-900 text-white relative overflow-hidden">
        {/* Background patterns */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-blue-900/10 via-transparent to-purple-900/10"></div>
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-grid-16"></div>
        
        <div className="relative max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
            {/* CLB Info */}
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-xl">IT</span>
                </div>
                <div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent">
                    CLB SV IT
                  </div>
                  <div className="text-gray-300 text-sm">Trường Đại học Đà Lạt</div>
                </div>
              </div>
              <p className="text-gray-300 leading-relaxed">
                Câu lạc bộ Sinh viên IT - Nơi khơi dậy đam mê công nghệ, kết nối cộng đồng và phát triển kỹ năng chuyên môn.
              </p>
              <div className="space-y-4 text-gray-300">
                <div className="flex items-center space-x-3 group hover:text-white transition-colors">
                  <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-blue-400 group-hover:bg-blue-500/20 transition-colors">
                    📍
                  </div>
                  <span>Toà nhà A25, Trường Đại học Đà Lạt</span>
                </div>
                <div className="flex items-center space-x-3 group hover:text-white transition-colors">
                  <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-green-400 group-hover:bg-green-500/20 transition-colors">
                    ✉️
                  </div>
                  <span>2212484@dlu.edu.vn</span>
                </div>
                <div className="flex items-center space-x-3 group hover:text-white transition-colors">
                  <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-yellow-400 group-hover:bg-yellow-500/20 transition-colors">
                    ☎️
                  </div>
                  <span>0123456789</span>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent">
                Điều hướng
              </h3>
              <ul className="space-y-4">
                {[
                  { name: 'Trang chủ', href: '#home' },
                  { name: 'Giới thiệu', href: '#about' },
                  { name: 'Sự kiện', href: '#events' },
                  { name: 'Bài viết', href: '/posts', isLink: true },
                  { name: 'Diễn đàn', href: '/forum', isLink: true },
                  { name: 'Tài liệu', href: '#documents' },
                  { name: 'Ứng tuyển', href: '#apply' }
                ].map((item, index) => (
                  <li key={index}>
                    {item.isLink ? (
                      <Link 
                        to={item.href} 
                        className="text-gray-300 hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center group"
                      >
                        <span className="mr-2 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                        {item.name}
                      </Link>
                    ) : (
                      <a 
                        href={item.href} 
                        className="text-gray-300 hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center group"
                      >
                        <span className="mr-2 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                        {item.name}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Activities */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent">
                Hoạt động CLB
              </h3>
              <div className="space-y-4">
                {[
                  { title: 'Rèn luyện kỹ năng mềm', icon: '🎯' },
                  { title: 'Nâng cao kỹ năng chuyên môn', icon: '🚀' },
                  { title: 'Kết nối, giao lưu', icon: '🤝' },
                  { title: 'Tạo kỷ niệm đẹp', icon: '✨' }
                ].map((activity, index) => (
                  <div key={index} className="flex items-center space-x-3 group">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg flex items-center justify-center group-hover:from-blue-500/40 group-hover:to-purple-500/40 transition-colors">
                      <span className="text-sm">{activity.icon}</span>
                    </div>
                    <span className="text-gray-300 group-hover:text-white transition-colors">
                      {activity.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom section */}
          <div className="border-t border-gray-700/50 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <p className="text-gray-400 text-center md:text-left">
                © 2025 CLB Sinh viên IT - Trường Đại học Đà Lạt. All rights reserved.
              </p>
              <div className="flex items-center space-x-2 text-gray-400">
                <span>Được phát triển với</span>
                <span className="text-red-400 animate-pulse">❤️</span>
                <span>bởi đội ngũ CLB SV IT</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
