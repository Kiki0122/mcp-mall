const pool = require('../config/db');
const { slugify, buildUpdateClause } = require('../utils/helpers');
const { serializeImageUrls } = require('../utils/imageUrls');

const EVENT_UPDATE_FIELDS = ['title', 'slug', 'description', 'banner_url', 'location', 'start_date', 'end_date'];

// GET /api/events?upcoming=true
exports.getAll = async (req, res) => {
  try {
    const { upcoming } = req.query;
    const where = upcoming === 'true' ? 'WHERE end_date >= NOW()' : '';
    const [rows] = await pool.query(`SELECT * FROM events ${where} ORDER BY start_date ASC`);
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
    const title = req.body.title?.trim();
    const { description, banner_url, location, start_date, end_date } = req.body;
    if (!title || !start_date || !end_date) {
      return res.status(400).json({ error: 'title, start_date and end_date are required.' });
    }
    if (new Date(start_date) > new Date(end_date)) {
      return res.status(400).json({ error: 'end_date must be on or after start_date.' });
    }

    const slug = slugify(title);
    if (!slug) return res.status(400).json({ error: 'Event title must contain alphanumeric characters.' });

    const [result] = await pool.query(
      `INSERT INTO events (title, slug, description, banner_url, location, start_date, end_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, slug, description || null, serializeImageUrls(banner_url), location || null, start_date, end_date]
    );
    res.status(201).json({ id: result.insertId, slug });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'An event with a similar title already exists.' });
    }
    res.status(500).json({ error: 'Failed to create event.', details: err.message });
  }
};

// PUT /api/events/:id (admin)
exports.update = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (payload.banner_url !== undefined) payload.banner_url = serializeImageUrls(payload.banner_url);

    // Regenerate slug only when title changes; reject empty titles
    if (payload.title !== undefined) {
      payload.title = String(payload.title).trim();
      if (!payload.title) return res.status(400).json({ error: 'Event title cannot be empty.' });
      payload.slug = slugify(payload.title);
      if (!payload.slug) return res.status(400).json({ error: 'Event title must contain alphanumeric characters.' });
    }

    if (payload.start_date && payload.end_date && new Date(payload.start_date) > new Date(payload.end_date)) {
      return res.status(400).json({ error: 'end_date must be on or after start_date.' });
    }

    const { updates, params } = buildUpdateClause(payload, EVENT_UPDATE_FIELDS, {
      description: (val) => val || null,
      banner_url: (val) => val || null,
      location: (val) => val || null,
    });

    if (!updates.length) return res.status(400).json({ error: 'No fields to update.' });

    params.push(req.params.id);
    const [result] = await pool.query(`UPDATE events SET ${updates.join(', ')} WHERE id = ?`, params);
    if (!result.affectedRows) return res.status(404).json({ error: 'Event not found.' });

    res.json({ message: 'Event updated.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'An event with a similar title already exists.' });
    }
    res.status(500).json({ error: 'Failed to update event.', details: err.message });
  }
};

// DELETE /api/events/:id (admin)
exports.remove = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM events WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Event not found.' });

    res.json({ message: 'Event deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete event.', details: err.message });
  }
};
