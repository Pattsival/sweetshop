import React from 'react';

function History() {
  // ตัวอย่างข้อมูลประวัติการสั่งซื้อ
  const orders = [
    {
      id: 1,
      date: '2025-07-20',
      items: [
        { name: 'ทองหยิบ', qty: 2, price: 50 },
        { name: 'บัวลอยเสียบไม้', qty: 1, price: 70 },
      ],
      total: 170,
      status: 'จัดส่งแล้ว',
    },
    {
      id: 2,
      date: '2025-07-28',
      items: [
        { name: 'ขนมพระพาย', qty: 3, price: 60 },
      ],
      total: 180,
      status: 'กำลังจัดส่ง',
    },
  ];

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">ประวัติการสั่งซื้อ</h2>

      {orders.map((order) => (
        <div className="card mb-4 shadow-sm" key={order.id}>
          <div className="card-header bg-primary text-white">
            <div className="d-flex justify-content-between">
              <span>หมายเลขคำสั่งซื้อ #{order.id}</span>
              <span>{order.date}</span>
            </div>
          </div>
          <div className="card-body">
            {order.items.map((item, index) => (
              <div className="d-flex justify-content-between mb-2" key={index}>
                <div>{item.name} x {item.qty}</div>
                <div>{item.price * item.qty} บาท</div>
              </div>
            ))}
            <hr />
            <div className="d-flex justify-content-between fw-bold">
              <div>ราคารวม</div>
              <div>{order.total} บาท</div>
            </div>
            <div className="mt-2">
              <span className="badge bg-success">{order.status}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default History;
