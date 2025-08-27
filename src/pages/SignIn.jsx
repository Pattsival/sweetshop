import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

function SignIn() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email: formData.email,
        password: formData.password
      });

      const { token, user } = response.data;
      
      // เก็บ token และข้อมูล user ใน localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // เก็บ customer ID สำหรับใช้ใน Profile component
      if (user.Cus_id) {
        localStorage.setItem('customerId', user.Cus_id.toString());
      } else if (user.id) {
        localStorage.setItem('customerId', user.id.toString());
      }
      
      // Debug: ตรวจสอบข้อมูลที่เก็บ
      console.log('User data from login:', user);
      console.log('Saved customer ID:', localStorage.getItem('customerId'));

      // นำทางตาม role
      if (user.role === 'admin' || user.userType === 'admin') {
        navigate('/admin');
      } else {
        navigate('/home');
      }

      alert('เข้าสู่ระบบสำเร็จ!');

    } catch (error) {
      console.error('Login error:', error);
      alert(error.response?.data?.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <div className="card p-4" style={{ maxWidth: '400px', width: '100%' }}>
        <h3 className="text-center mb-4">Please Sign In</h3>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email</label>
            <input 
              type="email" 
              className="form-control" 
              id="email" 
              name="email"
              placeholder="Email" 
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input 
              type="password" 
              className="form-control" 
              id="password" 
              name="password"
              placeholder="Password" 
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3 form-check">
            <input type="checkbox" className="form-check-input" id="remember" />
            <label className="form-check-label" htmlFor="remember">Remember me</label>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary w-100 mb-2"
            disabled={loading}
          >
            {loading ? 'กำลังเข้าสู่ระบบ...' : 'Sign In'}
          </button>

          {/* ลิงก์ Register */}
          <div className="text-center">
            <Link to="/register" className="text-decoration-none">Register</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SignIn;