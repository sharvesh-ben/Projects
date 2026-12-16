const express = require('express');
const router = express.Router();
const { myNotifications, markRead } = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

router.get('/', protect, myNotifications);
router.put('/read', protect, markRead);

module.exports = router;
