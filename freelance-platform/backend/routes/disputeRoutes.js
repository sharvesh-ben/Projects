const express = require('express');
const router = express.Router();
const { createDispute, listDisputes, resolveDispute } = require('../controllers/disputeController');
const { protect, authorize } = require('../middleware/auth');

router.post('/project/:projectId', protect, createDispute);
router.get('/', protect, authorize('admin'), listDisputes);
router.put('/:id/resolve', protect, authorize('admin'), resolveDispute);

module.exports = router;
