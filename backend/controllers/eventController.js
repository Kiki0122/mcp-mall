const pool = require('../config/db');
const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// GET /api/events?upcoming=true
exports.getAll = async (req, res) => {
  try {
    const { upcoming } = req.query;
    const where = upcoming === 'true' ? 'WHERE end_date >= NOW()' : '';
    const [rows] = await pool.query(
      `SELECT * FROM events ${where} ORDER BY start_date ASC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch events.', details: err.message });
  }
};

// GET /api/events/:slug
exports.getBySlug = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM events WHERE slug = ?', [req.params.slug]);
    if (!rows.length) return res.status(404).json({ error: 'Event not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch event.', details: err.message });
  }
};

// POST /api/events (admin)
exports.create = async (req, res) => {
  try {
    const { title, description, banner_url, location, start_date, end_date } = req.body;
    if (!title || !start_date || !end_date) {
      return res.status(400).json({ error: 'title, start_date and end_date are required.' });
    }
    const slug = slugify(title);
    const [result] = await pool.query(
      `INSERT INTO events (title, slug, description, banner_url, location, start_date, end_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, slug, description || null, banner_url || null, location || null, start_date, end_date]
    );
    res.status(201).json({ id: result.insertId, slug });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create event.', details: err.message });
  }
};

// PUT /api/events/:id (admin)
exports.update = async (req, res) => {
  try {
    const fields = ['title', 'description', 'banner_url', 'location', 'start_date', 'end_date'];
    const updates = [];
    const params = [];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) { updates.push(`${f} = ?`); params.push(req.body[f]); }
    });
    if (req.body.title) { updates.push('slug = ?'); params.push(slugify(req.body.title)); }
    if (!updates.length) return res.status(400).json({ error: 'No fields to update.' });
    params.push(req.params.id);
    await pool.query(`UPDATE events SET ${updates.join(', ')} WHERE id = ?`, params);
    res.json({ message: 'Event updated.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update event.', details: err.message });
  }
};

// DELETE /api/events/:id (admin)
exports.remove = async (req, res) => {
  try {
    await pool.query('DELETE FROM events WHERE id = ?', [req.params.id]);
    res.json({ message: 'Event deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete event.', details: err.message });
  }
};
