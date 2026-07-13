const pool = require('../config/db');

// GET /api/promotions?active=true
exports.getAll = async (req, res) => {
  try {
    const { active } = req.query;
    const where = active === 'true' ? 'WHERE p.end_date >= CURDATE()' : '';
    const [rows] = await pool.query(
      `SELECT p.*, t.name AS tenant_name, t.logo_url AS tenant_logo, t.slug AS tenant_slug
       FROM promotions p
       LEFT JOIN tenants t ON t.id = p.tenant_id
       ${where}
       ORDER BY p.start_date DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch promotions.', details: err.message });
  }
};

// POST /api/promotions (admin)
exports.create = async (req, res) => {
  try {
    const { tenant_id, title, description, discount, banner_url, start_date, end_date } = req.body;
    if (!title || !start_date || !end_date) {
      return res.status(400).json({ error: 'title, start_date and end_date are required.' });
    }
    const [result] = await pool.query(
      `INSERT INTO promotions (tenant_id, title, description, discount, banner_url, start_date, end_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [tenant_id || null, title, description || null, discount || null, banner_url || null, start_date, end_date]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create promotion.', details: err.message });
  }
};

// DELETE /api/promotions/:id (admin)
exports.remove = async (req, res) => {
  try {
    await pool.query('DELETE FROM promotions WHERE id = ?', [req.params.id]);
    res.json({ message: 'Promotion deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete promotion.', details: err.message });
  }
};
