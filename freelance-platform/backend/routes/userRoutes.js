const express = require('express');
const router = express.Router();
const { getUser, updateProfile, listFreelancers } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/freelancers', protect, listFreelancers);
router.put('/profile', protect, updateProfile);
router.get('/:id', protect, getUser);

module.exports = router;
