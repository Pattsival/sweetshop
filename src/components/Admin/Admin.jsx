import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Admin.css'; // ไฟล์ CSS สำหรับตกแต่ง

function AdminMenu() {
  return (
    <div className="container py-4">
      {/* ปุ่มเมนูด้านบน */}
      <div className="d-flex gap-2 mb-4 top-menu">
        <Link to="/admin" className="btn">จัดการรายการสินค้า</Link>
        <Link to="/admin/customer" className="btn">จัดการบัญชีลูกค้า</Link>
        <Link to="/admin/promotion" className="btn">จัดการโปรโมชั่น</Link>
        <Link to="/admin/report" className="btn btn-primary">รายงานการขาย</Link>
      </div>
    </div>
  );
}

function Admin() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [uploading, setUploading] = useState(false);
  
  const [newProduct, setNewProduct] = useState({
    product_name: '',
    product_price: '',
    product_detail: '',
    product_stock: '',
    product_img: null,
    admin_id: 1
  });

  // ดึงข้อมูลสินค้าทั้งหมด
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/product', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch products');
      
      const data = await response.json();
      setProducts(data);
      setError('');
    } catch (err) {
      setError('ไม่สามารถดึงข้อมูลสินค้าได้');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // เพิ่มสินค้าใหม่ (รองรับการอัปโหลดรูปภาพ)
  const handleAddProduct = async () => {
    if (!newProduct.product_name || !newProduct.product_price || !newProduct.product_stock) {
      alert('กรุณากรอกข้อมูลสินค้าให้ครบ (ชื่อ, ราคา, จำนวนคงเหลือ)');
      return;
    }

    try {
      setUploading(true);
      
      // สร้าง FormData สำหรับส่งข้อมูลรวมทั้งไฟล์
      const formData = new FormData();
      formData.append('product_name', newProduct.product_name.trim());
      formData.append('product_price', parseFloat(newProduct.product_price));
      formData.append('product_detail', newProduct.product_detail.trim() || '');
      formData.append('product_stock', parseInt(newProduct.product_stock));
      formData.append('admin_id', JSON.parse(localStorage.getItem('user') || '{}')?.id || 1);
      
      // เพิ่มไฟล์ถ้ามี
      if (newProduct.product_img) {
        formData.append('product_img', newProduct.product_img);
      }

      console.log('Uploading product with image...');

      const response = await fetch('http://localhost:5000/api/product/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
          // ไม่ต้องใส่ Content-Type เพราะ FormData จะจัดการเอง
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('Error response:', errorData);
        throw new Error(errorData.error || errorData.details || 'Failed to create product');
      }

      const createdProduct = await response.json();
      console.log('Created product:', createdProduct);
      
      setProducts([...products, createdProduct]);
      setNewProduct({
        product_name: '',
        product_price: '',
        product_detail: '',
        product_stock: '',
        product_img: null,
        admin_id: 1
      });
      
      // รีเซ็ต input file
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.value = '';
      
      alert('เพิ่มสินค้าสำเร็จ!');
    } catch (err) {
      console.error('Error creating product:', err);
      alert(`เกิดข้อผิดพลาด: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  // แก้ไขสินค้า (รองรับการอัปโหลดรูปภาพใหม่)
  const handleEditProduct = async () => {
    if (!editingProduct.product_name || !editingProduct.product_price || !editingProduct.product_stock) {
      alert('กรุณากรอกข้อมูลสินค้าให้ครบ');
      return;
    }

    try {
      setUploading(true);
      
      const formData = new FormData();
      formData.append('product_name', editingProduct.product_name);
      formData.append('product_price', parseFloat(editingProduct.product_price));
      formData.append('product_detail', editingProduct.product_detail || '');
      formData.append('product_stock', parseInt(editingProduct.product_stock));
      
      // เพิ่มไฟล์ใหม่ถ้ามี
      if (editingProduct.product_img && editingProduct.product_img instanceof File) {
        formData.append('product_img', editingProduct.product_img);
      }

      const response = await fetch(`http://localhost:5000/api/product/${editingProduct.product_id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update product');
      }

      const updatedProduct = await response.json();
      setProducts(products.map(p => 
        p.product_id === updatedProduct.product_id ? updatedProduct : p
      ));
      setEditingProduct(null);
      alert('แก้ไขสินค้าสำเร็จ!');
    } catch (err) {
      alert(`เกิดข้อผิดพลาด: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  // ลบสินค้า
  const handleDeleteProduct = async (id) => {
    const confirmDelete = window.confirm('ต้องการลบสินค้านี้ใช่หรือไม่?');
    if (!confirmDelete) return;

    try {
      const response = await fetch(`http://localhost:5000/api/product/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete product');
      }

      setProducts(products.filter(p => p.product_id !== id));
      alert('ลบสินค้าสำเร็จ!');
    } catch (err) {
      alert(`เกิดข้อผิดพลาด: ${err.message}`);
    }
  };

  if (loading) {
    return (
      <div>
        <AdminMenu />
        <div className="container py-5">
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">กำลังโหลดข้อมูล...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AdminMenu />
      <div className="container py-5">
        <h2 className="mb-4">📦 จัดการรายการสินค้า (Admin)</h2>
        
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {/* ฟอร์มเพิ่มสินค้า */}
        <div className="card p-3 mb-4 shadow-sm">
          <h5 className="mb-3">เพิ่มสินค้าใหม่</h5>
          <div className="row">
            <div className="col-md-6">
              <input
                type="text"
                placeholder="ชื่อสินค้า"
                className="form-control mb-2"
                value={newProduct.product_name}
                onChange={(e) => setNewProduct({ ...newProduct, product_name: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <input
                type="number"
                placeholder="ราคาสินค้า"
                className="form-control mb-2"
                value={newProduct.product_price}
                onChange={(e) => setNewProduct({ ...newProduct, product_price: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <input
                type="number"
                placeholder="จำนวนคงเหลือ"
                className="form-control mb-2"
                value={newProduct.product_stock}
                onChange={(e) => setNewProduct({ ...newProduct, product_stock: e.target.value })}
              />
            </div>
          </div>
          <textarea
            placeholder="รายละเอียดสินค้า"
            className="form-control mb-2"
            value={newProduct.product_detail}
            onChange={(e) => setNewProduct({ ...newProduct, product_detail: e.target.value })}
          ></textarea>
          <input
            type="file"
            className="form-control mb-3"
            accept="image/*"
            onChange={(e) => setNewProduct({ ...newProduct, product_img: e.target.files[0] })}
          />
          {newProduct.product_img && (
            <div className="mb-3">
              <small className="text-muted">ไฟล์ที่เลือก: {newProduct.product_img.name}</small>
            </div>
          )}
          <button 
            className="btn btn-success" 
            onClick={handleAddProduct}
            disabled={uploading}
          >
            {uploading ? '⏳ กำลังอัปโหลด...' : '➕ เพิ่มสินค้า'}
          </button>
        </div>

        {/* ตารางรายการสินค้า */}
        <div className="card p-3 shadow-sm">
          <h5 className="mb-3">รายการสินค้า ({products.length} รายการ)</h5>
          {products.length === 0 && !loading && (
            <div className="text-center py-4">
              <p>ไม่มีสินค้าในระบบ</p>
            </div>
          )}
          
          {products.map(product => (
            <div key={product.product_id} className="product-item border p-3 mb-2 rounded">
              {editingProduct && editingProduct.product_id === product.product_id ? (
                // โหมดแก้ไข
                <div>
                  <div className="row mb-2">
                    <div className="col-md-4">
                      <input
                        type="text"
                        className="form-control"
                        value={editingProduct.product_name}
                        onChange={(e) => setEditingProduct({
                          ...editingProduct,
                          product_name: e.target.value
                        })}
                      />
                    </div>
                    <div className="col-md-2">
                      <input
                        type="number"
                        className="form-control"
                        value={editingProduct.product_price}
                        onChange={(e) => setEditingProduct({
                          ...editingProduct,
                          product_price: e.target.value
                        })}
                      />
                    </div>
                    <div className="col-md-2">
                      <input
                        type="number"
                        className="form-control"
                        value={editingProduct.product_stock}
                        onChange={(e) => setEditingProduct({
                          ...editingProduct,
                          product_stock: e.target.value
                        })}
                      />
                    </div>
                    <div className="col-md-4">
                      <div className="d-flex gap-2">
                        <button 
                          className="btn btn-success btn-sm" 
                          onClick={handleEditProduct}
                          disabled={uploading}
                        >
                          {uploading ? '⏳' : '✅'} บันทึก
                        </button>
                        <button 
                          className="btn btn-secondary btn-sm"
                          onClick={() => setEditingProduct(null)}
                          disabled={uploading}
                        >
                          ❌ ยกเลิก
                        </button>
                      </div>
                    </div>
                  </div>
                  <textarea
                    className="form-control mb-2"
                    value={editingProduct.product_detail || ''}
                    onChange={(e) => setEditingProduct({
                      ...editingProduct,
                      product_detail: e.target.value
                    })}
                    placeholder="รายละเอียดสินค้า"
                  ></textarea>
                  <input
                    type="file"
                    className="form-control"
                    accept="image/*"
                    onChange={(e) => setEditingProduct({
                      ...editingProduct,
                      product_img: e.target.files[0]
                    })}
                  />
                  <small className="text-muted">เลือกไฟล์ใหม่หากต้องการเปลี่ยนรูปภาพ</small>
                </div>
              ) : (
                // โหมดแสดงผล
                <div className="d-flex justify-content-between align-items-start">
                  <div className="flex-grow-1">
                    <div className="d-flex align-items-center mb-2">
                      <strong className="me-3">{product.product_name}</strong>
                      <span className="badge bg-primary me-2">{product.product_price} บาท</span>
                      <span className={`badge ${product.product_stock > 10 ? 'bg-success' : product.product_stock > 0 ? 'bg-warning' : 'bg-danger'}`}>
                        คงเหลือ: {product.product_stock}
                      </span>
                    </div>
                    {product.product_detail && (
                      <p className="mb-1 text-muted">{product.product_detail}</p>
                    )}
                    {product.product_img && (
                      <div className="mb-2">
                        <img 
                          src={`http://localhost:5000/uploads/${product.product_img}`}
                          alt={product.product_name}
                          style={{ maxWidth: '100px', maxHeight: '100px', objectFit: 'cover' }}
                          className="border rounded"
                        />
                      </div>
                    )}
                  </div>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-warning btn-sm"
                      onClick={() => setEditingProduct({...product})}
                      disabled={uploading}
                    >
                      ✏️ แก้ไข
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteProduct(product.product_id)}
                      disabled={uploading}
                    >
                      ❌ ลบ
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Admin;