import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

function AdminCustomerEdit() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const customerId = searchParams.get('id');
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  
  const [customerData, setCustomerData] = useState({
    Cus_name: '',
    Cus_email: '',
    Cus_phone: '',
    Cus_house_no: '',
    Cus_street: '',
    Cus_subdistrict: '',
    Cus_district: '',
    Cus_province: '',
    Cus_zipcode: '',
    role: 'user',
    Cus_password: '' // เฉพาะตอนเปลี่ยนรหัสผ่าน
  });

  // ดึงข้อมูลลูกค้าตาม ID
  const fetchCustomer = async () => {
    if (!customerId) {
      setError('ไม่พบ ID ลูกค้า');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/customer/${customerId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('ไม่สามารถดึงข้อมูลลูกค้าได้');
      }

      const data = await response.json();
      setCustomerData({
        ...data,
        Cus_password: '' // ไม่แสดงรหัสผ่านเดิม
      });
      setError('');
    } catch (err) {
      setError(err.message);
      console.error('Error fetching customer:', err);
    } finally {
      setLoading(false);
    }
  };

  // โหลดข้อมูลเมื่อ component mount
  useEffect(() => {
    fetchCustomer();
  }, [customerId]);

  // จัดการการเปลี่ยนแปลงข้อมูล
  const handleInputChange = (field, value) => {
    setCustomerData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // บันทึกข้อมูล
  const handleSave = async () => {
    if (!customerData.Cus_name || !customerData.Cus_email || !customerData.Cus_phone) {
      alert('กรุณากรอกข้อมูลที่จำเป็น (ชื่อ, อีเมล, เบอร์โทร)');
      return;
    }

    try {
      setSaving(true);
      
      // เตรียมข้อมูลที่จะส่ง (ไม่ส่งรหัสผ่านถ้าไม่ได้เปลี่ยน)
      const updateData = { ...customerData };
      if (!updateData.Cus_password) {
        delete updateData.Cus_password;
      }

      console.log('Sending update data:', updateData);

      const response = await fetch(`http://localhost:5000/api/customer/${customerId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'ไม่สามารถอัปเดตข้อมูลได้');
      }

      const updatedCustomer = await response.json();
      console.log('Updated customer:', updatedCustomer);
      
      alert('อัปเดตข้อมูลลูกค้าสำเร็จ!');
      navigate('/admin/customer'); // กลับไปหน้ารายชื่อลูกค้า
    } catch (err) {
      console.error('Error updating customer:', err);
      alert(`เกิดข้อผิดพลาด: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">กำลังโหลดข้อมูลลูกค้า...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <button 
          className="btn btn-secondary"
          onClick={() => navigate('/admin/customer')}
        >
          กลับไปหน้ารายชื่อลูกค้า
        </button>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">✏️ แก้ไขข้อมูลลูกค้า</h2>
        <div>
          <span className="badge bg-secondary me-2">ID: {customerId}</span>
          <span className={`badge ${customerData.role === 'admin' ? 'bg-danger' : 'bg-success'}`}>
            {customerData.role}
          </span>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="row">
            {/* ข้อมูลส่วนตัว */}
            <div className="col-md-6 mb-3">
              <label className="form-label">ชื่อผู้ใช้ <span className="text-danger">*</span></label>
              <input 
                className="form-control" 
                value={customerData.Cus_name}
                onChange={(e) => handleInputChange('Cus_name', e.target.value)}
                placeholder="กรอกชื่อผู้ใช้"
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">อีเมล <span className="text-danger">*</span></label>
              <input 
                className="form-control" 
                type="email"
                value={customerData.Cus_email}
                onChange={(e) => handleInputChange('Cus_email', e.target.value)}
                placeholder="กรอกอีเมล"
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">เบอร์โทรศัพท์ <span className="text-danger">*</span></label>
              <input 
                className="form-control" 
                value={customerData.Cus_phone}
                onChange={(e) => handleInputChange('Cus_phone', e.target.value)}
                placeholder="กรอกเบอร์โทรศัพท์"
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">รหัสผ่านใหม่ (เว้นว่างหากไม่ต้องการเปลี่ยน)</label>
              <input 
                className="form-control" 
                type="password"
                value={customerData.Cus_password}
                onChange={(e) => handleInputChange('Cus_password', e.target.value)}
                placeholder="กรอกรหัสผ่านใหม่"
              />
            </div>

            {/* สิทธิ์การใช้งาน */}
            <div className="col-md-6 mb-3">
              <label className="form-label">สิทธิ์การใช้งาน</label>
              <select 
                className="form-select"
                value={customerData.role}
                onChange={(e) => handleInputChange('role', e.target.value)}
              >
                <option value="user">ลูกค้าทั่วไป</option>
                <option value="admin">ผู้ดูแลระบบ</option>
              </select>
            </div>

            {/* ที่อยู่ */}
            <div className="col-12 mb-3">
              <hr />
              <h5>📍 ที่อยู่</h5>
            </div>

            <div className="col-md-4 mb-3">
              <label className="form-label">บ้านเลขที่</label>
              <input 
                className="form-control" 
                value={customerData.Cus_house_no || ''}
                onChange={(e) => handleInputChange('Cus_house_no', e.target.value)}
                placeholder="กรอกบ้านเลขที่"
              />
            </div>

            <div className="col-md-8 mb-3">
              <label className="form-label">ถนน</label>
              <input 
                className="form-control" 
                value={customerData.Cus_street || ''}
                onChange={(e) => handleInputChange('Cus_street', e.target.value)}
                placeholder="กรอกชื่อถนน"
              />
            </div>

            <div className="col-md-4 mb-3">
              <label className="form-label">ตำบล/แขวง</label>
              <input 
                className="form-control" 
                value={customerData.Cus_subdistrict || ''}
                onChange={(e) => handleInputChange('Cus_subdistrict', e.target.value)}
                placeholder="กรอกตำบล/แขวง"
              />
            </div>

            <div className="col-md-4 mb-3">
              <label className="form-label">อำเภอ/เขต</label>
              <input 
                className="form-control" 
                value={customerData.Cus_district || ''}
                onChange={(e) => handleInputChange('Cus_district', e.target.value)}
                placeholder="กรอกอำเภอ/เขต"
              />
            </div>

            <div className="col-md-2 mb-3">
              <label className="form-label">จังหวัด</label>
              <input 
                className="form-control" 
                value={customerData.Cus_province || ''}
                onChange={(e) => handleInputChange('Cus_province', e.target.value)}
                placeholder="กรอกจังหวัด"
              />
            </div>

            <div className="col-md-2 mb-3">
              <label className="form-label">รหัสไปรษณีย์</label>
              <input 
                className="form-control" 
                value={customerData.Cus_zipcode || ''}
                onChange={(e) => handleInputChange('Cus_zipcode', e.target.value)}
                placeholder="กรอกรหัสไปรษณีย์"
              />
            </div>
          </div>

          {/* ปุ่มควบคุม */}
          <div className="d-flex justify-content-between mt-4">
            <button 
              className="btn btn-secondary"
              onClick={() => navigate('/admin/customer')}
              disabled={saving}
            >
              🔙 กลับ
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  กำลังบันทึก...
                </>
              ) : (
                '💾 อัปเดตข้อมูล'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminCustomerEdit;