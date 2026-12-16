const Review = require('../models/Review');
const Project = require('../models/Project');
const User = require('../models/User');

// @desc Leave a review after project completion
exports.createReview = async (req, res, next) => {
  try {
    const { to, rating, comment } = req.body;
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.status !== 'completed') return res.status(400).json({ message: 'Project must be completed before leaving a review' });

    const isParticipant = [String(project.client), String(project.freelancer)].includes(String(req.user._id));
    if (!isParticipant) return res.status(403).json({ message: 'Only project participants can leave a review' });

    const review = await Review.create({ project: project._id, from: req.user._id, to, rating, comment });

    const stats = await Review.aggregate([
      { $match: { to: review.to } },
      { $group: { _id: '$to', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);
    if (stats.length) {
      await User.findByIdAndUpdate(review.to, { ratingAvg: stats[0].avg.toFixed(2), ratingCount: stats[0].count });
    }
    res.status(201).json(review);
  } catch (err) { next(err); }
};
