import React, { useState, useEffect } from 'react';

function Home2() {
  const [filter, setFilter] = useState('ทั้งหมด');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [error, setError] = useState(null);

  // API Base URL - ปรับตามที่คุณใช้
  const API_BASE_URL = 'http://localhost:5000'; // หรือ port ที่คุณใช้

  // Fetch products from API
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // เรียก API เพื่อดึงข้อมูลสินค้าจาก database
      const response = await fetch(`${API_BASE_URL}/api/product`);
      
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers.get('content-type'));
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      // ตรวจสอบว่า response เป็น JSON หรือไม่
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const responseText = await response.text();
        console.error('Non-JSON response:', responseText);
        throw new Error('Server returned non-JSON response. Please check your API endpoint.');
      }
      
      const data = await response.json();
      console.log('Products data:', data);
      
      // ตรวจสอบว่า data เป็น array หรือไม่
      if (!Array.isArray(data)) {
        console.error('Invalid data format:', data);
        throw new Error('Invalid data format received from server');
      }
      
      // เพิ่ม base URL สำหรับรูปภาพ
      const productsWithFullImagePath = data.map(product => ({
        ...product,
        product_img: product.product_img ? `${API_BASE_URL}/uploads/${product.product_img}` : '/images/no-image.png'
      }));
      
      setProducts(productsWithFullImagePath);
      setError(null);
    } catch (error) {
      console.error('Error fetching product:', error);
      setError(`ไม่สามารถดึงข้อมูลสินค้าได้: ${error.message}`);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // กรองสินค้าตาม category (ถ้าต้องการเพิ่มระบบกรองสินค้า)
  const filteredProducts = products.filter(product => {
    if (filter === 'ทั้งหมด') return true;
    // สามารถเพิ่ม logic กรองตาม category ได้ที่นี่
    return true;
  });

  const addToCart = (product, quantity) => {
    if (quantity <= 0 || quantity > product.product_stock) {
      alert('จำนวนไม่ถูกต้อง');
      return;
    }

    const existingItem = cart.find(item => item.product_id === product.product_id);
    
    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > product.product_stock) {
        alert('จำนวนเกินสต็อกที่มี');
        return;
      }
      
      setCart(cart.map(item => 
        item.product_id === product.product_id 
          ? { ...item, quantity: newQuantity }
          : item
      ));
    } else {
      setCart([...cart, {
        product_id: product.product_id,
        product_name: product.product_name,
        product_price: product.product_price,
        quantity: quantity,
        product_img: product.product_img
      }]);
    }
    
    setShowCart(true);
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.product_id !== productId));
  };

  const updateCartQuantity = (productId, newQuantity) => {
    const product = products.find(p => p.product_id === productId);
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }
    if (newQuantity > product.product_stock) {
      alert('จำนวนเกินสต็อกที่มี');
      return;
    }
    
    setCart(cart.map(item => 
      item.product_id === productId 
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.product_price * item.quantity), 0);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('กรุณาเลือกสินค้าก่อน');
      return;
    }
    
    try {
      // หา customer_id จากที่เก็บไว้ตอน login
      let customerId = null;
      
      // ตรวจสอบใน localStorage
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        customerId = userData.customer_id || userData.Cus_id || userData.id;
      }
      
      // ตรวจสอบใน sessionStorage
      if (!customerId) {
        const sessionUser = sessionStorage.getItem('user');
        if (sessionUser) {
          const userData = JSON.parse(sessionUser);
          customerId = userData.customer_id || userData.Cus_id || userData.id;
        }
      }
      
      // ถ้าไม่เจอ customer_id ให้ใช้ค่า default
      if (!customerId) {
        console.warn('Customer ID not found, using default value 1');
        customerId = 1; // Guest user
      }
      
      console.log('Using customer_id:', customerId);
      
      // สร้าง order สำหรับแต่ละสินค้าในตะกร้า
      const orderIds = [];
      
      for (const item of cart) {
        // สร้าง order แยกสำหรับแต่ละสินค้า
        const orderResponse = await fetch(`${API_BASE_URL}/api/order/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            customer_id: customerId,
            product_id: item.product_id,
            order_address: 'ที่อยู่จัดส่งจะเพิ่มทีหลัง', // placeholder สำหรับ order_address
            order_status: 'pending',
            order_date: new Date().toISOString()
          })
        });
        
        if (!orderResponse.ok) {
          const contentType = orderResponse.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const error = await orderResponse.json();
            throw new Error(error.message || 'เกิดข้อผิดพลาดในการสร้างออเดอร์');
          } else {
            const errorText = await orderResponse.text();
            throw new Error(`HTTP ${orderResponse.status}: ${errorText}`);
          }
        }
        
        const orderResult = await orderResponse.json();
        orderIds.push(orderResult.order_id);
        
        // สร้าง order detail สำหรับ order นี้
        const orderDetailResponse = await fetch(`${API_BASE_URL}/api/orderdetails/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            order_id: orderResult.order_id,
            product_id: item.product_id,
            order_quantity: item.quantity,
            order_total: item.product_price * item.quantity
          })
        });
        
        if (!orderDetailResponse.ok) {
          console.error(`Failed to create order detail for product ${item.product_id}`);
          // ไม่ throw error เพราะ order หลักสร้างแล้ว
        }
      }
      
      const totalAmount = getTotalPrice();
      alert(`สั่งซื้อสำเร็จ!\nหมายเลขออเดอร์: ${orderIds.join(', ')}\nยอดรวม: ${totalAmount.toFixed(2)} บาท`);
      setCart([]);
      setShowCart(false);
      fetchProducts(); // รีเฟรชข้อมูลสินค้าเพื่ออัพเดท stock
      
    } catch (error) {
      console.error('Checkout error:', error);
      alert(`เกิดข้อผิดพลาดในการสั่งซื้อ: ${error.message}`);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '400px',
        flexDirection: 'column' 
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #3498db',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p style={{ marginTop: '20px', color: '#666' }}>กำลังโหลดข้อมูลสินค้า...</p>
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        maxWidth: '800px', 
        margin: '40px auto', 
        padding: '20px',
        backgroundColor: '#f8d7da',
        color: '#721c24',
        border: '1px solid #f5c6cb',
        borderRadius: '8px',
        textAlign: 'center'
      }}>
        <h4>⚠️ เกิดข้อผิดพลาด!</h4>
        <p>{error}</p>
        <hr style={{ margin: '20px 0', borderColor: '#f5c6cb' }} />
        <p>
          กรุณาตรวจสอบ API endpoint หรือ{' '}
          <button 
            onClick={fetchProducts}
            style={{
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            ลองใหม่อีกครั้ง
          </button>
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', gap: '20px', position: 'relative' }}>
        {/* ส่วนรายการสินค้า */}
        <div style={{ 
          flex: showCart ? '1 1 65%' : '1 1 100%',
          transition: 'all 0.3s ease'
        }}>
          <div style={{ marginBottom: '30px' }}>
            <h2 style={{ fontWeight: 'bold', marginBottom: '10px' }}>🛍️ รายการสินค้า</h2>
            <p style={{ color: '#666' }}>ฤดูหนาว เดือนพฤศจิกายน ถึง เดือนกุมภาพันธ์</p>
            
            {/* Filter Section */}
            <div style={{ marginTop: '20px' }}>
              <button
                onClick={() => setFilter('ทั้งหมด')}
                style={{
                  padding: '8px 16px',
                  margin: '5px',
                  border: '1px solid #ddd',
                  borderRadius: '20px',
                  backgroundColor: filter === 'ทั้งหมด' ? '#007bff' : 'white',
                  color: filter === 'ทั้งหมด' ? 'white' : '#333',
                  cursor: 'pointer'
                }}
              >
                ทั้งหมด ({products.length})
              </button>
            </div>
          </div>

          {/* Grid สินค้า */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
            gap: '20px' 
          }}>
            {filteredProducts.length === 0 ? (
              <div style={{ 
                gridColumn: '1 / -1',
                textAlign: 'center', 
                padding: '60px 20px',
                color: '#999'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '20px' }}>📦</div>
                <p>ไม่มีสินค้าในระบบ</p>
              </div>
            ) : (
              filteredProducts.map((product) => (
                <ProductCard 
                  key={product.product_id} 
                  product={product} 
                  addToCart={addToCart}
                />
              ))
            )}
          </div>
        </div>

        {/* ตะกร้าสินค้า */}
        {showCart && (
          <div style={{ 
            flex: '0 0 35%',
            position: 'sticky',
            top: '20px',
            height: 'fit-content',
            maxHeight: 'calc(100vh - 40px)',
            backgroundColor: 'white',
            border: '1px solid #ddd',
            borderRadius: '8px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
          }}>
            <div style={{ 
              padding: '15px 20px',
              borderBottom: '1px solid #eee',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px 8px 0 0'
            }}>
              <h5 style={{ margin: 0 }}>🛒 ตะกร้าสินค้า ({cart.length})</h5>
              <button 
                onClick={() => setShowCart(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '18px',
                  cursor: 'pointer',
                  padding: '5px'
                }}
              >
                ✕
              </button>
            </div>
            
            <div style={{ 
              padding: '20px',
              maxHeight: '400px', 
              overflowY: 'auto' 
            }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#999' }}>
                  <div style={{ fontSize: '36px', marginBottom: '15px' }}>🛒</div>
                  <p>ยังไม่มีสินค้าในตะกร้า</p>
                </div>
              ) : (
                cart.map((item) => (
                  <CartItem 
                    key={item.product_id}
                    item={item}
                    updateQuantity={updateCartQuantity}
                    removeItem={removeFromCart}
                    maxStock={products.find(p => p.product_id === item.product_id)?.product_stock || 0}
                  />
                ))
              )}
            </div>
            
            {cart.length > 0 && (
              <div style={{ 
                padding: '20px',
                borderTop: '1px solid #eee',
                backgroundColor: '#f8f9fa',
                borderRadius: '0 0 8px 8px'
              }}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  marginBottom: '15px',
                  fontSize: '18px',
                  fontWeight: 'bold'
                }}>
                  <span>รวมทั้งหมด:</span>
                  <span style={{ color: '#28a745' }}>{getTotalPrice().toFixed(2)} บาท</span>
                </div>
                <button 
                  onClick={handleCheckout}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  💳 สั่งซื้อ
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ปุ่มแสดงตะกร้าสำหรับ mobile */}
      {!showCart && cart.length > 0 && (
        <button 
          onClick={() => setShowCart(true)}
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            zIndex: 1000,
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '50px',
            padding: '15px 20px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0,123,255,0.3)'
          }}
        >
          🛒 ตะกร้า ({cart.length})
        </button>
      )}
    </div>
  );
}

