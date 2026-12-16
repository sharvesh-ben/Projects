const Dispute = require('../models/Dispute');
const Project = require('../models/Project');
const notify = require('../utils/notify');

// @desc Raise a dispute (client or freelancer on the project)
exports.createDispute = async (req, res, next) => {
  try {
    const { milestone, reason } = req.body;
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const isParticipant = [String(project.client), String(project.freelancer)].includes(String(req.user._id));
    if (!isParticipant) return res.status(403).json({ message: 'Only project participants can raise a dispute' });

    const dispute = await Dispute.create({ project: project._id, milestone: milestone || null, raisedBy: req.user._id, reason });
    project.status = 'disputed';
    await project.save();
    res.status(201).json(dispute);
  } catch (err) { next(err); }
};

// @desc Admin: list all disputes
exports.listDisputes = async (req, res, next) => {
  try {
    const disputes = await Dispute.find()
      .populate('project', 'title status')
      .populate('raisedBy', 'name role')
      .sort('-createdAt');
    res.json(disputes);
  } catch (err) { next(err); }
};

// @desc Admin: resolve a dispute
exports.resolveDispute = async (req, res, next) => {
  try {
    const { resolution, adminNote } = req.body; // resolution: 'resolved-client' | 'resolved-freelancer'
    const dispute = await Dispute.findById(req.params.id).populate('project');
    if (!dispute) return res.status(404).json({ message: 'Dispute not found' });

    dispute.status = resolution;
    dispute.adminNote = adminNote || '';
    dispute.resolvedAt = new Date();
    await dispute.save();

    const project = dispute.project;
    project.status = 'in-progress';
    await project.save();

    await notify(project.client, 'dispute', `Dispute on "${project.title}" resolved by admin.`, `/project-details.html?id=${project._id}`);
    await notify(project.freelancer, 'dispute', `Dispute on "${project.title}" resolved by admin.`, `/project-details.html?id=${project._id}`);
    res.json(dispute);
  } catch (err) { next(err); }
};
