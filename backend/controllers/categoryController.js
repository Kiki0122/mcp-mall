const pool = require('../config/db');
const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// GET /api/categories
exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, COUNT(t.id) AS tenant_count
       FROM categories c
       LEFT JOIN tenants t ON t.category_id = c.id AND t.status = 'active'
       GROUP BY c.id ORDER BY c.name ASC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories.', details: err.message });
  }
};

// POST /api/categories (admin)
exports.create = async (req, res) => {
  try {
    const { name, icon } = req.body;
    if (!name) return res.status(400).json({ error: 'Category name is required.' });
    const slug = slugify(name);
    const [result] = await pool.query(
      'INSERT INTO categories (name, slug, icon) VALUES (?, ?, ?)',
      [name, slug, icon || null]
    );
    res.status(201).json({ id: result.insertId, name, slug, icon });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create category.', details: err.message });
  }
};

// PUT /api/categories/:id (admin)
exports.update = async (req, res) => {
  try {
    const { name, icon } = req.body;
    const slug = name ? slugify(name) : undefined;
    await pool.query(
      'UPDATE categories SET name = COALESCE(?, name), slug = COALESCE(?, slug), icon = COALESCE(?, icon) WHERE id = ?',
      [name, slug, icon, req.params.id]
    );
    res.json({ message: 'Category updated.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update category.', details: err.message });
  }
};

// DELETE /api/categories/:id (admin)
exports.remove = async (req, res) => {
  try {
    await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ message: 'Category deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete category. It may still be in use by tenants.', details: err.message });
  }
};
