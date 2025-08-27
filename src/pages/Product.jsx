import React, { useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import { Link } from 'react-router-dom';


function Product() {
  const [cartItems, setCartItems] = useState([
    { id: 1, name: 'ทองหยิบ', price: 50, qty: 1, image: '/images/ขนมไอเปรม.webp' },
    { id: 2, name: 'ขนมพระพาย', price: 60, qty: 1, image: '/images/ขนมไอดอม.webp' },
    { id: 3, name: 'สาคูไส้หมู', price: 70, qty: 1, image: '/images/ขนมไอกาย.webp' },
    { id: 4, name: 'บัวลอยเสียบไม้', price: 70, qty: 1, image: '/images/ขนมไอโต้.webp' },
  ]);

  const [address, setAddress] = useState('');
  const [useProfileAddress, setUseProfileAddress] = useState(false);

  const [showPromo, setShowPromo] = useState(false);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = 30;
  const discount = 10;
  const total = subtotal + shipping - discount;

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">รายการสั่งซื้อ</h2>

      <div className="row">
        <div className="col-md-8">
          {cartItems.map(item => (
            <div className="card mb-3" key={item.id}>
              <div className="row g-0 align-items-center">
                <div className="col-md-2">
                  <img src={item.image} alt={item.name} className="img-fluid" />
                </div>
                <div className="col-md-7">
                  <div className="card-body">
                    <h5 className="card-title">{item.name}</h5>
                    <p className="card-text">ราคาต่อชิ้น: {item.price} บาท</p>
                    <p className="card-text">
                      จำนวน:{' '}
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) => {
                          const qty = parseInt(e.target.value);
                          setCartItems(cartItems.map(ci =>
                            ci.id === item.id ? { ...ci, qty } : ci
                          ));
                        }}
                        style={{ width: '60px' }}
                      />
                    </p>
                  </div>
                </div>
                <div className="col-md-3 text-end pe-3">
                  <strong>รวม: {item.price * item.qty} บาท</strong>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="col-md-4">
          <div className="card mb-3 p-3">
            <h5>สรุปรายการ</h5>
            <div className="mb-2 d-flex justify-content-between">
              <span>ราคารวมสินค้า</span>
              <span>{subtotal} บาท</span>
            </div>
            <div className="mb-2 d-flex justify-content-between">
              <span>ส่วนลด</span>
              <span>-{discount} บาท</span>
            </div>
            <div className="mb-2 d-flex justify-content-between">
              <span>ค่าจัดส่ง</span>
              <span>{shipping} บาท</span>
            </div>
            <hr />
            <div className="mb-3 d-flex justify-content-between fw-bold">
              <span>รวมทั้งสิ้น</span>
              <span>{total} บาท</span>
            </div>

            <Button variant="outline-info" className="mb-2 w-100" onClick={() => setShowPromo(true)}>
              ดูโปรโมชั่น 🎁
            </Button>

            <Link to="/payment" className="btn btn-primary w-100">ชำระเงิน →
            </Link>

          </div>

          <div className="card p-3">
            <h5>ที่อยู่จัดส่ง</h5>
            <textarea
              className="form-control mb-2"
              rows="3"
              placeholder="กรอกที่อยู่และเบอร์โทร"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <div className="form-check mb-2">
              <input
                className="form-check-input"
                type="checkbox"
                checked={useProfileAddress}
                onChange={(e) => setUseProfileAddress(e.target.checked)}
                id="useProfileAddress"
              />
              <label className="form-check-label" htmlFor="useProfileAddress">
                ใช้ที่อยู่ตามโปรไฟล์
              </label>
            </div>
            <button className="btn btn-primary w-100">บันทึก →</button>
          </div>
        </div>
      </div>

      {/* Modal โปรโมชั่น */}
      <Modal show={showPromo} onHide={() => setShowPromo(false)}>
        <Modal.Header closeButton>
          <Modal.Title>โปรโมชั่น 🎉</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>🎁 ซื้อครบ 500 บาท ลดเพิ่ม 50 บาท</p>
          <p>🎁 ส่งฟรีเมื่อซื้อครบ 1,000 บาท</p>
          <p>🎁 สมาชิกใหม่รับโค้ดส่วนลด 10%</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPromo(false)}>
            ปิด
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default Product;
