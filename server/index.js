// server entry (supports sqlite and postgres)
const path = require('path');
const express = require('express');
const bcrypt = require('bcrypt');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
const DB_TYPE = (process.env.DB_TYPE || 'sqlite').toLowerCase();

let db = null;
let pgPool = null;

async function connectDb() {
  if (DB_TYPE === 'postgres' || DB_TYPE === 'postgresql') {
    const { Pool } = require('pg');
    pgPool = new Pool({
      host: process.env.PG_HOST || 'localhost',
      port: process.env.PG_PORT ? Number(process.env.PG_PORT) : 5432,
      user: process.env.PG_USER || 'postgres',
      password: process.env.PG_PASSWORD || '',
      database: process.env.PG_DATABASE || 'toko_elektronik'
    });

    try {
      await pgPool.query('SELECT 1');
      console.log('Connected to PostgreSQL at', `${process.env.PG_HOST || 'localhost'}:${process.env.PG_PORT || 5432}`);
    } catch (err) {
      console.error('Failed to connect to PostgreSQL:', err.message);
    }
  } else {
    const sqlite3 = require('sqlite3').verbose();
    const DB_PATH = process.env.DB_PATH
      ? path.resolve(process.env.DB_PATH)
      : path.join(__dirname, '..', 'db', 'database.sqlite');

    db = new sqlite3.Database(DB_PATH, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
      if (err) {
        console.error('Failed to open SQLite database:', DB_PATH, err.message);
      } else {
        console.log('Connected to SQLite database at', DB_PATH);
      }
    });
  }
}

connectDb();

