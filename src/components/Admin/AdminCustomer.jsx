import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Admin.css';

// AdminMenu Component
function AdminMenu() {
  return (
    <div className="container py-4">
      <div className="d-flex gap-2 mb-4 top-menu">
        <Link to="/admin" className="btn">จัดการรายการสินค้า</Link>
        <Link to="/admin/customer" className="btn btn-primary">จัดการบัญชีลูกค้า</Link>
        <Link to="/admin/promotion" className="btn">จัดการโปรโมชั่น</Link>
        <Link to="/admin/report" className="btn">รายงานการขาย</Link>
      </div>
    </div>
  );
}

function AdminCustomer() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // ดึงข้อมูลลูกค้าทั้งหมด
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/customer', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch customers');
      }

      const data = await response.json();
      setCustomers(data);
      setError('');
    } catch (err) {
      setError('ไม่สามารถดึงข้อมูลลูกค้าได้');
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  // โหลดข้อมูลเมื่อ component mount
  useEffect(() => {
    fetchCustomers();
  }, []);

  // ลบลูกค้า
  const handleDeleteCustomer = async (customerId) => {
    const confirmDelete = window.confirm('ต้องการลบลูกค้าคนนี้ใช่หรือไม่?');
    if (!confirmDelete) return;

    try {
      const response = await fetch(`http://localhost:5000/api/customer/${customerId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete customer');
      }

      // อัปเดต UI โดยลบลูกค้าออกจาก state
      setCustomers(customers.filter(c => c.Cus_id !== customerId));
      alert('ลบลูกค้าสำเร็จ!');
    } catch (err) {
      alert(`เกิดข้อผิดพลาด: ${err.message}`);
    }
  };

  // กรองลูกค้าตามคำค้นหา
  const filteredCustomers = customers.filter(customer =>
    customer.Cus_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.Cus_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.Cus_phone.includes(searchTerm) ||
    customer.Cus_id.toString().includes(searchTerm)
  );

  if (loading) {
    return (
      <div>
        <AdminMenu />
        <div className="container py-5">
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">กำลังโหลดข้อมูลลูกค้า...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AdminMenu />

      <div className="container py-5">
        <h2 className="mb-4">👥 การจัดการบัญชีลูกค้า (Admin)</h2>
        
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {/* ช่องค้นหา */}
        <div className="card p-3 mb-4 shadow-sm">
          <div className="row">
            <div className="col-md-6">
              <input
                type="text"
                placeholder="ค้นหาด้วย ชื่อ, อีเมล, เบอร์โทร หรือ ID..."
                className="form-control"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <button 
                className="btn btn-outline-secondary"
                onClick={fetchCustomers}
              >
                🔄 รีเฟรช
              </button>
            </div>
          </div>
        </div>

        {/* รายการลูกค้า */}
        <div className="card p-3 shadow-sm">
          <h5 className="mb-3">รายการลูกค้า ({filteredCustomers.length} คน)</h5>
          
          {filteredCustomers.length === 0 && !loading && (
            <div className="text-center py-4">
              <p>ไม่พบข้อมูลลูกค้า</p>
            </div>
          )}

          <div className="row">
            {filteredCustomers.map(customer => (
              <div key={customer.Cus_id} className="col-md-6 col-lg-4 mb-3">
                <div className="card border h-100">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h6 className="card-title mb-0">{customer.Cus_name}</h6>
                      <span className={`badge ${customer.role === 'admin' ? 'bg-danger' : 'bg-success'}`}>
                        {customer.role}
                      </span>
                    </div>
                    
                    <p className="card-text small mb-1">
                      <strong>ID:</strong> {customer.Cus_id}
                    </p>
                    <p className="card-text small mb-1">
                      <strong>📧 อีเมล:</strong> {customer.Cus_email}
                    </p>
                    <p className="card-text small mb-2">
                      <strong>📞 โทร:</strong> {customer.Cus_phone}
                    </p>

                    {/* ที่อยู่ */}
                    {(customer.Cus_house_no || customer.Cus_street || customer.Cus_subdistrict) && (
                      <div className="mb-2">
                        <small className="text-muted">
                          <strong>🏠 ที่อยู่:</strong><br />
                          {customer.Cus_house_no && `${customer.Cus_house_no} `}
                          {customer.Cus_street && `${customer.Cus_street} `}
                          {customer.Cus_subdistrict && `${customer.Cus_subdistrict} `}
                          {customer.Cus_district && `${customer.Cus_district} `}
                          {customer.Cus_province && `${customer.Cus_province} `}
                          {customer.Cus_zipcode && customer.Cus_zipcode}
                        </small>
                      </div>
                    )}

                    <div className="d-flex gap-2">
                      <Link
                        to={`/admin/customer/edit?id=${customer.Cus_id}`}
                        className="btn btn-outline-primary btn-sm flex-grow-1"
                      >
                        ✏️ แก้ไข
                      </Link>
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDeleteCustomer(customer.Cus_id)}
                        disabled={customer.role === 'admin'} // ป้องกันการลบ admin
                      >
                        🗑️ ลบ
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* สถิติ */}
        <div className="row mt-4">
          <div className="col-md-3">
            <div className="card bg-primary text-white text-center">
              <div className="card-body">
                <h4>{customers.length}</h4>
                <p className="mb-0">ลูกค้าทั้งหมด</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-success text-white text-center">
              <div className="card-body">
                <h4>{customers.filter(c => c.role === 'user').length}</h4>
                <p className="mb-0">ลูกค้าทั่วไป</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-danger text-white text-center">
              <div className="card-body">
                <h4>{customers.filter(c => c.role === 'admin').length}</h4>
                <p className="mb-0">ผู้ดูแลระบบ</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-info text-white text-center">
              <div className="card-body">
                <h4>{filteredCustomers.length}</h4>
                <p className="mb-0">ผลการค้นหา</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminCustomer;