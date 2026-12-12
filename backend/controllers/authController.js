const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

let historyTableReady = false;

async function ensureLoginHistoryTable() {
  if (historyTableReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_login_history (
      id           INT AUTO_INCREMENT PRIMARY KEY,
      admin_id     INT NOT NULL,
      admin_name   VARCHAR(100) NOT NULL,
      admin_email  VARCHAR(150) NOT NULL,
      admin_role   VARCHAR(50) NOT NULL,
      ip_address   VARCHAR(64) DEFAULT NULL,
      user_agent   VARCHAR(255) DEFAULT NULL,
      logged_in_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE,
      INDEX idx_login_history_logged_in_at (logged_in_at)
    )
  `);
  historyTableReady = true;
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  const rawIp = req.socket?.remoteAddress || req.ip || null;
  return rawIp ? String(rawIp).replace(/^::ffff:/, '').slice(0, 64) : null;
}

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const email = req.body.email?.trim();
    const { password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ error: 'Server JWT configuration is missing.' });
    }

    const [rows] = await pool.query('SELECT * FROM admin_users WHERE email = ?', [email]);
    const admin = rows[0];

    if (!admin) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const passwordMatches = await bcrypt.compare(password, admin.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Record login history (non-blocking if table creation/insert hits an unexpected issue)
    try {
      await ensureLoginHistoryTable();
      const ipAddress = getClientIp(req);
      const userAgent = (req.headers['user-agent'] || '').slice(0, 255) || null;
      await pool.query(
        `INSERT INTO admin_login_history (admin_id, admin_name, admin_email, admin_role, ip_address, user_agent)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [admin.id, admin.name, admin.email, admin.role, ipAddress, userAgent]
      );
    } catch (historyErr) {
      console.error('Failed to record login history:', historyErr.message);
    }

    res.json({
      token,
      admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed.', details: err.message });
  }
};

// GET /api/auth/me
exports.me = async (req, res) => {
  res.json({ admin: req.admin });
};

// GET /api/auth/login-history
exports.loginHistory = async (req, res) => {
  try {
    await ensureLoginHistoryTable();
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);
    const [rows] = await pool.query(
      `SELECT id, admin_id, admin_name, admin_email, admin_role, ip_address, user_agent, logged_in_at
       FROM admin_login_history
       ORDER BY logged_in_at DESC, id DESC
       LIMIT ?`,
      [limit]
    );
    res.json({
      lastLogin: rows[0] || null,
      history: rows,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load login history.', details: err.message });
  }
};
