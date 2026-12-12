const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const requireAuth = require('../middleware/auth');

router.post('/login', authController.login);
router.get('/me', requireAuth, authController.me);
router.get('/login-history', requireAuth, requireAuth.requireRole('super_admin'), authController.loginHistory);

module.exports = router;
