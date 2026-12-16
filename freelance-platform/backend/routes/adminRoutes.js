const express = require('express');
const router = express.Router();
const { listUsers, verifyUser, toggleSuspend } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.get('/users', protect, authorize('admin'), listUsers);
router.put('/users/:id/verify', protect, authorize('admin'), verifyUser);
router.put('/users/:id/suspend', protect, authorize('admin'), toggleSuspend);

module.exports = router;
