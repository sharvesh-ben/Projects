const express = require('express');
const router = express.Router();
const { sendMessage, getConversation, listThreads } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.post('/', protect, sendMessage);
router.get('/threads', protect, listThreads);
router.get('/:userId', protect, getConversation);

module.exports = router;
