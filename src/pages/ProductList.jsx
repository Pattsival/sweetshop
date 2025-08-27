import React from "react";
import { Container, Row, Col, Button, Card } from "react-bootstrap";

export default function ProductList() {
  return (
    <Container fluid className="bg-light" style={{ minHeight: "100vh" }}>
      {/* Header */}
      <header className="bg-white shadow-sm p-3 mb-4">
        <Row className="align-items-center">
          <Col><h3 className="text-primary">ชื่อโลโก้เว็บ</h3></Col>
          <Col className="text-end">
            <Button href="/products" variant="outline-dark" className="me-2">รายการสินค้า</Button>
            <Button href="/orders" variant="outline-dark" className="me-2">รายการสั่งซื้อ</Button>
            <Button href="/history" variant="outline-dark" className="me-2">ประวัติการสั่งซื้อ</Button>
            <Button href="/profile" variant="outline-dark">บัญชีของฉัน</Button>
          </Col>
        </Row>
      </header>

      {/* Welcome */}
      <Card className="text-center shadow mb-4">
        <Card.Body>
          <h4 className="mb-3">คำต้อนรับ</h4>
        </Card.Body>
      </Card>

      {/* ปุ่มเลือกสินค้า */}
      <div className="text-center mb-4">
        <Button variant="primary">เลือกชื่อสินค้า</Button>
      </div>

      {/* รูปสินค้าประจำฤดู */}
      <Row className="justify-content-center mb-4">
        <Col md={4} className="mb-3">
          <Card className="text-center shadow" style={{ height: "250px" }}>
            <Card.Body className="d-flex justify-content-center align-items-center">
              <Card.Title>รูปสินค้าประจำฤดู</Card.Title>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-3">
          <Card className="text-center shadow" style={{ height: "250px" }}>
            <Card.Body className="d-flex justify-content-center align-items-center">
              <Card.Title>รูปสินค้าประจำฤดู</Card.Title>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* กล่องแนะนำสินค้า */}
      <Card className="text-center shadow mb-4">
        <Card.Body>
          <Card.Text className="fs-5">
            แนะนำสินค้าและความเกี่ยวข้องกับแต่ละฤดู
          </Card.Text>
        </Card.Body>
      </Card>
    </Container>
  );
}
