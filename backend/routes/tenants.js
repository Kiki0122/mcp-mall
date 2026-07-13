const express = require('express');
const router = express.Router();
const tenantController = require('../controllers/tenantController');
const requireAuth = require('../middleware/auth');

// Public
router.get('/', tenantController.getAll);
router.get('/:slug', tenantController.getBySlug);

// Admin (protected)
router.post('/', requireAuth, tenantController.create);
router.put('/:id', requireAuth, tenantController.update);
router.delete('/:id', requireAuth, tenantController.remove);

module.exports = router;
