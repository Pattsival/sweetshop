import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Payment() {
  const [paymentProof, setPaymentProof] = useState(null);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setPaymentProof(file);
  };

  const handleSave = () => {
    if (!paymentProof) {
      alert('กรุณาอัปโหลดหลักฐานการชำระเงินก่อน!');
      return;
    }

    // ตัวอย่างส่งไฟล์ไป backend
    console.log('หลักฐาน:', paymentProof);
    alert('บันทึกสำเร็จ!');

    // ✅ ไปหน้าใบเสร็จ
    navigate('/receipt');
  };

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">ชำระเงิน</h2>

      <div className="row">
        {/* กล่อง QR + อัปโหลด */}
        <div className="col-md-8 mb-4">
          <div className="p-4 bg-light rounded shadow-sm">
            <h5 className="mb-3">ชำระเงิน</h5>
            <div className="text-center mb-3">
              <img
                src="/images/คิวอา.jpg"
                alt="QR Code ชำระเงิน"
                style={{
                  width: '250px',
                  height: '250px',
                  objectFit: 'contain',
                  border: '1px solid #ddd',
                  borderRadius: '8px'
                }}
              />
            </div>

            <div className="mb-3 text-center">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="form-control mb-2"
              />
              {paymentProof && <p>ไฟล์: {paymentProof.name}</p>}
            </div>

            <div className="text-center">
              <button className="btn btn-primary" onClick={handleSave}>
                บันทึก →
              </button>
            </div>
          </div>
        </div>

        {/* สรุป + ที่อยู่ */}
        <div className="col-md-4">
          <div className="card mb-3 p-3">
            <h5>สรุปรายการ</h5>
            <div className="mb-2 d-flex justify-content-between">
              <span>ราคารวมสินค้า</span>
              <span>250 THB</span>
            </div>
            <div className="mb-2 d-flex justify-content-between">
              <span>ส่วนลด</span>
              <span>-10 THB</span>
            </div>
            <div className="mb-2 d-flex justify-content-between">
              <span>ค่าจัดส่ง</span>
              <span>30 THB</span>
            </div>
            <hr />
            <div className="mb-3 d-flex justify-content-between fw-bold">
              <span>สรุปราคา</span>
              <span>270 THB</span>
            </div>
            <button className="btn btn-primary w-100">ชำระเงิน →</button>
          </div>

          <div className="card p-3">
            <h5>ที่อยู่การจัดส่ง</h5>
            <textarea
              className="form-control mb-2"
              rows="3"
              placeholder="รายละเอียดที่อยู่"
            />
            <button className="btn btn-primary w-100">บันทึก →</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Payment;
