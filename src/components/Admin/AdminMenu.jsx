import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './AdminMenu.css';

function AdminMenu() {
  const location = useLocation();

  const menuItems = [
    { path: '/admin', label: 'จัดการรายการสินค้า' },
    { path: '/admin/customer', label: 'จัดการบัญชีลูกค้า' },
    { path: '/admin/promotion', label: 'จัดการโปรโมชั่น' },
    { path: '/admin/report', label: 'รายงานการขาย' },
  ];

  return (
    <div className="container py-4">
      <div className="d-flex gap-2 mb-4 top-menu">
        {menuItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={`btn ${location.pathname === item.path ? 'btn-primary' : ''}`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export default AdminMenu;
