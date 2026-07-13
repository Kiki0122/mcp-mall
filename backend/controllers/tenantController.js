const pool = require('../config/db');
const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// GET /api/tenants?search=&category=&page=&limit=&featured=
exports.getAll = async (req, res) => {
  try {
    const { search = '', category = '', featured, page = 1, limit = 12 } = req.query;
    const offset = (Math.max(1, Number(page)) - 1) * Number(limit);

    const where = ["t.status = 'active'"];
    const params = [];

    if (search) {
      where.push('(t.name LIKE ? OR t.description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    if (category) {
      where.push('c.slug = ?');
      params.push(category);
    }
    if (featured === 'true') {
      where.push('t.is_featured = TRUE');
    }

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT t.id, t.name, t.slug, t.logo_url, t.cover_url, t.floor, t.rating,
              t.is_featured, c.name AS category, c.slug AS category_slug
       FROM tenants t
       JOIN categories c ON c.id = t.category_id
       ${whereClause}
       ORDER BY t.is_featured DESC, t.name ASC
       LIMIT ? OFFSET ?`,
      [...params, Number(limit), offset]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM tenants t JOIN categories c ON c.id = t.category_id ${whereClause}`,
      params
    );

    res.json({
      data: rows,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tenants.', details: err.message });
  }
};

// GET /api/tenants/:slug
exports.getBySlug = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.*, c.name AS category, c.slug AS category_slug
       FROM tenants t JOIN categories c ON c.id = t.category_id
       WHERE t.slug = ?`,
      [req.params.slug]
    );
    if (!rows.length) return res.status(404).json({ error: 'Tenant not found.' });

    const [promotions] = await pool.query(
      `SELECT * FROM promotions WHERE tenant_id = ? AND end_date >= CURDATE() ORDER BY start_date ASC`,
      [rows[0].id]
    );

    res.json({ ...rows[0], promotions });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tenant.', details: err.message });
  }
};

// POST /api/tenants (admin)
exports.create = async (req, res) => {
  try {
    const {
      name, category_id, description, floor, unit_number,
      opening_hours, phone, is_featured, rating, logo_url, cover_url,
    } = req.body;

    if (!name || !category_id) {
      return res.status(400).json({ error: 'Name and category_id are required.' });
    }

    const slug = slugify(name);
    const [result] = await pool.query(
      `INSERT INTO tenants
        (name, slug, category_id, description, floor, unit_number, opening_hours, phone, is_featured, rating, logo_url, cover_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, slug, category_id, description || null, floor || null, unit_number || null,
        opening_hours || null, phone || null, !!is_featured, rating || 4.5,
        logo_url || null, cover_url || null]
    );

    res.status(201).json({ id: result.insertId, slug });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create tenant.', details: err.message });
  }
};

// PUT /api/tenants/:id (admin)
exports.update = async (req, res) => {
  try {
    const fields = [
      'name', 'category_id', 'description', 'floor', 'unit_number',
      'opening_hours', 'phone', 'is_featured', 'rating', 'logo_url', 'cover_url', 'status',
    ];
    const updates = [];
    const params = [];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = ?`);
        params.push(req.body[field]);
      }
    });

    if (req.body.name) {
      updates.push('slug = ?');
      params.push(slugify(req.body.name));
    }

    if (!updates.length) return res.status(400).json({ error: 'No fields to update.' });

    params.push(req.params.id);
    await pool.query(`UPDATE tenants SET ${updates.join(', ')} WHERE id = ?`, params);
    res.json({ message: 'Tenant updated.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update tenant.', details: err.message });
  }
};

// DELETE /api/tenants/:id (admin)
exports.remove = async (req, res) => {
  try {
    await pool.query('DELETE FROM tenants WHERE id = ?', [req.params.id]);
    res.json({ message: 'Tenant deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete tenant.', details: err.message });
  }
};
