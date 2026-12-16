const Project = require('../models/Project');
const Payment = require('../models/Payment');
const User = require('../models/User');
const Bid = require('../models/Bid');

// @desc Client dashboard summary
exports.clientDashboard = async (req, res, next) => {
  try {
    const projects = await Project.find({ client: req.user._id });
    const payments = await Payment.find({ client: req.user._id });
    const statusCounts = { open: 0, 'in-progress': 0, completed: 0, disputed: 0, cancelled: 0 };
    projects.forEach(p => { statusCounts[p.status] = (statusCounts[p.status] || 0) + 1; });

    res.json({
      totalProjects: projects.length,
      statusCounts,
      totalSpent: req.user.totalSpent,
      escrowHeld: payments.filter(p => p.status === 'held').reduce((s, p) => s + p.amount, 0),
      escrowReleased: payments.filter(p => p.status === 'released').reduce((s, p) => s + p.amount, 0)
    });
  } catch (err) { next(err); }
};

// @desc Freelancer dashboard summary
exports.freelancerDashboard = async (req, res, next) => {
  try {
    const projects = await Project.find({ freelancer: req.user._id });
    const bids = await Bid.find({ freelancer: req.user._id });
    const payments = await Payment.find({ freelancer: req.user._id });

    res.json({
      activeProjects: projects.filter(p => p.status === 'in-progress').length,
      completedProjects: projects.filter(p => p.status === 'completed').length,
      totalBids: bids.length,
      acceptedBids: bids.filter(b => b.status === 'accepted').length,
      totalEarned: req.user.totalEarned,
      pendingEscrow: payments.filter(p => p.status === 'held').reduce((s, p) => s + p.amount, 0)
    });
  } catch (err) { next(err); }
};

// @desc Admin platform-wide analytics
exports.adminDashboard = async (req, res, next) => {
  try {
    const [totalUsers, totalClients, totalFreelancers, totalProjects, allPayments, allProjects] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'client' }),
      User.countDocuments({ role: 'freelancer' }),
      Project.countDocuments(),
      Payment.find(),
      Project.find()
    ]);

    const statusCounts = {};
    allProjects.forEach(p => { statusCounts[p.status] = (statusCounts[p.status] || 0) + 1; });

    const completionRate = totalProjects > 0
      ? (((statusCounts.completed || 0) / totalProjects) * 100).toFixed(1)
      : 0;

    const topFreelancers = await User.find({ role: 'freelancer' }).sort('-totalEarned').limit(5).select('name totalEarned ratingAvg');

    res.json({
      totalUsers, totalClients, totalFreelancers, totalProjects,
      statusCounts,
      completionRate,
      totalEscrowHeld: allPayments.filter(p => p.status === 'held').reduce((s, p) => s + p.amount, 0),
      totalDisbursed: allPayments.filter(p => p.status === 'released').reduce((s, p) => s + p.amount, 0),
      topFreelancers
    });
  } catch (err) { next(err); }
};
