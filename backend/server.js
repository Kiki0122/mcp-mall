require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const tenantRoutes = require('./routes/tenants');
const categoryRoutes = require('./routes/categories');
const eventRoutes = require('./routes/events');
const promotionRoutes = require('./routes/promotions');
const contactRoutes = require('./routes/contact');
const uploadRoutes = require('./routes/upload');

const app = express();

// --- Core middleware ---
const corsOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: corsOrigins.length === 1 && corsOrigins[0] === '*' ? '*' : corsOrigins }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images statically, e.g. http://localhost:5000/uploads/logo.png
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- API routes ---
app.use('/api/auth', authRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/promotions', promotionRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/upload', uploadRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'MCP Mall API is running.' }));

// 404 handler
app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));

// Global error handler (must keep 4 arguments so Express treats it as error middleware)
app.use((err, req, res, _next) => {
  console.error(err);

  // Return 400 for upload size/type validation errors instead of generic 500
  if (err.name === 'MulterError' || err.message?.includes('Only image files')) {
    return res.status(400).json({ error: err.message });
  }

  res.status(500).json({ error: 'Something went wrong on the server.', details: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ MCP Mall API listening on http://localhost:${PORT}`);
});
