import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem("user")) || { username: "Pengunjung" };
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({});
  const [cart, setCart] = useState([]);
  const [showCartModal, setShowCartModal] = useState(false);
  const [stats, setStats] = useState({ revenue: 0, customers: 0 });
  const [customers, setCustomers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [activeTab, setActiveTab] = useState("products");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [filterRating, setFilterRating] = useState(0);
  const [darkMode, setDarkMode] = useState(false);
  const [showParticles, setShowParticles] = useState(true);
  const [wishlist, setWishlist] = useState([]);
  const [showWishlist, setShowWishlist] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Check if user is logged in
    const user = localStorage.getItem("user");
    if (!user) {
      navigate("/");
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch products
      try {
        const productsRes = await fetch('http://localhost:3000/products');
        if (productsRes.ok) {
          const productsData = await productsRes.json();
          if (productsData.ok) {
            const formattedProducts = productsData.products.map(p => ({
              ...p,
              price: `Rp ${p.price.toLocaleString('id-ID')}`,
              emoji: getEmojiForCategory(p.category),
              rating: 4.5,
              image: getImageForCategory(p.category)
            }));
            setProducts(formattedProducts);
          }
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      }

      // Fetch categories
      try {
        const categoriesRes = await fetch('http://localhost:3000/categories');
        if (categoriesRes.ok) {
          const categoriesData = await categoriesRes.json();
          if (categoriesData.ok) {
            setCategories([{ id: 'all', name: 'Semua' }, ...categoriesData.categories]);
          }
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      }

      // Fetch stats
      try {
        const statsRes = await fetch('http://localhost:3000/stats');
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          if (statsData.ok) {
            setStats(statsData);
          }
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }

      // Fetch customers
      try {
        const customersRes = await fetch('http://localhost:3000/customers');
        if (customersRes.ok) {
          const customersData = await customersRes.json();
          if (customersData.ok) {
            setCustomers(customersData.customers);
          }
        }
      } catch (error) {
        console.error('Error fetching customers:', error);
      }

      // Fetch transactions
      try {
        const transactionsRes = await fetch('http://localhost:3000/transactions');
        if (transactionsRes.ok) {
          const transactionsData = await transactionsRes.json();
          if (transactionsData.ok) {
            setTransactions(transactionsData.transactions);
          }
        }
      } catch (error) {
        console.error('Error fetching transactions:', error);
      }

    } catch (error) {
      console.error('General error in fetchData:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEmojiForCategory = (category) => {
    const emojiMap = {
      'Smartphone': '📱',
      'Laptop': '💻',
      'Televisi': '📺',
      'Audio': '🎧',
      'Aksesoris': '🔌'
    };
    return emojiMap[category] || '📦';
  };

  const getImageForCategory = (category) => {
    const imageMap = {
      'Smartphone': '/airpods.png',
      'Laptop': '/asusrog.png',
      'Televisi': '/tablet.png',
      'Audio': '/headphone.png',
      'Aksesoris': '/keyboard.png'
    };
    return imageMap[category] || '/case.png';
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setFormData({ ...product });
    setShowEditModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveEdit = () => {
    setProducts(prev => prev.map(p => p.id === formData.id ? formData : p));
    setShowEditModal(false);
    setEditingProduct(null);
    setFormData({});
  };

  const handleDeleteProduct = (productId) => {
    if (window.confirm("Yakin ingin menghapus produk ini?")) {
      setProducts(prev => prev.filter(p => p.id !== productId));
      setShowEditModal(false);
    }
  };

  const addToCart = (product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        showNotification(`${product.name} quantity increased!`, 'info');
        return prevCart.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        showNotification(`${product.name} added to cart!`, 'success');
        return [...prevCart, { ...product, quantity: 1 }];
      }
    });
  };

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      setCart(prevCart => prevCart.filter(item => item.id !== productId));
    } else {
      setCart(prevCart => prevCart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      ));
    }
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (parseFloat(item.price.replace(/[^0-9]/g, '')) * item.quantity), 0);
  };

  const toggleWishlist = (product) => {
    setWishlist(prev => {
      const exists = prev.find(item => item.id === product.id);
      if (exists) {
        showNotification(`${product.name} removed from wishlist`, 'info');
        return prev.filter(item => item.id !== product.id);
      } else {
        showNotification(`${product.name} added to wishlist! ❤️`, 'success');
        return [...prev, product];
      }
    });
  };

  const showNotification = (message, type = 'success') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  };

  const filteredAndSortedProducts = () => {
    let filtered = products.filter(product => {
      const matchesCategory = selectedCategory === "Semua" || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRating = product.rating >= filterRating;
      return matchesCategory && matchesSearch && matchesRating;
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

  const handleCheckout = async () => {
    if (cart.length === 0) return alert("Keranjang kosong!");
    try {
      const totalAmount = getTotalPrice();
      const response = await fetch('http://localhost:3000/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userData.id,
          totalAmount,
          paymentMethod: 'Tunai', // Default
          details: cart.map(item => ({
            productId: item.id,
            quantity: item.quantity,
            subtotal: parseFloat(item.price.replace(/[^0-9]/g, '')) * item.quantity
          }))
        })
      });
      const data = await response.json();
      if (data.ok) {
        alert("Pembelian berhasil!");
        setCart([]);
        fetchData(); // Refresh stats
      } else {
        alert("Gagal melakukan pembelian: " + data.error);
      }
    } catch (error) {
      alert("Terjadi kesalahan saat checkout");
    }
  };

  const filteredProducts = selectedCategory === "Semua" 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  const displayProducts = filteredAndSortedProducts();

  if (loading) {
    return (
      <div className="dashboard-root">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <h2>Loading Dashboard...</h2>
          <p>Please wait while we fetch your data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-root">
      {showParticles && (
        <div className="particles">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="particle"></div>
          ))}
        </div>
      )}
      <header className="dash-header">
        <div className="brand-left">
          <div className="logo">🏪</div>
          <div>
            <h1>GIRINDRA STORE</h1>
            <p className="subtitle">Gadget & Elektronik Terpercaya</p>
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
            <select value={filterRating} onChange={(e) => setFilterRating(Number(e.target.value))}>
              <option value={0}>Semua Rating</option>
              <option value={4}>4+ Bintang</option>
              <option value={4.5}>4.5+ Bintang</option>
              <option value={5}>5 Bintang</option>
            </select>
          </div>
          <button className="theme-toggle" onClick={toggleDarkMode}>
            {darkMode ? '☀️' : '🌙'}
          </button>
          <button className="theme-toggle" onClick={() => setShowParticles(!showParticles)} title="Toggle Particles">
            {showParticles ? '✨' : '🌟'}
          </button>
          <button className="theme-toggle" onClick={() => setShowWishlist(!showWishlist)} title="Wishlist">
            ❤️ ({wishlist.length})
          </button>
          <div className="cart">
            <button className="btn-cart" onClick={() => setShowCartModal(true)}>
              🛒 Keranjang ({cart.length})
            </button>
          </div>
          <div className="user">
            <div className="avatar">{String(userData.fullName || userData.username).charAt(0)}</div>
            <span>{userData.fullName || userData.username}</span>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>

      <div className="dashboard-grid">
        <aside className="sidebar">
          <div className="stats">
            <div className="stat">
              <div className="stat-icon">📊</div>
              <div className="stat-value">{products.length}</div>
              <div className="stat-label">Produk</div>
            </div>
            <div className="stat">
              <div className="stat-icon">💰</div>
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
                  onClick={() => setSelectedCategory(cat.name)}
                  className={selectedCategory === cat.name ? "active" : ""}
                >
                  {cat.name === "Semua" && "🌍"} 
                  {cat.name === "Smartphone" && "📱"} 
                  {cat.name === "Laptop" && "💻"} 
                  {cat.name === "Televisi" && "📺"} 
                  {cat.name === "Audio" && "🎧"} 
                  {cat.name === "Aksesoris" && "🔌"} 
                  {" " + cat.name}
                </li>
              ))}
            </ul>
          </div>

          <div className="quick-stats">
            <h4>📈 Quick Stats</h4>
            <div className="mini-stat">Terbaru: Tablet Pro 11</div>
            <div className="mini-stat">Rata-rata: 4.6 ⭐</div>
          </div>
        </aside>

        <main className="catalog">
          <div className="tabs">
            <button 
              className={`tab ${activeTab === "products" ? "active" : ""}`} 
              onClick={() => setActiveTab("products")}
            >
              🛍️ Produk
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

          {activeTab === "products" && (
            <>
              {displayProducts.map(p => (
                <article key={p.id} className="card">
                  <div className="card-badge">⭐ {p.rating}</div>
                  <div className="card-media"><img src={p.image} alt={p.name} className="card-image" /></div>
                  <div className="card-body">
                    <h3>{p.name}</h3>
                    <p className="price">{p.price}</p>
                    <div className="card-rating">{Array(Math.floor(p.rating)).fill('⭐').join('')}</div>
                    <div className="card-actions">
                      <button 
                        className={`btn-wishlist ${isInWishlist(p.id) ? 'active' : ''}`} 
                        onClick={() => toggleWishlist(p)}
                      >
                        {isInWishlist(p.id) ? '❤️' : '🤍'} Wishlist
                      </button>
                      <button className="btn-edit" onClick={() => handleEditClick(p)}>✏️ Edit</button>
                      <button className="btn-add-cart" onClick={() => addToCart(p)}>🛒 Tambah ke Keranjang</button>
                    </div>
                  </div>
                </article>
              ))}
            </>
          )}

          {activeTab === "customers" && (
            <div className="customers-list">
              {customers.map(c => (
                <div key={c.id} className="customer-card">
                  <div className="customer-info">
                    <h3>{c.name}</h3>
                    <p>📧 {c.email}</p>
                    <p>📞 {c.phone}</p>
                    <p>📅 {new Date(c.created_at).toLocaleDateString('id-ID')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "revenue" && (
            <div className="revenue-section">
              <div className="revenue-summary">
                <h2>Total Pendapatan: Rp {stats.revenue.toLocaleString('id-ID')}</h2>
              </div>
              <div className="transactions-list">
                <h3>Daftar Transaksi</h3>
                {transactions.map(t => (
                  <div key={t.id} className="transaction-card">
                    <div className="transaction-info">
                      <h4>ID Transaksi: {t.id}</h4>
                      <p>👤 {t.user_name}</p>
                      <p>💵 Rp {t.total_amount.toLocaleString('id-ID')}</p>
                      <p>💳 {t.payment_method}</p>
                      <p>📊 Status: {t.status}</p>
                      <p>📅 {new Date(t.created_at).toLocaleDateString('id-ID')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Produk</h2>
              <button className="btn-close" onClick={() => setShowEditModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Nama Produk</label>
                <input type="text" name="name" value={formData.name || ""} onChange={handleFormChange} />
              </div>
              <div className="form-group">
                <label>Harga</label>
                <input type="text" name="price" value={formData.price || ""} onChange={handleFormChange} />
              </div>
              <div className="form-group">
                <label>Kategori</label>
                <select name="category" value={formData.category || ""} onChange={handleFormChange}>
                  <option value="Smartphone">Smartphone</option>
                  <option value="Audio">Audio</option>
                  <option value="Wearables">Wearables</option>
                  <option value="Aksesoris">Aksesoris</option>
                </select>
              </div>
              <div className="form-group">
                <label>Rating</label>
                <input type="number" name="rating" min="0" max="5" step="0.1" value={formData.rating || ""} onChange={handleFormChange} />
              </div>
              <div className="form-group">
                <label>URL Gambar</label>
                <input type="text" name="image" value={formData.image || ""} onChange={handleFormChange} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-delete" onClick={() => handleDeleteProduct(editingProduct.id)}>🗑️ Hapus</button>
              <button className="btn-cancel" onClick={() => setShowEditModal(false)}>Batal</button>
              <button className="btn-save" onClick={handleSaveEdit}>💾 Simpan</button>
            </div>
          </div>
        </div>
      )}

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
                      <img src={item.image} alt={item.name} className="cart-item-image" />
                      <div className="cart-item-details">
                        <h4>{item.name}</h4>
                        <p>{item.price}</p>
                        <div className="quantity-controls">
                          <button onClick={() => updateCartQuantity(item.id, item.quantity - 1)}>-</button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateCartQuantity(item.id, item.quantity + 1)}>+</button>
                        </div>
                      </div>
                      <button className="btn-remove" onClick={() => updateCartQuantity(item.id, 0)}>🗑️</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <div className="cart-total">Total: Rp {getTotalPrice().toLocaleString('id-ID')}</div>
              <button className="btn-cancel" onClick={() => setShowCartModal(false)}>Tutup</button>
              <button className="btn-checkout" onClick={handleCheckout} disabled={cart.length === 0}>Checkout</button>
            </div>
          </div>
        </div>
      )}

      {showWishlist && (
        <div className="modal-overlay" onClick={() => setShowWishlist(false)}>
          <div className="modal-content wishlist-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>❤️ Wishlist Saya</h2>
              <button className="btn-close" onClick={() => setShowWishlist(false)}>✕</button>
            </div>
            <div className="modal-body">
              {wishlist.length === 0 ? (
                <p>Wishlist kosong. Tambahkan produk favorit Anda!</p>
              ) : (
                <div className="wishlist-items">
                  {wishlist.map(item => (
                    <div key={item.id} className="wishlist-item">
                      <img src={item.image} alt={item.name} className="wishlist-item-image" />
                      <div className="wishlist-item-details">
                        <h4>{item.name}</h4>
                        <p>{item.price}</p>
                        <div className="wishlist-rating">{Array(Math.floor(item.rating)).fill('⭐').join('')}</div>
                      </div>
                      <div className="wishlist-actions">
                        <button className="btn-add-cart" onClick={() => { addToCart(item); toggleWishlist(item); }}>🛒 Tambah ke Keranjang</button>
                        <button className="btn-remove-wishlist" onClick={() => toggleWishlist(item)}>🗑️ Hapus</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowWishlist(false)}>Tutup</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      <div className="toast-container">
        {notifications.map(notification => (
          <div key={notification.id} className={`toast toast-${notification.type}`}>
            {notification.message}
          </div>
        ))}
      </div>
    </div>
  );
}
