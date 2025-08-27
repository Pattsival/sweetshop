import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Admin.css';

function AdminMenu() {
  return (
    <div className="container py-4">
      <div className="d-flex gap-2 mb-4 top-menu">
        <Link to="/admin" className="btn">จัดการรายการสินค้า</Link>
        <Link to="/admin/customer" className="btn">จัดการบัญชีลูกค้า</Link>
        <Link to="/admin/promotion" className="btn btn-primary">จัดการโปรโมชั่น</Link>
        <Link to="/admin/report" className="btn">รายงานการขาย</Link>
      </div>
    </div>
  );
}

function AdminPromotionProducts() {
  // Form states
  const [promotionName, setPromotionName] = useState('');
  const [discount, setDiscount] = useState('');
  const [condition, setCondition] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  // Product selection states
  const [productId, setProductId] = useState('');
  const [productsInPromotion, setProductsInPromotion] = useState([]);
  
  // Data states
  const [allProducts, setAllProducts] = useState([]);
  const [existingPromotions, setExistingPromotions] = useState([]);
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingPromotionId, setEditingPromotionId] = useState(null);

  // Fetch products and promotions on component mount
  useEffect(() => {
    fetchProducts();
    fetchPromotions();
    
    // Set default dates
    const today = new Date();
    const nextMonth = new Date(today);
    nextMonth.setMonth(today.getMonth() + 1);
    
    setStartDate(today.toISOString().split('T')[0]);
    setEndDate(nextMonth.toISOString().split('T')[0]);
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/product`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Fetched products:', data);
      
      // Handle different response formats
      if (Array.isArray(data)) {
        setAllProducts(data);
      } else if (data.success && Array.isArray(data.data)) {
        setAllProducts(data.data);
      } else if (data.data && Array.isArray(data.data)) {
        setAllProducts(data.data);
      } else {
        console.warn('Unexpected response format:', data);
        setAllProducts([]);
        setMessage('ไม่สามารถโหลดข้อมูลสินค้าได้ กรุณาตรวจสอบการเชื่อมต่อ');
      }
      
    } catch (error) {
      console.error('Error fetching product:', error);
      setMessage('เกิดข้อผิดพลาดในการโหลดข้อมูลสินค้า: ' + error.message);
      
      // Fallback to empty array instead of mock data
      setAllProducts([]);
    }
  };

  // API Configuration
  const API_BASE_URL = 'http://localhost:5000/api';
  
  // Development mode - ใช้เมื่อ API ยังไม่พร้อม
  const isDevelopmentMode = false; // เปลี่ยนเป็น false เมื่อ API พร้อม

  const fetchPromotions = async () => {
    // ถ้าอยู่ใน development mode ให้ข้าม API call
    if (isDevelopmentMode) {
      console.log('Development mode: skipping API call for promotions');
      setExistingPromotions([]);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/promotion`);
      
      // Check if response is ok
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.warn('Response is not JSON, received:', contentType);
        console.log('Response text:', await response.text());
        setMessage('API ส่งกลับข้อมูลไม่ถูกต้อง กรุณาตรวจสอบ server');
        return;
      }
      
      const result = await response.json();
      console.log('Fetched promotion:', result);
      
      if (result.success && Array.isArray(result.data)) {
        setExistingPromotions(result.data);
      } else if (Array.isArray(result)) {
        // Handle direct array response
        setExistingPromotions(result);
      } else {
        console.warn('Unexpected promotions response format:', result);
        setExistingPromotions([]);
      }
      
    } catch (error) {
      console.error('Error fetching promotion:', error);
      setMessage('ไม่สามารถโหลดข้อมูลโปรโมชั่นได้: ' + error.message);
      setExistingPromotions([]);
    }
  };

  const handleAddProduct = () => {
    const productIdInt = parseInt(productId);
    const product = allProducts.find(p => 
      p.product_id === productIdInt
    );
    
    if (product && !productsInPromotion.some(p => p.id === product.product_id)) {
      const normalizedProduct = {
        id: product.product_id,
        name: product.product_name,
        price: parseFloat(product.product_price),
        image: product.product_img || '/images/default-product.jpg', // fallback image
        stock: product.product_stock,
        detail: product.product_detail
      };
      setProductsInPromotion([...productsInPromotion, normalizedProduct]);
      setMessage(''); // Clear any previous messages
    } else if (!product) {
      setMessage('ไม่พบสินค้าที่เลือก');
    } else {
      setMessage('สินค้านี้อยู่ในโปรโมชั่นแล้ว');
    }
    setProductId('');
  };

  const handleRemoveProduct = (id) => {
    setProductsInPromotion(productsInPromotion.filter(p => p.id !== id));
  };

  const handleSavePromotion = async () => {
  // Validation
  if (!promotionName.trim()) {
    setMessage('กรุณากรอกชื่อโปรโมชั่น');
    return;
  }
  
  if (!discount || parseFloat(discount) <= 0 || parseFloat(discount) > 100) {
    setMessage('กรุณากรอกส่วนลดที่ถูกต้อง (1-100%)');
    return;
  }

  if (new Date(startDate) >= new Date(endDate)) {
    setMessage('วันที่เริ่มต้องน้อยกว่าวันที่สิ้นสุด');
    return;
  }

  if (productsInPromotion.length === 0) {
    setMessage('กรุณาเลือกสินค้าอย่างน้อย 1 รายการ');
    return;
  }

  setLoading(true);
  setMessage('');

  try {
    // ✅ แก้ไขการจัดรูปแบบข้อมูล
    const promotionData = {
      promotion_name: promotionName.trim(),
      promotion_discount: parseFloat(discount),
      promotion_condition: condition.trim() || '', // ป้องกัน undefined
      promotion_products: productsInPromotion.map(p => ({
        id: p.id,
        name: p.name,
        price: parseFloat(p.price),
        image: p.image || '',
        stock: p.stock || 0,
        detail: p.detail || ''
      })),
      // ✅ ส่งวันที่เป็น ISO string
      promotion_startdate: new Date(startDate).toISOString(),
      promotion_enddate: new Date(endDate).toISOString(),
      admin_id: 10 // ✅ ตรวจสอบว่า admin_id ถูกต้อง
    };

    // ✅ เพิ่ม console.log เพื่อ debug
    console.log('Sending promotion data:', JSON.stringify(promotionData, null, 2));

    // ✅ แก้ไข URL ให้ตรงกับ Backend Route
    const url = isEditing ? 
      `${API_BASE_URL}/promotion/${editingPromotionId}` : 
      `${API_BASE_URL}/promotion/create`; // ใช้ /create ตาม backend route
      
    const method = isEditing ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(promotionData)
    });

    // ✅ เพิ่มการ debug response
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    // Check if response is ok
    if (!response.ok) {
      // ✅ พยายามอ่าน error message จาก response
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorText = await response.text();
        console.error('Error response body:', errorText);
        
        // พยายาม parse เป็น JSON ถ้าเป็นไปได้
        try {
          const errorJson = JSON.parse(errorText);
          if (errorJson.error) {
            errorMessage = errorJson.error;
          } else if (errorJson.message) {
            errorMessage = errorJson.message;
          } else if (errorJson.details) {
            errorMessage = errorJson.details;
          }
        } catch (e) {
          // ถ้า parse ไม่ได้ ใช้ text ธรรมดา
          if (errorText && errorText.trim()) {
            errorMessage = errorText.substring(0, 200); // จำกัดความยาว
          }
        }
      } catch (e) {
        console.error('Cannot read error response:', e);
      }
      
      throw new Error(errorMessage);
    }
    
    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const responseText = await response.text();
      console.error('Non-JSON response:', responseText);
      throw new Error('Server ส่งกลับข้อมูลไม่ถูกต้อง');
    }

    const result = await response.json();
    console.log('Success response:', result);

    if (result.success) {
      setMessage(isEditing ? 'อัปเดตโปรโมชั่นสำเร็จ!' : 'บันทึกโปรโมชั่นสำเร็จ!');
      resetForm();
      fetchPromotions();
    } else {
      setMessage(result.error || result.message || 'เกิดข้อผิดพลาด');
    }
  } catch (error) {
    console.error('Error saving promotion:', error);
    setMessage('เกิดข้อผิดพลาดในการบันทึก: ' + error.message);
  } finally {
    setLoading(false);
  }
};

  const resetForm = () => {
    setPromotionName('');
    setDiscount('');
    setCondition('');
    setProductsInPromotion([]);
    setIsEditing(false);
    setEditingPromotionId(null);
    
    // Reset dates to default
    const today = new Date();
    const nextMonth = new Date(today);
    nextMonth.setMonth(today.getMonth() + 1);
    
    setStartDate(today.toISOString().split('T')[0]);
    setEndDate(nextMonth.toISOString().split('T')[0]);
  };

  const handleEditPromotion = (promo) => {
    setPromotionName(promo.promotion_name);
    setDiscount(promo.promotion_discount);
    setCondition(promo.promotion_condition || '');
    setProductsInPromotion(promo.promotion_products || []);
    setStartDate(new Date(promo.promotion_startdate).toISOString().split('T')[0]);
    setEndDate(new Date(promo.promotion_enddate).toISOString().split('T')[0]);
    setIsEditing(true);
    setEditingPromotionId(promo.promotion_id);
    setMessage('');
  };

  const handleDeletePromotion = async (id) => {
    if (!window.confirm('คุณแน่ใจหรือไม่ที่จะลบโปรโมชั่นนี้?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/promotion/${id}`, {
        method: 'DELETE'
      });

      // Check if response is ok
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const responseText = await response.text();
        console.error('Non-JSON response:', responseText);
        throw new Error('Server ส่งกลับข้อมูลไม่ถูกต้อง');
      }

      const result = await response.json();
      if (result.success) {
        setMessage('ลบโปรโมชั่นสำเร็จ');
        fetchPromotions();
      } else {
        setMessage(result.error || 'ไม่สามารถลบโปรโมชั่นได้');
      }
    } catch (error) {
      console.error('Error deleting promotion:', error);
      setMessage('เกิดข้อผิดพลาดในการลบ: ' + error.message);
    }
  };

  return (
    <div>
      <AdminMenu />
      <div className="container py-5">
        <h2 className="mb-4">🎯 จัดการโปรโมชั่น</h2>

        {message && (
          <div className={`alert ${message.includes('สำเร็จ') ? 'alert-success' : 'alert-danger'} alert-dismissible`}>
            {message}
            <button type="button" className="btn-close" onClick={() => setMessage('')}></button>
          </div>
        )}

        {/* Form Section */}
        <div className="card p-3 mb-4 shadow-sm">
          <h5>{isEditing ? 'แก้ไขโปรโมชั่น' : 'สร้างโปรโมชั่นใหม่'}</h5>
          
          <div className="row mb-3">
            <div className="col-md-6">
              <label>ชื่อโปรโมชั่น *</label>
              <input
                className="form-control mb-2"
                value={promotionName}
                onChange={e => setPromotionName(e.target.value)}
                placeholder="เช่น ลด 20% ทุกชิ้น"
              />
            </div>
            <div className="col-md-6">
              <label>ส่วนลด (%) *</label>
              <input
                className="form-control mb-2"
                type="number"
                min="1"
                max="100"
                value={discount}
                onChange={e => setDiscount(e.target.value)}
                placeholder="เช่น 20"
              />
            </div>
          </div>

          <div className="row mb-3">
            <div className="col-md-6">
              <label>วันที่เริ่มโปรโมชั่น</label>
              <input
                className="form-control mb-2"
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <label>วันที่สิ้นสุดโปรโมชั่น</label>
              <input
                className="form-control mb-2"
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="mb-3">
            <label>เงื่อนไข</label>
            <textarea
              className="form-control mb-2"
              value={condition}
              onChange={e => setCondition(e.target.value)}
              placeholder="เช่น ใช้ได้เฉพาะสินค้าในโปรโมชั่น, ไม่สามารถใช้ร่วมกับส่วนลดอื่นได้"
              rows="3"
            />
          </div>

          <hr />

          <div className="row">
            <div className="col-md-8">
              <label>เลือกสินค้า</label>
              <select
                className="form-control mb-2"
                value={productId}
                onChange={e => setProductId(e.target.value)}
              >
                <option value="">-- เลือกสินค้า --</option>
                {allProducts.length > 0 ? (
                  allProducts.map(p => (
                    <option key={p.product_id} value={p.product_id}>
                      {p.product_name} - {parseFloat(p.product_price).toLocaleString()} บาท 
                      {p.product_stock <= 0 && ' (สินค้าหมด)'}
                      {p.product_stock > 0 && p.product_stock <= 5 && ` (เหลือ ${p.product_stock})`}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>ไม่พบสินค้าในระบบ</option>
                )}
              </select>
              {allProducts.length === 0 && (
                <small className="text-muted">
                  💡 กรุณาเพิ่มสินค้าในระบบก่อนสร้างโปรโมชั่น
                </small>
              )}
            </div>
            <div className="col-md-4">
              <label>&nbsp;</label>
              <button 
                className="btn btn-success d-block w-100" 
                onClick={handleAddProduct}
                disabled={!productId || allProducts.length === 0}
              >
                ➕ เพิ่มสินค้า
              </button>
            </div>
          </div>
        </div>

        {/* Products in Promotion */}
        <h4 className="mb-3">สินค้าที่อยู่ในโปรโมชั่น ({productsInPromotion.length} รายการ)</h4>
        <div className="card p-3 shadow-sm mb-4">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>รูป</th>
                <th>ชื่อสินค้า</th>
                <th>ราคาเดิม</th>
                <th>ราคาหลังส่วนลด</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {productsInPromotion.length > 0 ? (
                productsInPromotion.map(p => {
                  const originalPrice = parseFloat(p.price);
                  const discountAmount = originalPrice * (parseFloat(discount) || 0) / 100;
                  const discountedPrice = originalPrice - discountAmount;
                  
                  return (
                    <tr key={p.id}>
                      <td>
                        <img 
                          src={p.image} 
                          alt={p.name} 
                          width="60" 
                          height="60"
                          className="rounded object-fit-cover"
                          onError={(e) => {
                            e.target.src = '/images/default-product.jpg';
                          }}
                          style={{objectFit: 'cover'}}
                        />
                      </td>
                      <td>
                        <div>{p.name}</div>
                        {p.detail && (
                          <small className="text-muted">
                            {p.detail.length > 30 ? p.detail.substring(0, 30) + '...' : p.detail}
                          </small>
                        )}
                        {p.stock <= 5 && (
                          <div>
                            <small className={`badge ${p.stock === 0 ? 'bg-danger' : 'bg-warning'}`}>
                              {p.stock === 0 ? 'สินค้าหมด' : `เหลือ ${p.stock}`}
                            </small>
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="text-decoration-line-through text-muted">
                          {originalPrice.toLocaleString()} บาท
                        </span>
                      </td>
                      <td>
                        <span className="text-success fw-bold fs-6">
                          {discountedPrice.toLocaleString()} บาท
                        </span>
                        {discount && (
                          <small className="d-block text-success">
                            ประหยัด {discountAmount.toLocaleString()} บาท
                          </small>
                        )}
                      </td>
                      <td>
                        <button 
                          className="btn btn-danger btn-sm" 
                          onClick={() => handleRemoveProduct(p.id)}
                          title="ลบออกจากโปรโมชั่น"
                        >
                          🗑️ ลบ
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    <div>ยังไม่มีสินค้าในโปรโมชั่น</div>
                    <small>เลือกสินค้าจากรายการด้านบนเพื่อเพิ่มในโปรโมชั่น</small>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Summary Card */}
        {productsInPromotion.length > 0 && discount && (
          <div className="card bg-light mb-4">
            <div className="card-body">
              <h6 className="card-title">📊 สรุปโปรโมชั่น</h6>
              <div className="row">
                <div className="col-md-3">
                  <small className="text-muted">จำนวนสินค้า</small>
                  <div className="fw-bold">{productsInPromotion.length} รายการ</div>
                </div>
                <div className="col-md-3">
                  <small className="text-muted">ส่วนลดเฉลี่ย</small>
                  <div className="fw-bold text-success">{discount}%</div>
                </div>
                <div className="col-md-3">
                  <small className="text-muted">ราคาเดิมรวม</small>
                  <div className="fw-bold">
                    {productsInPromotion.reduce((sum, p) => sum + parseFloat(p.price), 0).toLocaleString()} บาท
                  </div>
                </div>
                <div className="col-md-3">
                  <small className="text-muted">ราคาหลังส่วนลดรวม</small>
                  <div className="fw-bold text-success">
                    {productsInPromotion.reduce((sum, p) => {
                      const discounted = parseFloat(p.price) - (parseFloat(p.price) * parseFloat(discount) / 100);
                      return sum + discounted;
                    }, 0).toLocaleString()} บาท
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="d-flex gap-2 mb-4">
          <button 
            className="btn btn-primary"
            onClick={handleSavePromotion}
            disabled={loading}
          >
            {loading ? '🔄 กำลังบันทึก...' : '💾 ' + (isEditing ? 'อัปเดตโปรโมชั่น' : 'บันทึกโปรโมชั่น')}
          </button>
          
          {isEditing && (
            <button className="btn btn-secondary" onClick={resetForm}>
              ยกเลิกการแก้ไข
            </button>
          )}
        </div>

        {/* Existing Promotions */}
        <h4 className="mb-3">โปรโมชั่นที่มีอยู่</h4>
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table mb-0">
              <thead className="table-light">
                <tr>
                  <th>ชื่อโปรโมชั่น</th>
                  <th>ส่วนลด</th>
                  <th>ระยะเวลา</th>
                  <th>สถานะ</th>
                  <th>สินค้า</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {existingPromotions.length > 0 ? (
                  existingPromotions.map(promo => (
                    <tr key={promo.promotion_id}>
                      <td>
                        <strong>{promo.promotion_name}</strong>
                        {promo.promotion_condition && (
                          <div className="text-muted small">
                            {promo.promotion_condition.substring(0, 50)}
                            {promo.promotion_condition.length > 50 ? '...' : ''}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="badge bg-success">
                          {promo.promotion_discount}%
                        </span>
                      </td>
                      <td className="small">
                        <div>{new Date(promo.promotion_startdate).toLocaleDateString('th-TH')}</div>
                        <div className="text-muted">
                          ถึง {new Date(promo.promotion_enddate).toLocaleDateString('th-TH')}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${
                          promo.promotion_status === 'active' ? 'bg-primary' :
                          promo.promotion_status === 'expired' ? 'bg-secondary' : 'bg-warning'
                        }`}>
                          {promo.promotion_status === 'active' ? 'ใช้งาน' :
                           promo.promotion_status === 'expired' ? 'หมดอายุ' : 'ปิดใช้งาน'}
                        </span>
                      </td>
                      <td>
                        <small className="text-muted">
                          {promo.promotion_products ? promo.promotion_products.length : 0} รายการ
                        </small>
                      </td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <button 
                            className="btn btn-outline-primary"
                            onClick={() => handleEditPromotion(promo)}
                            title="แก้ไข"
                          >
                            ✏️
                          </button>
                          <button 
                            className="btn btn-outline-danger"
                            onClick={() => handleDeletePromotion(promo.promotion_id)}
                            title="ลบ"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      ยังไม่มีโปรโมชั่น
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminPromotionProducts;