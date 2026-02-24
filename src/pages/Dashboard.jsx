import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [darkMode, setDarkMode] = useState(false);
  const [cart, setCart] = useState([]);
  const [showCartModal, setShowCartModal] = useState(false);
  const [activeTab, setActiveTab] = useState("products");
  const [stats, setStats] = useState({ revenue: 0, customers: 0 });
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    // Check authentication
    const userData = localStorage.getItem("user");
    if (!userData) {
      navigate("/");
      return;
    }
    setUser(JSON.parse(userData));

    // Load data
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Load products
      const productsRes = await fetch('http://localhost:3000/products');
      if (productsRes.ok) {
        const productsData = await productsRes.json();
        if (productsData.ok) {
          const formattedProducts = productsData.products.map(p => ({
            ...p,
            price: `Rp ${p.price.toLocaleString('id-ID')}`,
            emoji: getEmoji(p.category),
            rating: 4.5,
            image: getImage(p.category)
          }));
          setProducts(formattedProducts);
        }
      }

      // Load categories
      const categoriesRes = await fetch('http://localhost:3000/categories');
      if (categoriesRes.ok) {
        const categoriesData = await categoriesRes.json();
        if (categoriesData.ok) {
          setCategories([{ id: 'all', name: 'Semua' }, ...categoriesData.categories]);
        }
      }

      // Load stats
      const statsRes = await fetch('http://localhost:3000/stats');
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        if (statsData.ok) {
          setStats(statsData);
        }
      }

      // Load transactions
      const transactionsRes = await fetch('http://localhost:3000/transactions');
      if (transactionsRes.ok) {
        const transactionsData = await transactionsRes.json();
        if (transactionsData.ok) {
          setTransactions(transactionsData.transactions || []);
        }
      }

    } catch (error) {
      console.error('Error loading data:', error);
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

  const getImage = (category) => {
    const images = {
      'Smartphone': '/airpods.png',
      'Laptop': '/asusrog.png',
      'Televisi': '/tablet.png',
      'Audio': '/headphone.png',
      'Aksesoris': '/keyboard.png'
    };
    return images[category] || '/case.png';
  };

  const filteredAndSortedProducts = () => {
    let filtered = products.filter(product => {
      const matchesCategory = selectedCategory === "Semua" || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.category.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      } else if (sortBy === "price-low") {
        return parseFloat(a.price.replace(/[^0-9]/g, '')) - parseFloat(b.price.replace(/[^0-9]/g, ''));
      } else if (sortBy === "price-high") {
        return parseFloat(b.price.replace(/[^0-9]/g, '')) - parseFloat(a.price.replace(/[^0-9]/g, ''));
      } else if (sortBy === "rating") {
        return b.rating - a.rating;
      }
      return 0;
    });
  };

  const addToCart = (product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        return [...prevCart, { ...product, quantity: 1 }];
      }
    });
    alert(`${product.name} ditambahkan ke keranjang!`);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.body.classList.toggle('dark-mode', !darkMode);
  };

  const displayProducts = filteredAndSortedProducts();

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
            <p className="subtitle">Dashboard Modern & Interaktif</p>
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

          <div className="filters">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="name">Urutkan: Nama</option>
              <option value="price-low">Harga: Rendah ke Tinggi</option>
              <option value="price-high">Harga: Tinggi ke Rendah</option>
              <option value="rating">Rating Tertinggi</option>
            </select>
          </div>

          <button className="theme-toggle" onClick={toggleDarkMode}>
            {darkMode ? '☀️' : '🌙'}
          </button>

          <div className="cart">
            <button className="btn-cart" onClick={() => setShowCartModal(true)}>
              🛒 Keranjang ({cart.length})
            </button>
          </div>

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

      {/* Sidebar */}
      <div className="dashboard-grid">
        <aside className="sidebar">
          <div className="stats">
            <div className="stat">
              <div className="stat-icon">📊</div>
              <div className="stat-value">{products.length}</div>
              <div className="stat-label">Produk</div>
            </div>
            <div className="stat">
              <div className="stat-icon">�</div>
              <div className="stat-value">Rp {(stats.revenue || 0).toLocaleString('id-ID')}</div>
              <div className="stat-label">Pendapatan</div>
            </div>
            <div className="stat">
              <div className="stat-icon">👥</div>
              <div className="stat-value">{stats.customers || 0}</div>
              <div className="stat-label">Pelanggan</div>
            </div>
          </div>

          <div className="categories">
            <h4>📂 Kategori</h4>
            <ul>
              {categories.map(cat => (
                <li
                  key={cat.id}
                  className={selectedCategory === cat.name ? "active" : ""}
                  onClick={() => setSelectedCategory(cat.name)}
                >
                  {cat.name}
                </li>
              ))}
            </ul>
          </div>

          <div className="tabs">
            <button
              className={`tab ${activeTab === "products" ? "active" : ""}`}
              onClick={() => setActiveTab("products")}
            >
              📦 Produk
            </button>
            <button
              className={`tab ${activeTab === "customers" ? "active" : ""}`}
              onClick={() => setActiveTab("customers")}
            >
              👥 Pelanggan
            </button>
            <button
              className={`tab ${activeTab === "revenue" ? "active" : ""}`}
              onClick={() => setActiveTab("revenue")}
            >
              💰 Pendapatan
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main>
          {activeTab === "products" && (
            <div className="catalog">
              {displayProducts.map(p => (
                <article key={p.id} className="card">
                  <div className="card-badge">⭐ {p.rating}</div>
                  <div className="card-media">
                    <img src={p.image} alt={p.name} className="card-image" />
                  </div>
                  <div className="card-body">
                    <h3>{p.name}</h3>
                    <p className="price">{p.price}</p>
                    <div className="card-rating">
                      {Array(Math.floor(p.rating)).fill('⭐').join('')}
                    </div>
                    <div className="card-actions">
                      <button className="btn-edit">✏️ Edit</button>
                      <button className="btn-add-cart" onClick={() => addToCart(p)}>
                        🛒 Tambah ke Keranjang
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {activeTab === "customers" && (
            <div style={{ padding: '20px' }}>
              <h2>👥 Data Pelanggan</h2>
              <p>Fitur pelanggan akan segera hadir!</p>
            </div>
          )}

          {activeTab === "revenue" && (
            <div style={{ padding: '20px' }}>
              <h2>💰 Laporan Pendapatan</h2>
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '20px',
                borderRadius: '10px',
                marginBottom: '20px'
              }}>
                <h3 style={{ margin: '0 0 10px 0' }}>Total Pendapatan</h3>
                <div style={{ fontSize: '2em', fontWeight: 'bold' }}>
                  Rp {(stats.revenue || 0).toLocaleString('id-ID')}
                </div>
              </div>

              <h3>Daftar Transaksi</h3>
              {transactions.length === 0 ? (
                <p>Belum ada transaksi.</p>
              ) : (
                <div style={{ display: 'grid', gap: '10px' }}>
                  {transactions.map(t => (
                    <div key={t.id} style={{
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      padding: '15px',
                      background: 'white'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <h4 style={{ margin: '0 0 5px 0' }}>Transaksi #{t.id}</h4>
                          <p style={{ margin: '0', color: '#666' }}>
                            {t.user_name || 'Pelanggan'} • {new Date(t.created_at).toLocaleDateString('id-ID')}
                          </p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '1.2em', fontWeight: 'bold', color: '#2e7d32' }}>
                            Rp {(t.total_amount || 0).toLocaleString('id-ID')}
                          </div>
                          <div style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '0.8em',
                            background: t.status === 'completed' ? '#e8f5e8' : '#fff3e0',
                            color: t.status === 'completed' ? '#2e7d32' : '#f57c00'
                          }}>
                            {t.status || 'pending'}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Cart Modal */}
      {showCartModal && (
        <div className="modal-overlay" onClick={() => setShowCartModal(false)}>
          <div className="modal-content cart-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Keranjang Belanja</h2>
              <button className="btn-close" onClick={() => setShowCartModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              {cart.length === 0 ? (
                <p>Keranjang kosong.</p>
              ) : (
                <div className="cart-items">
                  {cart.map(item => (
                    <div key={item.id} className="cart-item">
                      <span>{item.emoji} {item.name}</span>
                      <span>{item.quantity}x {item.price}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowCartModal(false)}>Tutup</button>
              <button className="btn-checkout" disabled={cart.length === 0}>
                Checkout ({cart.length} items)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