app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    if (pgPool) {
      const r = await pgPool.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public' LIMIT 1");
      return res.json({ ok: true, tablesFound: r.rowCount > 0 });
    }
    db.get("SELECT name FROM sqlite_master WHERE type='table' LIMIT 1", (err, row) => {
      if (err) return res.status(500).json({ ok: false, error: err.message });
      res.json({ ok: true, tablesFound: !!row });
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/tables', async (req, res) => {
  try {
    if (pgPool) {
      const r = await pgPool.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public'");
      return res.json({ ok: true, items: r.rows.map(r => ({ name: r.table_name })) });
    }
    db.all("SELECT name, type FROM sqlite_master WHERE type IN ('table','view')", (err, rows) => {
      if (err) return res.status(500).json({ ok: false, error: err.message });
      res.json({ ok: true, items: rows });
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/users', async (req, res) => {
  try {
    if (pgPool) {
      const r = await pgPool.query('SELECT user_id as id, username FROM users LIMIT 100');
      return res.json({ ok: true, users: r.rows });
    }
    db.all('SELECT user_id as id, username FROM users LIMIT 100', (err, rows) => {
      if (err) return res.status(500).json({ ok: false, error: err.message });
      res.json({ ok: true, users: rows });
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/stats', async (req, res) => {
  try {
    if (pgPool) {
      const revenueRes = await pgPool.query('SELECT SUM(total_amount) as revenue FROM transactions WHERE status = $1', ['paid']);
      const customersRes = await pgPool.query('SELECT COUNT(*) as customers FROM customers');
      const revenue = revenueRes.rows[0].revenue || 0;
      const customers = customersRes.rows[0].customers || 0;
      res.json({ ok: true, revenue, customers });
    } else {
      db.get('SELECT SUM(total_amount) as revenue FROM transactions WHERE status = ?', ['paid'], (err, revenueRow) => {
        if (err) return res.status(500).json({ ok: false, error: err.message });
        db.get('SELECT COUNT(*) as customers FROM customers', (err, customersRow) => {
          if (err) return res.status(500).json({ ok: false, error: err.message });
          const revenue = revenueRow.revenue || 0;
          const customers = customersRow.customers || 0;
          res.json({ ok: true, revenue, customers });
        });
      });
    }
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/customers', async (req, res) => {
  try {
    const query = 'SELECT id, name, email, phone, created_at FROM customers ORDER BY created_at DESC';
    if (pgPool) {
      const r = await pgPool.query(query);
      return res.json({ ok: true, customers: r.rows });
    }
    db.all(query, (err, rows) => {
      if (err) return res.status(500).json({ ok: false, error: err.message });
      res.json({ ok: true, customers: rows });
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/transactions', async (req, res) => {
  try {
    const query = `
      SELECT t.transaction_id as id, t.total_amount, t.payment_method, t.status, t.transaction_date as created_at, u.full_name as user_name
      FROM transactions t
      LEFT JOIN users u ON t.user_id = u.user_id
      ORDER BY t.transaction_date DESC
    `;
    if (pgPool) {
      const r = await pgPool.query(query);
      return res.json({ ok: true, transactions: r.rows });
    }
    db.all(query, (err, rows) => {
      if (err) return res.status(500).json({ ok: false, error: err.message });
      res.json({ ok: true, transactions: rows });
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/products', async (req, res) => {
  try {
    const query = `
      SELECT p.product_id as id, p.name, p.price, p.stock, p.description, c.name as category
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      ORDER BY p.created_at DESC
    `;
    if (pgPool) {
      const r = await pgPool.query(query);
      return res.json({ ok: true, products: r.rows });
    }
    db.all(query, (err, rows) => {
      if (err) return res.status(500).json({ ok: false, error: err.message });
      res.json({ ok: true, products: rows });
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/categories', async (req, res) => {
  try {
    const query = 'SELECT category_id as id, name FROM categories ORDER BY name';
    if (pgPool) {
      const r = await pgPool.query(query);
      return res.json({ ok: true, categories: r.rows });
    }
    db.all(query, (err, rows) => {
      if (err) return res.status(500).json({ ok: false, error: err.message });
      res.json({ ok: true, categories: rows });
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const query = 'SELECT user_id, username, password, full_name, role FROM users WHERE username = ? AND is_active = 1';
    if (pgPool) {
      const r = await pgPool.query(query, [username]);
      const user = r.rows[0];
      if (!user) return res.status(401).json({ ok: false, error: 'Invalid credentials' });
      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) return res.status(401).json({ ok: false, error: 'Invalid credentials' });
      res.json({ ok: true, user: { id: user.user_id, username: user.username, fullName: user.full_name, role: user.role } });
    } else {
      db.get(query, [username], async (err, user) => {
        if (err) return res.status(500).json({ ok: false, error: err.message });
        if (!user) return res.status(401).json({ ok: false, error: 'Invalid credentials' });
        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) return res.status(401).json({ ok: false, error: 'Invalid credentials' });
        res.json({ ok: true, user: { id: user.user_id, username: user.username, fullName: user.full_name, role: user.role } });
      });
    }
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/register', async (req, res) => {
  try {
    const { username, password, fullName } = req.body;

    // Validate input
    if (!username || !password || !fullName) {
      return res.status(400).json({ ok: false, error: 'Username, password, and full name are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ ok: false, error: 'Password must be at least 6 characters long' });
    }

    // Check if user already exists
    const checkQuery = 'SELECT user_id FROM users WHERE username = ?';
    if (pgPool) {
      const existing = await pgPool.query(checkQuery, [username]);
      if (existing.rows.length > 0) {
        return res.status(409).json({ ok: false, error: 'Username already exists' });
      }

      // Hash password and insert user
      const hashedPassword = await bcrypt.hash(password, 10);
      const insertQuery = 'INSERT INTO users (username, password, full_name, role, is_active) VALUES ($1, $2, $3, $4, $5) RETURNING user_id';
      const result = await pgPool.query(insertQuery, [username, hashedPassword, fullName, 'pelanggan', 1]);
      res.json({ ok: true, user: { id: result.rows[0].user_id, username, fullName, role: 'pelanggan' } });
    } else {
      db.get(checkQuery, [username], async (err, existing) => {
        if (err) return res.status(500).json({ ok: false, error: err.message });
        if (existing) return res.status(409).json({ ok: false, error: 'Username already exists' });

        // Hash password and insert user
        const hashedPassword = await bcrypt.hash(password, 10);
        const insertQuery = 'INSERT INTO users (username, password, full_name, role, is_active) VALUES (?, ?, ?, ?, ?)';
        db.run(insertQuery, [username, hashedPassword, fullName, 'pelanggan', 1], function(err) {
          if (err) return res.status(500).json({ ok: false, error: err.message });
          res.json({ ok: true, user: { id: this.lastID, username, fullName, role: 'pelanggan' } });
        });
      });
    }
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/transactions', async (req, res) => {
  try {
    const { userId, totalAmount, paymentMethod, details } = req.body;
    if (pgPool) {
      // Start transaction
      const client = await pgPool.connect();
      try {
        await client.query('BEGIN');
        const transRes = await client.query(
          'INSERT INTO transactions (user_id, total_amount, payment_method, status) VALUES ($1, $2, $3, $4) RETURNING transaction_id',
          [userId, totalAmount, paymentMethod, 'paid']
        );
        const transactionId = transRes.rows[0].transaction_id;
        for (const detail of details) {
          await client.query(
            'INSERT INTO transaction_details (transaction_id, product_id, quantity, subtotal) VALUES ($1, $2, $3, $4)',
            [transactionId, detail.productId, detail.quantity, detail.subtotal]
          );
          // Update stock
          await client.query('UPDATE products SET stock = stock - $1 WHERE product_id = $2', [detail.quantity, detail.productId]);
        }
        await client.query('COMMIT');
        res.json({ ok: true, transactionId });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    } else {
      // SQLite transaction
      db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        db.run(
          'INSERT INTO transactions (user_id, total_amount, payment_method, status) VALUES (?, ?, ?, ?)',
          [userId, totalAmount, paymentMethod, 'paid'],
          function(err) {
            if (err) {
              db.run('ROLLBACK');
              return res.status(500).json({ ok: false, error: err.message });
            }
            const transactionId = this.lastID;
            let completed = 0;
            details.forEach((detail, index) => {
              db.run(
                'INSERT INTO transaction_details (transaction_id, product_id, quantity, subtotal) VALUES (?, ?, ?, ?)',
                [transactionId, detail.productId, detail.quantity, detail.subtotal],
                (err) => {
                  if (err) {
                    db.run('ROLLBACK');
                    return res.status(500).json({ ok: false, error: err.message });
                  }
                  db.run('UPDATE products SET stock = stock - ? WHERE product_id = ?', [detail.quantity, detail.productId]);
                  completed++;
                  if (completed === details.length) {
                    db.run('COMMIT', (err) => {
                      if (err) return res.status(500).json({ ok: false, error: err.message });
                      res.json({ ok: true, transactionId });
                    });
                  }
                }
              );
            });
          }
        );
      });
    }
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

const server = app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

process.on('SIGINT', async () => {
  console.log('Shutting down server...');
  server.close(async () => {
    try {
      if (db) db.close();
      if (pgPool) await pgPool.end();
    } catch (e) {
      // ignore
    }
    process.exit(0);
  });
});
