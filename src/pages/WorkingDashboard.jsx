import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

export default function WorkingDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Check authentication
    const userData = localStorage.getItem("user");
    if (!userData) {
      navigate("/");
      return;
    }
    setUser(JSON.parse(userData));

    // Load products
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await fetch('http://localhost:3000/products');
      if (response.ok) {
        const data = await response.json();
        if (data.ok) {
          const formattedProducts = data.products.map(p => ({
            ...p,
            price: `Rp ${p.price.toLocaleString('id-ID')}`,
            emoji: getEmoji(p.category)
          }));
          setProducts(formattedProducts);
        }
      }
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEmoji = (category) => {
    const emojis = {
      'Smartphone': '📱',
      'Laptop': '💻',
      'Televisi': '📺',
      'Audio': '🎧',
      'Aksesoris': '🔌'
    };
    return emojis[category] || '📦';
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.body.classList.toggle('dark-mode', !darkMode);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white'
      }}>
        <div>
          <div style={{
            width: '50px',
            height: '50px',
            border: '4px solid rgba(255,255,255,0.3)',
            borderTop: '4px solid white',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }}></div>
          <h2>Loading Dashboard...</h2>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="dashboard-root">
      {/* Header */}
      <header className="dash-header">
        <div className="brand-left">
          <div className="logo">🏪</div>
          <div>
            <h1>GIRINDRA STORE</h1>
            <p className="subtitle">Dashboard Berfungsi!</p>
          </div>
        </div>

        <div className="header-controls">
          <div className="search">
            <input
              type="search"
              placeholder="Cari produk..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button className="theme-toggle" onClick={toggleDarkMode}>
            {darkMode ? '☀️' : '🌙'}
          </button>

          <div className="user">
            <div className="avatar">
              {user ? user.fullName.charAt(0) : 'U'}
            </div>
            <span>{user ? user.fullName : 'User'}</span>
            <button
              className="btn-logout"
              onClick={() => {
                localStorage.removeItem("user");
                navigate("/");
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div style={{ padding: '20px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '20px',
          marginTop: '20px'
        }}>
          {filteredProducts.map(product => (
            <div key={product.id} style={{
              background: 'rgba(255,255,255,0.95)',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
              transition: 'transform 0.2s',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-5px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            >
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>
                {product.emoji}
              </div>
              <h3 style={{ margin: '0 0 10px', fontSize: '18px' }}>
                {product.name}
              </h3>
              <p style={{
                margin: '0 0 10px',
                color: '#666',
                fontSize: '14px'
              }}>
                {product.category}
              </p>
              <p style={{
                margin: '0',
                fontWeight: 'bold',
                color: '#2e7d32',
                fontSize: '16px'
              }}>
                {product.price}
              </p>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#666'
          }}>
            <h3>Tidak ada produk ditemukan</h3>
            <p>Coba ubah kata kunci pencarian</p>
          </div>
        )}
      </div>
    </div>
  );
}