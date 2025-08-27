import React from 'react';
import { useNavigate } from 'react-router-dom';

function LogoutButton() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // ลบข้อมูลจาก localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // นำทางไปหน้า signin
    navigate('/signin');
    
    alert('ออกจากระบบเรียบร้อย');
  };

  return (
    <button className="btn btn-danger" onClick={handleLogout}>
      ออกจากระบบ
    </button>
  );
}

export default LogoutButton;