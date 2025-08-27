import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import SignIn from './pages/SignIn';
import Profile from './pages/Profile';
import Register from './pages/Register';
import Home from './pages/Home';
import Home2 from './pages/Home2';
import Product from './pages/Product';
import History from './pages/History';
import Payment from './pages/Payment';
import Receipt from './pages/Receipt';
import ProtectedRoute from './pages/protectRoute';
import LogoutButton from './pages/logoutButton';

// 👉 Import หน้า Admin ด้วย
import Admin from './components/Admin/Admin';
import AdminCustomer from './components/Admin/AdminCustomer';
import AdminCustomerEdit from './components/Admin/AdminCustomerEdit';
import AdminPromotionProducts from './components/Admin/AdminPromotionProducts';
import AdminReport from './components/AdminReport';

function App() {
  return (
    <Router>
      <div>
        {/* Navbar */}
        <nav className="navbar navbar-expand-lg navbar-light bg-primary">
          <div className="container">
            <Link className="navbar-brand text-white" to="/Home">หน้าหลัก</Link>
            <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
              <span className="navbar-toggler-icon"></span>
            </button>
            <div className="collapse navbar-collapse" id="navbarNav">
              <ul className="navbar-nav ms-auto">
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/Home2">รายการสินค้า</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/Product">รายการสั่งซื้อ</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/History">ประวัติการสั่งซื้อ</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/profile">บัญชีของฉัน</Link>
                </li>
                <li className="nav-item">
                    <LogoutButton />
                </li>
              </ul>
            </div>
          </div>
        </nav>

        {/* Routing */}
        <div className="container py-4">
          <Routes>
            {/* หน้าที่ไม่ต้องเข้าสู่ระบบ */}
            <Route path="/" element={<SignIn />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/register" element={<Register />} />
            
            {/* หน้าที่ต้องเข้าสู่ระบบ (สำหรับ user ทั่วไป) */}
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/Home" 
              element={
                <ProtectedRoute requireRole="user">
                  <Home />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/Home2" 
              element={
                <ProtectedRoute requireRole="user">
                  <Home2 />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/Product" 
              element={
                <ProtectedRoute requireRole="user">
                  <Product />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/History" 
              element={
                <ProtectedRoute requireRole="user">
                  <History />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/Payment" 
              element={
                <ProtectedRoute requireRole="user">
                  <Payment />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/Receipt" 
              element={
                <ProtectedRoute requireRole="user">
                  <Receipt />
                </ProtectedRoute>
              } 
            />

            {/* หน้าที่ต้องเป็น Admin เท่านั้น */}
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute requireRole="admin">
                  <Admin />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/customer" 
              element={
                <ProtectedRoute requireRole="admin">
                  <AdminCustomer />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/customer/edit" 
              element={
                <ProtectedRoute requireRole="admin">
                  <AdminCustomerEdit />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/promotion" 
              element={
                <ProtectedRoute requireRole="admin">
                  <AdminPromotionProducts />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/report" 
              element={
                <ProtectedRoute requireRole="admin">
                  <AdminReport />
                </ProtectedRoute>
              } 
            />
            
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;