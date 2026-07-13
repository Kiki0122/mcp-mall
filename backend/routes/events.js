const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const requireAuth = require('../middleware/auth');

router.get('/', eventController.getAll);
router.get('/:slug', eventController.getBySlug);
router.post('/', requireAuth, eventController.create);
router.put('/:id', requireAuth, eventController.update);
router.delete('/:id', requireAuth, eventController.remove);

module.exports = router;
