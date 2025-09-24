import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Members from './pages/Members';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import ArchivedEvents from './pages/ArchivedEvents';
import Attendance from './pages/Attendance';
import Funds from './pages/Funds';
import Notifications from './pages/Notifications';
import Reports from './pages/Reports';
import Documents from './pages/Documents';
import Profile from './pages/Profile';
import Forum from './pages/Forum';
import ForumPost from './pages/ForumPost';
import ForumAdmin from './components/ForumAdmin';
import Posts from './pages/Posts';
import PostDetail from './pages/PostDetail';
import AdminPosts from './pages/AdminPosts';
import CreatePost from './pages/CreatePost';
import EditPost from './pages/EditPost';
import NotFound from './pages/NotFound';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import { setAuthToken } from './services/api';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        setAuthToken(token);
        try {
          const response = await fetch('http://localhost:5001/api/auth/me', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          if (response.ok) {
            const userData = await response.json();
            // Đảm bảo có thông tin member
            if (!userData.member) {
              handleLogout();
              return;
            }
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
          } else {
            // Token không hợp lệ
            handleLogout();
          }
        } catch (error) {
          console.error('Error loading user:', error);
          handleLogout();
        }
      }
    };
    loadUser();
  }, [token]);

  const handleLogin = (user, token) => {
    console.log('HandleLogin called with token:', token?.substring(0, 20) + '...');
    setUser(user);
    setToken(token);
    localStorage.setItem('token', token);
    setAuthToken(token); // Thêm dòng này để set token cho axios
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuthToken(null);
  };

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <div className="flex flex-1">
          {user && (user.role === 'Admin' || user.role === 'BCN') && <Sidebar />}
          <main className={`flex-1 ${user && (user.role === 'Admin' || user.role === 'BCN') ? 'ml-64' : ''}`}>
            <Routes>
              <Route path="/" element={<Home user={user} onLogout={handleLogout} />} />
              <Route path="/login" element={<Login onLogin={handleLogin} />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<ProtectedRoute user={user}><Dashboard user={user} /></ProtectedRoute>} />
              <Route path="/members" element={<ProtectedRoute user={user}><Members /></ProtectedRoute>} />
              <Route path="/events" element={<Events />} />
              <Route path="/archived-events" element={
                <ProtectedRoute user={user} allowedRoles={['Admin', 'BCN', 'TruongBan']}>
                  <ArchivedEvents />
                </ProtectedRoute>
              } />
              <Route path="/events/:id" element={<EventDetail />} />
              <Route path="/attendance" element={<ProtectedRoute user={user}><Attendance /></ProtectedRoute>} />
              <Route path="/funds" element={<ProtectedRoute user={user}><Funds /></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute user={user}><Notifications /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute user={user}><Reports /></ProtectedRoute>} />
              <Route path="/documents" element={<Documents />} />
              <Route path="/forum" element={<Forum />} />
              <Route path="/forum/:id" element={<ForumPost />} />
              <Route path="/forum-admin" element={<ProtectedRoute user={user}><ForumAdmin /></ProtectedRoute>} />
              
              {/* Blog Routes */}
              <Route path="/posts" element={<Posts />} />
              <Route path="/posts/:slug" element={<PostDetail />} />
              
              {/* Admin Post Routes */}
              <Route path="/admin/posts" element={<ProtectedRoute user={user}><AdminPosts user={user} /></ProtectedRoute>} />
              <Route path="/admin/posts/create" element={<ProtectedRoute user={user}><CreatePost /></ProtectedRoute>} />
              <Route path="/admin/posts/edit/:id" element={<ProtectedRoute user={user}><EditPost /></ProtectedRoute>} />
              
              <Route path="/profile" element={<ProtectedRoute user={user}><Profile /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              theme: {
                primary: '#4aed88',
              },
            },
            error: {
              duration: 4000,
              theme: {
                primary: '#ff4b4b',
              },
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;
