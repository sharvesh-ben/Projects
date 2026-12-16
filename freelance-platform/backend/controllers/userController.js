const User = require('../models/User');
const Review = require('../models/Review');

// @desc Get public profile
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    const reviews = await Review.find({ to: user._id }).populate('from', 'name avatar').sort('-createdAt');
    res.json({ user, reviews });
  } catch (err) { next(err); }
};

// @desc Update own profile
exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ['name', 'bio', 'skills', 'avatar', 'hourlyRate', 'portfolio'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select('-password');
    res.json(user);
  } catch (err) { next(err); }
};

// @desc List freelancers (for browsing / talent search)
exports.listFreelancers = async (req, res, next) => {
  try {
    const { skill, search } = req.query;
    const query = { role: 'freelancer', suspended: false };
    if (skill) query.skills = { $regex: skill, $options: 'i' };
    if (search) query.name = { $regex: search, $options: 'i' };
    const freelancers = await User.find(query).select('-password').sort('-ratingAvg');
    res.json(freelancers);
  } catch (err) { next(err); }
};
