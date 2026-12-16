const express = require('express');
const router = express.Router();
const { clientDashboard, freelancerDashboard, adminDashboard } = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

router.get('/client', protect, authorize('client'), clientDashboard);
router.get('/freelancer', protect, authorize('freelancer'), freelancerDashboard);
router.get('/admin', protect, authorize('admin'), adminDashboard);

module.exports = router;
