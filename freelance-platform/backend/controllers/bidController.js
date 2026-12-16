const Bid = require('../models/Bid');
const Project = require('../models/Project');
const notify = require('../utils/notify');

// @desc Freelancer submits a bid/proposal
exports.createBid = async (req, res, next) => {
  try {
    const { amount, durationDays, coverLetter } = req.body;
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.status !== 'open') return res.status(400).json({ message: 'This project is no longer accepting bids' });

    const existing = await Bid.findOne({ project: project._id, freelancer: req.user._id });
    if (existing) return res.status(400).json({ message: 'You already submitted a bid for this project' });

    const bid = await Bid.create({
      project: project._id, freelancer: req.user._id, amount, durationDays, coverLetter
    });
    await notify(project.client, 'bid', `New bid of $${amount} on "${project.title}"`, `/project-details.html?id=${project._id}`);
    res.status(201).json(bid);
  } catch (err) { next(err); }
};

// @desc Client accepts a bid -> assigns freelancer, moves project to in-progress, rejects other bids
exports.acceptBid = async (req, res, next) => {
  try {
    const bid = await Bid.findById(req.params.id).populate('project');
    if (!bid) return res.status(404).json({ message: 'Bid not found' });
    const project = bid.project;
    if (String(project.client) !== String(req.user._id)) return res.status(403).json({ message: 'Not your project' });
    if (project.status !== 'open') return res.status(400).json({ message: 'Project already has an assigned freelancer' });

    bid.status = 'accepted';
    await bid.save();

    project.freelancer = bid.freelancer;
    project.status = 'in-progress';
    await project.save();

    await Bid.updateMany(
      { project: project._id, _id: { $ne: bid._id } },
      { status: 'rejected' }
    );

    await notify(bid.freelancer, 'bid', `Your bid on "${project.title}" was accepted!`, `/project-details.html?id=${project._id}`);
    res.json({ project, bid });
  } catch (err) { next(err); }
};

// @desc Client rejects a bid
exports.rejectBid = async (req, res, next) => {
  try {
    const bid = await Bid.findById(req.params.id).populate('project');
    if (!bid) return res.status(404).json({ message: 'Bid not found' });
    if (String(bid.project.client) !== String(req.user._id)) return res.status(403).json({ message: 'Not your project' });
    bid.status = 'rejected';
    await bid.save();
    await notify(bid.freelancer, 'bid', `Your bid on "${bid.project.title}" was declined.`, `/project-details.html?id=${bid.project._id}`);
    res.json(bid);
  } catch (err) { next(err); }
};

// @desc Freelancer's own bids
exports.myBids = async (req, res, next) => {
  try {
    const bids = await Bid.find({ freelancer: req.user._id }).populate('project').sort('-createdAt');
    res.json(bids);
  } catch (err) { next(err); }
};
