import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="container py-5">
      {/* คำต้อนรับ */}
      <div className="text-center p-4 mb-4 bg-light rounded shadow-sm">
        <h2>บ้านขนมยางสูง</h2>
        <p className="text-muted">ขนมไทยตามฤดู สดใหม่ อร่อยทุกคำ</p>
      </div>

      {/* ปุ่มเลือกซื้อสินค้า */}
      <div className="text-center mb-5">
        <Link to="/home2" className="btn btn-primary">
          เลือกซื้อสินค้า
        </Link>
      </div>

      {/* รูปสินค้าประจำฤดู */}
      <div className="row justify-content-center mb-5">
        <div className="col-md-4 mb-4">
          <div className="card text-center shadow-sm">
            <img
              src="/images/PD1.webp"
              alt="เม็ดขนุน"
              className="card-img-top"
              style={{ height: '250px', objectFit: 'cover' }}
            />
            <div className="card-body">
              <h5 className="card-title">เม็ดขนุนเชื่อม</h5>
              <p className="card-text">หอม นุ่ม อร่อย</p>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="card text-center shadow-sm">
            <img
              src="/images/PD2.webp"
              alt="กระยาสาทร"
              className="card-img-top"
              style={{ height: '250px', objectFit: 'cover' }}
            />
            <div className="card-body">
              <h5 className="card-title">กระยาสาทร</h5>
              <p className="card-text">สูตรโบราณหาทานยาก</p>
            </div>
          </div>
        </div>
      </div>

      {/* แนะนำสินค้าและฤดู */}
      <div className="p-4 bg-light rounded shadow-sm text-center">
        <h5>ยินดีต้อนรับ!</h5>
        <p className="mb-0">
          ขนมไทยของเรา เลือกใช้วัตถุดิบสดใหม่ตามฤดูกาล เพื่อให้รสชาติและความหอมหวานออกมาดีที่สุด
          โดยแต่ละฤดูจะมีเมนูแนะนำให้คุณเลือกชิมได้ไม่ซ้ำใคร
        </p>
      </div>
    </div>
  );
}

export default Home;
