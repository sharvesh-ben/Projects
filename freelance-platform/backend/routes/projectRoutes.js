const express = require('express');
const router = express.Router();
const {
  createProject, listProjects, getProject, updateProject, cancelProject, completeProject
} = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(protect, listProjects)
  .post(protect, authorize('client'), createProject);

router.route('/:id')
  .get(protect, getProject)
  .put(protect, authorize('client'), updateProject);

router.put('/:id/cancel', protect, authorize('client'), cancelProject);
router.put('/:id/complete', protect, authorize('client'), completeProject);

module.exports = router;
