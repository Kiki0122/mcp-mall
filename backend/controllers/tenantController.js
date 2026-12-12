const pool = require('../config/db');
const { slugify, buildUpdateClause } = require('../utils/helpers');
const { serializeImageUrls } = require('../utils/imageUrls');

const TENANT_UPDATE_FIELDS = [
  'name', 'slug', 'category_id', 'description', 'floor', 'unit_number',
  'opening_hours', 'phone', 'is_featured', 'rating', 'logo_url', 'cover_url', 'status',
];

/**
 * Normalizes pagination query parameters to positive integers within safe bounds,
 * preventing NaN or negative offsets in SQL LIMIT/OFFSET clauses.
 */
function parsePagination(page, limit) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  return { page: pageNum, limit: limitNum, offset: (pageNum - 1) * limitNum };
}

/** Coerces rating input into a clamped 0..5 number, or falls back to defaultRating. */
function normalizeRating(value, fallback = null) {
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = Number(value);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(5, Math.max(0, parsed));
}

// GET /api/tenants?search=&category=&page=&limit=&featured=
exports.getAll = async (req, res) => {
  try {
    const { search = '', category = '', featured } = req.query;
    const { page, limit, offset } = parsePagination(req.query.page, req.query.limit);

    // Build dynamic WHERE filters while keeping every user input parameterized
    const where = ["t.status = 'active'"];
    const params = [];

    if (search.trim()) {
      const term = `%${search.trim()}%`;
      where.push('(t.name LIKE ? OR t.description LIKE ?)');
      params.push(term, term);
    }
    if (category) {
      where.push('c.slug = ?');
      params.push(category);
    }
    if (featured === 'true') {
      where.push('t.is_featured = TRUE');
    }

    const whereClause = `WHERE ${where.join(' AND ')}`;

    // Include editable detail columns so the Admin CMS edit form receives complete tenant records
    const [rows] = await pool.query(
      `SELECT t.id, t.name, t.slug, t.category_id, t.description, t.logo_url, t.cover_url,
              t.floor, t.unit_number, t.opening_hours, t.phone, t.rating, t.is_featured, t.status,
              c.name AS category, c.slug AS category_slug
       FROM tenants t
       JOIN categories c ON c.id = t.category_id
       ${whereClause}
       ORDER BY t.is_featured DESC, t.name ASC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM tenants t
       JOIN categories c ON c.id = t.category_id
       ${whereClause}`,
      params
    );

    res.json({
      data: rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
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
       FROM tenants t
       JOIN categories c ON c.id = t.category_id
       WHERE t.slug = ?`,
      [req.params.slug]
    );
    if (!rows.length) return res.status(404).json({ error: 'Tenant not found.' });

    const [promotions] = await pool.query(
      `SELECT * FROM promotions
       WHERE tenant_id = ? AND end_date >= CURDATE()
       ORDER BY start_date ASC`,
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
    const name = req.body.name?.trim();
    const {
      category_id, description, floor, unit_number,
      opening_hours, phone, is_featured, rating, logo_url, cover_url,
    } = req.body;

    if (!name || !category_id) {
      return res.status(400).json({ error: 'Name and category_id are required.' });
    }

    const slug = slugify(name);
    if (!slug) return res.status(400).json({ error: 'Tenant name must contain alphanumeric characters.' });

    const [result] = await pool.query(
      `INSERT INTO tenants
        (name, slug, category_id, description, floor, unit_number, opening_hours, phone, is_featured, rating, logo_url, cover_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        slug,
        category_id,
        description || null,
        floor || null,
        unit_number || null,
        opening_hours || null,
        phone || null,
        Boolean(is_featured),
        normalizeRating(rating, 4.5),
        logo_url || null,
        serializeImageUrls(cover_url),
      ]
    );

    res.status(201).json({ id: result.insertId, slug });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A tenant with a similar name already exists.' });
    }
    res.status(500).json({ error: 'Failed to create tenant.', details: err.message });
  }
};

// PUT /api/tenants/:id (admin)
exports.update = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (payload.cover_url !== undefined) payload.cover_url = serializeImageUrls(payload.cover_url);

    // Keep slug in sync when name is updated; reject blank names
    if (payload.name !== undefined) {
      payload.name = String(payload.name).trim();
      if (!payload.name) return res.status(400).json({ error: 'Tenant name cannot be empty.' });
      payload.slug = slugify(payload.name);
      if (!payload.slug) return res.status(400).json({ error: 'Tenant name must contain alphanumeric characters.' });
    }

    const { updates, params } = buildUpdateClause(payload, TENANT_UPDATE_FIELDS, {
      is_featured: (val) => Boolean(val),
      rating: (val) => normalizeRating(val, 4.5),
      description: (val) => val || null,
      floor: (val) => val || null,
      unit_number: (val) => val || null,
      opening_hours: (val) => val || null,
      phone: (val) => val || null,
      logo_url: (val) => val || null,
      cover_url: (val) => val || null,
    });

    if (!updates.length) return res.status(400).json({ error: 'No fields to update.' });

    params.push(req.params.id);
    const [result] = await pool.query(`UPDATE tenants SET ${updates.join(', ')} WHERE id = ?`, params);
    if (!result.affectedRows) return res.status(404).json({ error: 'Tenant not found.' });

    res.json({ message: 'Tenant updated.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A tenant with a similar name already exists.' });
    }
    res.status(500).json({ error: 'Failed to update tenant.', details: err.message });
  }
};

// DELETE /api/tenants/:id (admin)
exports.remove = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM tenants WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Tenant not found.' });

    res.json({ message: 'Tenant deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete tenant.', details: err.message });
  }
};
