const Project = require('../models/Project');
const Bid = require('../models/Bid');
const Milestone = require('../models/Milestone');
const notify = require('../utils/notify');

// @desc Client creates a project
exports.createProject = async (req, res, next) => {
  try {
    const { title, description, category, skillsRequired, budgetMin, budgetMax, deadline } = req.body;
    if (!title || !description || !category || !budgetMin || !budgetMax) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const project = await Project.create({
      client: req.user._id, title, description, category,
      skillsRequired: skillsRequired || [], budgetMin, budgetMax, deadline
    });
    res.status(201).json(project);
  } catch (err) { next(err); }
};

// @desc Browse/filter open projects
exports.listProjects = async (req, res, next) => {
  try {
    const { category, search, status, mine } = req.query;
    const query = {};
    if (status) query.status = status; else if (!mine) query.status = 'open';
    if (category) query.category = category;
    if (search) query.title = { $regex: search, $options: 'i' };
    if (mine === 'client') query.client = req.user._id;
    if (mine === 'freelancer') query.freelancer = req.user._id;

    const projects = await Project.find(query)
      .populate('client', 'name avatar ratingAvg')
      .populate('freelancer', 'name avatar ratingAvg')
      .sort('-createdAt');
    res.json(projects);
  } catch (err) { next(err); }
};

// @desc Get single project with bids + milestones
exports.getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('client', 'name avatar ratingAvg email')
      .populate('freelancer', 'name avatar ratingAvg email');
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const bids = await Bid.find({ project: project._id }).populate('freelancer', 'name avatar ratingAvg skills');
    const milestones = await Milestone.find({ project: project._id }).sort('createdAt');
    res.json({ project, bids, milestones });
  } catch (err) { next(err); }
};

// @desc Update project (client only, own project, must still be open)
exports.updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (String(project.client) !== String(req.user._id)) return res.status(403).json({ message: 'Not your project' });
    if (project.status !== 'open') return res.status(400).json({ message: 'Cannot edit a project once it is in progress' });

    const allowed = ['title', 'description', 'category', 'skillsRequired', 'budgetMin', 'budgetMax', 'deadline'];
    allowed.forEach(f => { if (req.body[f] !== undefined) project[f] = req.body[f]; });
    await project.save();
    res.json(project);
  } catch (err) { next(err); }
};

// @desc Cancel a project (client only, if still open)
exports.cancelProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (String(project.client) !== String(req.user._id)) return res.status(403).json({ message: 'Not your project' });
    if (project.status !== 'open') return res.status(400).json({ message: 'Only open projects can be cancelled' });
    project.status = 'cancelled';
    await project.save();
    res.json(project);
  } catch (err) { next(err); }
};

// @desc Mark project completed once all milestones are paid
exports.completeProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (String(project.client) !== String(req.user._id)) return res.status(403).json({ message: 'Not your project' });

    const milestones = await Milestone.find({ project: project._id });
    if (milestones.length === 0 || milestones.some(m => m.status !== 'paid')) {
      return res.status(400).json({ message: 'All milestones must be paid before completing the project' });
    }
    project.status = 'completed';
    await project.save();
    if (project.freelancer) await notify(project.freelancer, 'system', `Project "${project.title}" marked completed by client.`, `/project-details.html?id=${project._id}`);
    res.json(project);
  } catch (err) { next(err); }
};
