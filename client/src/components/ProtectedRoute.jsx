import React from 'react';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ user, children, allowedRoles = ['Admin', 'BCN'] }) {
  if (!user) return <Navigate to="/login" />;
  
  // Nếu là Member, chuyển về trang Home
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }
  
  return children;
}
