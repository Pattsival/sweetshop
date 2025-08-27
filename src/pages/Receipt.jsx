import React from 'react';
import { useNavigate } from 'react-router-dom';

function Receipt() {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/');
  };

  const handleDownload = () => {
    window.print();
  };

  // ข้อมูลขนมจริง
  const items = [
    { id: 1, name: 'ทองหยิบ', qty: 1, unit: 'ชิ้น', price: 50 },
    { id: 2, name: 'ขนมพระพาย', qty: 2, unit: 'ชิ้น', price: 60 },
    { id: 3, name: 'สาคูไส้หมู', qty: 1, unit: 'ชิ้น', price: 70 },
    { id: 4, name: 'บัวลอยเสียบไม้', qty: 1, unit: 'ชิ้น', price: 70 },
  ];

  const subtotal = items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const shipping = 30;
  const total = subtotal + shipping;

  return (
    <div className="container py-5">
      {/* ปุ่มบน */}
      <div className="d-flex justify-content-end mb-3">
        <button className="btn btn-success me-2" onClick={handleDownload}>
          ดาวน์โหลด
        </button>
        <button className="btn btn-secondary" onClick={handleBack}>
          กลับ
        </button>
      </div>

      {/* ใบเสร็จ */}
      <div className="p-4 bg-light border rounded">
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h5>ร้าน ราชาขนมหวาน (สำนักงานใหญ่)</h5>
            <p className="mb-0">123 หมู่ 4 ต.บ้านห่อหมกฮวก อ.เมือง จ.ลำปาง 52000</p>
            <p className="mb-0">โทร. 0912345678 อีเมล sweet@gmail.com</p>
          </div>
          <div className="text-end">
            <h3 className="text-primary mb-1">ใบเสร็จรับเงิน</h3>
            <p className="mb-0">เลขที่ RC20250001</p>
            <p className="mb-0">วันที่ 31/07/2025</p>
          </div>
        </div>

        <div className="mb-4">
          <h6>ลูกค้า</h6>
          <p className="mb-0">คุณดารุพร</p>
          <p className="mb-0">123 หมู่บ้านพี่เปรม เขตลาดพร้าว กรุงเทพฯ 12345</p>
          <p className="mb-0">โทร. 0891234567</p>
        </div>

        <table className="table table-bordered">
          <thead className="table-light">
            <tr>
              <th>ลำดับ</th>
              <th>รายการ</th>
              <th>จำนวน</th>
              <th>หน่วย</th>
              <th>ราคาต่อหน่วย</th>
              <th>จำนวนเงิน</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={item.id}>
                <td>{idx + 1}</td>
                <td>{item.name}</td>
                <td>{item.qty}</td>
                <td>{item.unit}</td>
                <td>{item.price.toFixed(2)}</td>
                <td>{(item.qty * item.price).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="d-flex justify-content-end">
          <table>
            <tbody>
              <tr>
                <td className="pe-3">ราคารวมสินค้า</td>
                <td>{subtotal.toFixed(2)} บาท</td>
              </tr>
              <tr>
                <td className="pe-3">ค่าจัดส่ง</td>
                <td>{shipping.toFixed(2)} บาท</td>
              </tr>
              <tr>
                <td className="pe-3 fw-bold">สรุปราคา</td>
                <td className="fw-bold">{total.toFixed(2)} บาท</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Receipt;
