const Milestone = require('../models/Milestone');
const Project = require('../models/Project');
const Payment = require('../models/Payment');
const notify = require('../utils/notify');
const crypto = require('crypto');

// @desc Client creates a milestone for an in-progress project.
// Funds are immediately marked HELD (escrow) — simulating that the client
// has funded the milestone up front. Funds cannot be released to the
// freelancer until the client explicitly approves the submitted deliverable.
exports.createMilestone = async (req, res, next) => {
  try {
    const { title, description, amount, dueDate } = req.body;
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (String(project.client) !== String(req.user._id)) return res.status(403).json({ message: 'Not your project' });
    if (project.status !== 'in-progress') return res.status(400).json({ message: 'Project must be in-progress with an assigned freelancer' });
    if (!amount || amount <= 0) return res.status(400).json({ message: 'Milestone amount must be greater than zero' });

    const milestone = await Milestone.create({ project: project._id, title, description, amount, dueDate });

    await Payment.create({
      project: project._id,
      milestone: milestone._id,
      client: project.client,
      freelancer: project.freelancer,
      amount,
      status: 'held',
      transactionId: 'ESC-' + crypto.randomBytes(6).toString('hex').toUpperCase()
    });

    await notify(project.freelancer, 'milestone', `New milestone "${title}" ($${amount}) funded in escrow on "${project.title}"`, `/project-details.html?id=${project._id}`);
    res.status(201).json(milestone);
  } catch (err) { next(err); }
};

// @desc Freelancer submits a deliverable for a milestone
exports.submitMilestone = async (req, res, next) => {
  try {
    const milestone = await Milestone.findById(req.params.id).populate('project');
    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });
    const project = milestone.project;
    if (String(project.freelancer) !== String(req.user._id)) return res.status(403).json({ message: 'Not assigned to this project' });
    if (!['pending', 'rejected'].includes(milestone.status)) return res.status(400).json({ message: 'Milestone cannot be submitted in its current state' });

    milestone.deliverableUrl = req.body.deliverableUrl || '';
    milestone.deliverableNote = req.body.deliverableNote || '';
    milestone.status = 'submitted';
    milestone.submittedAt = new Date();
    await milestone.save();

    await notify(project.client, 'milestone', `Deliverable submitted for milestone "${milestone.title}" on "${project.title}"`, `/project-details.html?id=${project._id}`);
    res.json(milestone);
  } catch (err) { next(err); }
};

// @desc Client approves a milestone -> RELEASES escrowed payment to freelancer.
// This is the only path by which funds move from "held" to "released".
exports.approveMilestone = async (req, res, next) => {
  try {
    const milestone = await Milestone.findById(req.params.id).populate('project');
    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });
    const project = milestone.project;
    if (String(project.client) !== String(req.user._id)) return res.status(403).json({ message: 'Not your project' });
    if (milestone.status !== 'submitted') {
      return res.status(400).json({ message: 'Only a submitted milestone can be approved. Premature fund release is not permitted.' });
    }

    milestone.status = 'approved';
    milestone.approvedAt = new Date();
    await milestone.save();

    const payment = await Payment.findOne({ milestone: milestone._id });
    if (payment && payment.status === 'held') {
      payment.status = 'released';
      payment.releasedAt = new Date();
      await payment.save();

      milestone.status = 'paid';
      await milestone.save();

      const User = require('../models/User');
      await User.findByIdAndUpdate(project.freelancer, { $inc: { totalEarned: payment.amount } });
      await User.findByIdAndUpdate(project.client, { $inc: { totalSpent: payment.amount } });
    }

    await notify(project.freelancer, 'payment', `Milestone "${milestone.title}" approved — $${milestone.amount} released to you.`, `/project-details.html?id=${project._id}`);
    res.json({ milestone, payment });
  } catch (err) { next(err); }
};

// @desc Client rejects a submitted deliverable, sending it back for revision
exports.rejectMilestone = async (req, res, next) => {
  try {
    const milestone = await Milestone.findById(req.params.id).populate('project');
    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });
    const project = milestone.project;
    if (String(project.client) !== String(req.user._id)) return res.status(403).json({ message: 'Not your project' });
    if (milestone.status !== 'submitted') return res.status(400).json({ message: 'Only a submitted milestone can be rejected' });

    milestone.status = 'rejected';
    await milestone.save();
    await notify(project.freelancer, 'milestone', `Deliverable for "${milestone.title}" was sent back for revision. Note: ${req.body.reason || 'See project chat.'}`, `/project-details.html?id=${project._id}`);
    res.json(milestone);
  } catch (err) { next(err); }
};
