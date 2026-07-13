const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const requireAuth = require('../middleware/auth');

// POST /api/upload (admin) - returns a URL to use as logo_url / cover_url / banner_url
router.post('/', requireAuth, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

module.exports = router;
