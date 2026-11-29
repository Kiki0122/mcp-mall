const pool = require('../config/db');
const { slugify, buildUpdateClause } = require('../utils/helpers');

// GET /api/categories
exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, COUNT(t.id) AS tenant_count
       FROM categories c
       LEFT JOIN tenants t ON t.category_id = c.id AND t.status = 'active'
       GROUP BY c.id
       ORDER BY c.name ASC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories.', details: err.message });
  }
};

// POST /api/categories (admin)
exports.create = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const icon = req.body.icon?.trim() || null;
    if (!name) return res.status(400).json({ error: 'Category name is required.' });

    const slug = slugify(name);
    if (!slug) return res.status(400).json({ error: 'Category name must contain alphanumeric characters.' });

    const [result] = await pool.query(
      'INSERT INTO categories (name, slug, icon) VALUES (?, ?, ?)',
      [name, slug, icon]
    );
    res.status(201).json({ id: result.insertId, name, slug, icon });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Category name or slug already exists.' });
    }
    res.status(500).json({ error: 'Failed to create category.', details: err.message });
  }
};

// PUT /api/categories/:id (admin)
exports.update = async (req, res) => {
  try {
    // Build partial SET clause so omitted fields stay untouched (and avoid passing `undefined` to mysql2)
    const payload = { ...req.body };
    if (payload.name !== undefined) {
      payload.name = String(payload.name).trim();
      if (!payload.name) return res.status(400).json({ error: 'Category name cannot be empty.' });
      payload.slug = slugify(payload.name);
      if (!payload.slug) return res.status(400).json({ error: 'Category name must contain alphanumeric characters.' });
    }

    const { updates, params } = buildUpdateClause(payload, ['name', 'slug', 'icon'], {
      icon: (val) => (val ? String(val).trim() : null),
    });

    if (!updates.length) return res.status(400).json({ error: 'No fields to update.' });

    params.push(req.params.id);
    const [result] = await pool.query(`UPDATE categories SET ${updates.join(', ')} WHERE id = ?`, params);
    if (!result.affectedRows) return res.status(404).json({ error: 'Category not found.' });

    res.json({ message: 'Category updated.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Category name or slug already exists.' });
    }
    res.status(500).json({ error: 'Failed to update category.', details: err.message });
  }
};

// DELETE /api/categories/:id (admin)
exports.remove = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Category not found.' });

    res.json({ message: 'Category deleted.' });
  } catch (err) {
    res.status(500).json({
      error: 'Failed to delete category. It may still be in use by tenants.',
      details: err.message,
    });
  }
};
