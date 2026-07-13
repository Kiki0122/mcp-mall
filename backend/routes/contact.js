const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const requireAuth = require('../middleware/auth');

router.post('/', contactController.submit);
router.get('/', requireAuth, contactController.getAll);

module.exports = router;
