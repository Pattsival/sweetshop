import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Profile() {
  const [customerData, setCustomerData] = useState({
    Cus_name: '',
    Cus_email: '',
    Cus_phone: '',
    Cus_house_no: '',
    Cus_street: '',
    Cus_subdistrict: '',
    Cus_district: '',
    Cus_province: '',
    Cus_zipcode: ''
  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');

   // ดึงข้อมูลลูกค้าเมื่อ component โหลด
  useEffect(() => {
    fetchCustomerData();
  }, []);

  const fetchCustomerData = async () => {
    try {
      // ตรวจสอบ customer ID ที่เก็บไว้
      const customerId = localStorage.getItem('customerId') || sessionStorage.getItem('customerId');
      
      console.log('Customer ID from storage:', customerId); // Debug line
      
      if (!customerId) {
        setMessage('กรุณาล็อคอินเพื่อดูข้อมูล');
        setLoading(false);
        return;
      }

     
      let response;
      try {
        response = await axios.get(`http://localhost:3000/api/customer/${customerId}`);
      } catch (err) {
      
        response = await axios.get(`http://localhost:5000/api/customer/${customerId}`);
      }
      
      console.log('API Response:', response.data); // Debug line
      setCustomerData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching customer data:', error);
      console.error('Error details:', error.response?.data);
      setMessage(`ไม่สามารถดึงข้อมูลได้: ${error.response?.data?.message || error.message}`);
      setLoading(false);
    }
  };

  // จัดการการเปลี่ยนแปลงข้อมูลในฟอร์ม
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCustomerData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // จัดการการอัปเดตข้อมูล
  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setMessage('');

    try {
      const customerId = localStorage.getItem('customerId') || sessionStorage.getItem('customerId');
      
      if (!customerId) {
        setMessage('ไม่พบข้อมูลการล็อคอิน');
        setUpdating(false);
        return;
      }
      
      // เตรียมข้อมูลสำหรับอัปเดต
      const updateData = { ...customerData };
      delete updateData.Cus_id; // ไม่ให้อัปเดต ID
      delete updateData.Cus_password; // ไม่ส่ง password เดิม
      
      // ถ้ามีรหัสผ่านใหม่ ให้ใส่ลงไป
      if (customerData.new_password && customerData.new_password.trim() !== '') {
        updateData.Cus_password = customerData.new_password;
      }
      delete updateData.new_password; // ลบฟิลด์ช่วยออก
      
      // ลบฟิลด์ที่เป็น undefined หรือ null
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined || updateData[key] === null) {
          delete updateData[key];
        }
      });
      
      console.log('Update data:', updateData); // Debug line
      
      let response;
      try {
        response = await axios.put(`http://localhost:3000/api/customer/${customerId}`, updateData);
      } catch (err) {
        response = await axios.put(`http://localhost:5000/api/customer/${customerId}`, updateData);
      }
      
      setMessage('อัปเดตข้อมูลเรียบร้อยแล้ว');
      setCustomerData(response.data);
    } catch (error) {
      console.error('Error updating customer data:', error);
      setMessage(error.response?.data?.message || 'เกิดข้อผิดพลาดในการอัปเดต');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <div>กำลังโหลดข้อมูล...</div>;
  }

  return (
    <div>
      <h2 className="mb-4">บัญชีของฉัน</h2>
      
      {message && (
        <div className={`alert ${message.includes('เรียบร้อย') ? 'alert-success' : 'alert-danger'} mb-3`}>
          {message}
        </div>
      )}

      <form className="row g-3" onSubmit={handleSubmit}>
        <div className="col-md-6">
          <label className="form-label">ชื่อผู้ใช้</label>
          <input 
            name="Cus_name"
            className="form-control" 
            value={customerData.Cus_name}
            onChange={handleInputChange}
            required 
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">ถนน</label>
          <input 
            name="Cus_street"
            className="form-control" 
            value={customerData.Cus_street || ''}
            onChange={handleInputChange}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">เบอร์โทรศัพท์</label>
          <input 
            name="Cus_phone"
            className="form-control" 
            value={customerData.Cus_phone}
            onChange={handleInputChange}
            required 
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">ตำบล/แขวง</label>
          <input 
            name="Cus_subdistrict"
            className="form-control" 
            value={customerData.Cus_subdistrict || ''}
            onChange={handleInputChange}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Email</label>
          <input 
            name="Cus_email"
            type="email"
            className="form-control" 
            value={customerData.Cus_email}
            onChange={handleInputChange}
            required 
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">บ้านเลขที่</label>
          <input 
            name="Cus_house_no"
            className="form-control" 
            value={customerData.Cus_house_no || ''}
            onChange={handleInputChange}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">จังหวัด</label>
          <input 
            name="Cus_province"
            className="form-control" 
            value={customerData.Cus_province || ''}
            onChange={handleInputChange}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">อำเภอ</label>
          <input 
            name="Cus_district"
            className="form-control" 
            value={customerData.Cus_district || ''}
            onChange={handleInputChange}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">รหัสไปรษณีย์</label>
          <input 
            name="Cus_zipcode"
            className="form-control" 
            value={customerData.Cus_zipcode || ''}
            onChange={handleInputChange}
          />
        </div>
        
        {/* เพิ่มฟิลด์รหัสผ่านใหม่ (ถ้าต้องการเปลี่ยน) */}
        <div className="col-md-6">
          <label className="form-label">รหัสผ่านใหม่ (เว้นว่างถ้าไม่ต้องการเปลี่ยน)</label>
          <input 
            name="new_password"
            type="password"
            className="form-control" 
            placeholder="รหัสผ่านใหม่"
            onChange={(e) => {
              // เก็บรหัสผ่านใหม่ใน state แยก
              setCustomerData(prev => ({
                ...prev,
                new_password: e.target.value
              }));
            }}
          />
        </div>
        <div className="col-12">
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={updating}
          >
            {updating ? 'กำลังอัปเดต...' : 'อัปเดตข้อมูล'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Profile;