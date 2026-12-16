const express = require('express');
const router = express.Router();
const { myPayments } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.get('/mine', protect, myPayments);

module.exports = router;
