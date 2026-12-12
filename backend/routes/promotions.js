const express = require('express');
const router = express.Router();
const promotionController = require('../controllers/promotionController');
const requireAuth = require('../middleware/auth');

router.get('/', promotionController.getAll);
router.get('/:id', promotionController.getById);
router.post('/', requireAuth, promotionController.create);
router.delete('/:id', requireAuth, promotionController.remove);

module.exports = router;
