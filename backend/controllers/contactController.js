const pool = require('../config/db');
const { sendContactEmail } = require('../utils/mailer');

// Resolve destination admin email: ADMIN_EMAIL env first, fallback to super_admin in DB
async function resolveAdminEmail() {
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_EMAIL.trim()) {
    return process.env.ADMIN_EMAIL.trim();
  }
  try {
    const [rows] = await pool.query(
      "SELECT email FROM admin_users WHERE role = 'super_admin' ORDER BY id ASC LIMIT 1"
    );
    return rows[0]?.email || null;
  } catch {
    return null;
  }
}

// POST /api/contact
exports.submit = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim();
    const phone = req.body.phone?.trim() || null;
    const message = req.body.message?.trim();

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email and message are required.' });
    }

    await pool.query(
      'INSERT INTO contact_messages (name, email, phone, message) VALUES (?, ?, ?, ?)',
      [name, email, phone, message]
    );

    let emailSent = false;
    try {
      const toEmail = await resolveAdminEmail();
      const mailResult = await sendContactEmail({ name, email, phone, message, toEmail });
      emailSent = mailResult.sent;
    } catch (mailErr) {
      console.error('Failed to forward contact message via email:', mailErr.message);
    }

    res.status(201).json({
      message: 'Thanks for reaching out — our team will get back to you soon.',
      emailSent,
    });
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
