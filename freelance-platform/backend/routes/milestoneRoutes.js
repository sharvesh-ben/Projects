const express = require('express');
const router = express.Router();
const {
  createMilestone, submitMilestone, approveMilestone, rejectMilestone
} = require('../controllers/milestoneController');
const { protect, authorize } = require('../middleware/auth');

router.post('/project/:projectId', protect, authorize('client'), createMilestone);
router.put('/:id/submit', protect, authorize('freelancer'), submitMilestone);
router.put('/:id/approve', protect, authorize('client'), approveMilestone);
router.put('/:id/reject', protect, authorize('client'), rejectMilestone);

module.exports = router;
