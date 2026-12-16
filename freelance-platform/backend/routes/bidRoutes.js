const express = require('express');
const router = express.Router();
const { createBid, acceptBid, rejectBid, myBids } = require('../controllers/bidController');
const { protect, authorize } = require('../middleware/auth');

router.post('/project/:projectId', protect, authorize('freelancer'), createBid);
router.get('/mine', protect, authorize('freelancer'), myBids);
router.put('/:id/accept', protect, authorize('client'), acceptBid);
router.put('/:id/reject', protect, authorize('client'), rejectBid);

module.exports = router;