// Component สำหรับแสดงสินค้าแต่ละชิ้น
function ProductCard({ product, addToCart }) {
  const [quantity, setQuantity] = useState(1);
  
  const isOutOfStock = product.product_stock === 0;
  
  return (
    <div style={{ 
      backgroundColor: 'white',
      border: '1px solid #ddd',
      borderRadius: '8px',
      overflow: 'hidden',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{ position: 'relative' }}>
        <img
          src={product.product_img}
          alt={product.product_name}
          style={{
            width: '100%',
            height: '200px',
            objectFit: 'cover',
          }}
          onError={(e) => {
            e.target.src = '/images/no-image.png';
          }}
        />
        {isOutOfStock && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '18px'
          }}>
            สินค้าหมด
          </div>
        )}
      </div>
      
      <div style={{ padding: '15px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h5 style={{ 
          margin: '0 0 10px 0',
          fontSize: '16px',
          fontWeight: 'bold',
          lineHeight: '1.3'
        }}>
          {product.product_name}
        </h5>
        
        <p style={{ 
          color: '#666',
          fontSize: '14px',
          margin: '0 0 15px 0',
          lineHeight: '1.4',
          flex: 1
        }}>
          {product.product_detail || 'ไม่มีรายละเอียด'}
        </p>
        
        <div style={{ marginBottom: '10px' }}>
          <span style={{ 
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#e74c3c'
          }}>
            ฿{parseFloat(product.product_price).toFixed(2)}
          </span>
        </div>
        
        <div style={{ marginBottom: '15px' }}>
          <small style={{ 
            color: product.product_stock > 5 ? '#28a745' : 
                   product.product_stock > 0 ? '#ffc107' : '#dc3545',
            fontWeight: 'bold'
          }}>
            คงเหลือ: {product.product_stock} ชิ้น
          </small>
        </div>
        
        {!isOutOfStock && (
          <div>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              marginBottom: '15px',
              gap: '10px'
            }}>
              <label style={{ fontSize: '14px', minWidth: '60px' }}>จำนวน:</label>
              <input
                type="number"
                min="1"
                max={product.product_stock}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(product.product_stock, parseInt(e.target.value) || 1)))}
                style={{
                  width: '70px',
                  padding: '6px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  textAlign: 'center'
                }}
              />
            </div>
            <button 
              onClick={() => addToCart(product, quantity)}
              style={{
                width: '100%',
                padding: '10px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              🛒 เพิ่มในตะกร้า
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Component สำหรับรายการในตะกร้า
function CartItem({ item, updateQuantity, removeItem, maxStock }) {
  return (
    <div style={{ 
      marginBottom: '15px',
      paddingBottom: '15px',
      borderBottom: '1px solid #eee'
    }}>
      <div style={{ display: 'flex', gap: '10px' }}>
        <img 
          src={item.product_img} 
          alt={item.product_name}
          style={{ 
            width: '50px', 
            height: '50px', 
            objectFit: 'cover',
            borderRadius: '4px'
          }}
        />
        <div style={{ flex: 1 }}>
          <h6 style={{ 
            margin: '0 0 5px 0',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            {item.product_name}
          </h6>
          
          <div style={{ 
            color: '#666',
            fontSize: '13px',
            marginBottom: '10px'
          }}>
            ฿{parseFloat(item.product_price).toFixed(2)} / ชิ้น
          </div>
          
          <div style={{ 
            display: 'flex', 
            alignItems: 'center',
            gap: '8px',
            marginBottom: '8px'
          }}>
            <button 
              onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
              style={{
                width: '30px',
                height: '30px',
                border: '1px solid #ddd',
                backgroundColor: '#f8f9fa',
                borderRadius: '4px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              −
            </button>
            
            <span style={{ 
              minWidth: '30px',
              textAlign: 'center',
              fontWeight: 'bold'
            }}>
              {item.quantity}
            </span>
            
            <button 
              onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
              disabled={item.quantity >= maxStock}
              style={{
                width: '30px',
                height: '30px',
                border: '1px solid #ddd',
                backgroundColor: item.quantity >= maxStock ? '#f8f9fa' : '#f8f9fa',
                borderRadius: '4px',
                cursor: item.quantity >= maxStock ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: item.quantity >= maxStock ? 0.5 : 1
              }}
            >
              +
            </button>
            
            <button 
              onClick={() => removeItem(item.product_id)}
              style={{
                marginLeft: '10px',
                padding: '6px 12px',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              ลบ
            </button>
          </div>
          
          <div style={{ 
            textAlign: 'right',
            fontSize: '14px',
            fontWeight: 'bold',
            color: '#28a745'
          }}>
            รวม: ฿{(item.product_price * item.quantity).toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home2;