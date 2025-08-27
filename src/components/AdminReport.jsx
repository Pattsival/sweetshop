import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './AdminReport.css';

function AdminReport() {
  const [activeReport, setActiveReport] = useState(1);

  return (
    <div className="container py-4">
      {/* ปุ่มเมนูด้านบน */}
      <div className="d-flex gap-2 mb-4 top-menu">
        <Link to="/admin" className="btn">จัดการรายการสินค้า</Link>
        <Link to="/admin/customer" className="btn">จัดการบัญชีลูกค้า</Link>
        <Link to="/admin/promotion" className="btn">จัดการโปรโมชั่น</Link>
        <Link to="/admin/report" className="btn btn-primary">รายงานการขาย</Link>
      </div>

      {/* หัวข้อ */}
      <h2 className="mb-3">รายงานการขาย</h2>
      <hr />

      {/* ปุ่มเลือกแท็บรายงาน */}
      <div className="d-flex gap-2 mb-4 report-tabs">
        {[1, 2, 3, 4].map(num => (
          <button
            key={num}
            className={`btn ${activeReport === num ? 'btn-primary' : ''}`}
            onClick={() => setActiveReport(num)}
          >
            รายงาน {num}
          </button>
        ))}
      </div>

      {/* พื้นที่ Dashboard */}
      <div className="d-flex gap-3 mb-4">
        <div className="dashboard-box">DASHBOARD</div>
        <div className="dashboard-box">DASHBOARD</div>
      </div>

      {/* ปุ่มพิมพ์ */}
      <div className="text-end">
        <button className="print-btn">พิมพ์รายงาน</button>
      </div>
    </div>
  );
}

export default AdminReport;
