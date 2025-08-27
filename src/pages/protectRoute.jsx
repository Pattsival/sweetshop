import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, requireRole = null }) {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // ตรวจสอบว่าเข้าสู่ระบบแล้วหรือไม่
  if (!token) {
    return <Navigate to="/signin" replace />;
  }

  // ตรวจสอบ role ถ้ามีการกำหนด
  if (requireRole) {
    if (requireRole === 'admin' && user.role !== 'admin' && user.userType !== 'admin') {
      return <Navigate to="/home" replace />;
    }
    if (requireRole === 'user' && (user.role === 'admin' || user.userType === 'admin')) {
      return <Navigate to="/admin" replace />;
    }
  }

  return children;
}

export default ProtectedRoute;