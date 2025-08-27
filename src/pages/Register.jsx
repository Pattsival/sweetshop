import React, { useState } from 'react';
import axios from 'axios';
 
function Register() {
  const [formData, setFormData] = useState({
    Cus_name: '',
    Cus_email: '',
    Cus_phone: '',
    Cus_password: '',
    confirmPassword: ''
  });
 
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
 
    if (formData.Cus_password !== formData.confirmPassword) {
      alert('รหัสผ่านไม่ตรงกัน');
      return;
    }
 
    try {
      const res = await axios.post('http://localhost:5000/api/customer/create', {
        Cus_name: formData.Cus_name,
        Cus_email: formData.Cus_email,
        Cus_phone: formData.Cus_phone,
        Cus_password: formData.Cus_password
      });
 
      alert('สมัครสมาชิกสำเร็จ!');
      console.log(res.data);
 
      // เคลียร์ฟอร์ม
      setFormData({
        Cus_name: '',
        Cus_email: '',
        Cus_phone: '',
        Cus_password: '',
        confirmPassword: ''
      });
    } catch (err) {
      alert(err.response?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };
 
  return (
<div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
<div className="card p-4" style={{ maxWidth: '400px', width: '100%' }}>
<h3 className="text-center mb-4">Register</h3>
 
        <form onSubmit={handleSubmit}>
<div className="mb-3">
<label className="form-label">ชื่อ-สกุล</label>
<input
              type="text"
              className="form-control"
              placeholder="ชื่อ-สกุล"
              name="Cus_name"
              value={formData.Cus_name}
              onChange={handleChange}
            />
</div>
 
          <div className="mb-3">
<label className="form-label">Email</label>
<input
              type="email"
              className="form-control"
              placeholder="Email"
              name="Cus_email"
              value={formData.Cus_email}
              onChange={handleChange}
            />
</div>
 
          <div className="mb-3">
<label className="form-label">เบอร์โทรศัพท์</label>
<input
              type="tel"
              className="form-control"
              placeholder="เบอร์โทรศัพท์"
              name="Cus_phone"
              value={formData.Cus_phone}
              onChange={handleChange}
            />
</div>
 
          <div className="mb-3">
<label className="form-label">Password</label>
<input
              type="password"
              className="form-control"
              placeholder="Password"
              name="Cus_password"
              value={formData.Cus_password}
              onChange={handleChange}
            />
</div>
 
          <div className="mb-3">
<label className="form-label">Confirm Password</label>
<input
              type="password"
              className="form-control"
              placeholder="Confirm Password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
            />
</div>
 
          <button type="submit" className="btn btn-primary w-100 mb-2">Register</button>
</form>
</div>
</div>
  );
}
 
export default Register;