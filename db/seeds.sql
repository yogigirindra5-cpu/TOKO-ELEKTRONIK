-- Seed users (passwords stored as bcrypt hashes)
INSERT OR IGNORE INTO users (user_id, username, password, full_name, role, is_active) VALUES
  (1, 'admin', '$2b$10$9AR9pP64vIEV3Ta/WNFf.uhTA4nFCGQVxuWaW/O8rbBkeD5BLMPSO', 'Admin Utama', 'admin', 1),
  (2, 'kasir', '$2b$10$9AR9pP64vIEV3Ta/WNFf.uhTA4nFCGQVxuWaW/O8rbBkeD5BLMPSO', 'Kasir Satu', 'kasir', 1);

-- Seed categories with explicit ids so products can reference them
INSERT OR IGNORE INTO categories (category_id, name, description) VALUES
  (1, 'Smartphone', 'Produk handphone dan aksesorisnya'),
  (2, 'Laptop', 'Laptop dan notebook berbagai merk'),
  (3, 'Televisi', 'Smart TV LED, OLED, QLED'),
  (4, 'Audio', 'Speaker, headphone, sound system'),
  (5, 'Aksesoris', 'Charger, kabel, mouse, keyboard');

-- Seed products with explicit product_id values
INSERT OR IGNORE INTO products (product_id, category_id, name, price, stock, description) VALUES
  (1, 1, 'Samsung Galaxy S23', 12500000, 20, 'Smartphone flagship Samsung 2023'),
  (2, 1, 'iPhone 14 Pro', 18000000, 15, 'Smartphone Apple dengan kamera ProMotion'),
  (3, 2, 'ASUS ROG Strix G15', 21000000, 10, 'Laptop gaming Ryzen 7 + RTX 3060'),
  (4, 2, 'MacBook Air M2', 17000000, 12, 'Laptop ringkas dengan chip M2'),
  (5, 3, 'Samsung 55" QLED Smart TV', 9000000, 7, 'Smart TV 55 inch QLED 4K HDR'),
  (6, 3, 'LG 43" UHD Smart TV', 5500000, 10, 'Smart TV 43 inch 4K UHD'),
  (7, 4, 'Sony WH-1000XM5', 5600000, 18, 'Headphone noise cancelling terbaik'),
  (8, 4, 'JBL Charge 5', 2300000, 25, 'Portable speaker waterproof bass mantap'),
  (9, 5, 'Baseus 65W Fast Charger', 350000, 50, 'Charger fast charging untuk laptop & HP'),
  (10, 5, 'Logitech MX Master 3S', 1500000, 30, 'Mouse premium untuk produktivitas');

-- Example transactions
INSERT OR IGNORE INTO transactions (transaction_id, user_id, total_amount, payment_method, status) VALUES
  (1, 1, 165000, 'Tunai', 'paid'),
  (2, 2, 120000, 'Transfer', 'paid');

-- Update (kept here to match original script intent)
UPDATE transactions SET user_id = 2 WHERE transaction_id = 2;

-- Transaction details
INSERT OR IGNORE INTO transaction_details (detail_id, transaction_id, product_id, quantity, subtotal) VALUES
  (1, 1, 1, 1, 85000),
  (2, 1, 4, 1, 80000),
  (3, 2, 3, 1, 120000);

-- Initial inventory movements (reflect current stock)
INSERT OR IGNORE INTO inventory_movements (product_id, change, reason) VALUES
  (1, 50, 'initial stock'),
  (2, 20, 'initial stock'),
  (3, 100, 'initial stock');

-- Example setting
INSERT OR IGNORE INTO settings (key, value) VALUES
  ('store_name', 'Toko Elektronik'),
  ('currency', 'IDR');

-- Seed customers
INSERT OR IGNORE INTO customers (id, name, email, phone) VALUES
  (1, 'Ahmad Surya', 'ahmad@example.com', '081234567890'),
  (2, 'Budi Santoso', 'budi@example.com', '081234567891'),
  (3, 'Citra Dewi', 'citra@example.com', '081234567892');
