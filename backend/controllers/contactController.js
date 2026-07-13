const pool = require('../config/db');

// POST /api/contact
exports.submit = async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email and message are required.' });
    }
    await pool.query(
      'INSERT INTO contact_messages (name, email, phone, message) VALUES (?, ?, ?, ?)',
      [name, email, phone || null, message]
    );
    res.status(201).json({ message: 'Thanks for reaching out — our team will get back to you soon.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit message.', details: err.message });
  }
};

// GET /api/contact (admin - view submissions)
exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM contact_messages ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages.', details: err.message });
  }
};
