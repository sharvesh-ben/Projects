const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc Register a new user (client or freelancer)
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, skills, bio } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Please provide name, email, password and role' });
    }
    if (!['client', 'freelancer'].includes(role)) {
      return res.status(400).json({ message: 'Role must be client or freelancer' });
    }
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email is already registered' });

    const user = await User.create({
      name, email, password, role,
      skills: skills || [],
      bio: bio || ''
    });

    res.status(201).json({
      _id: user._id, name: user.name, email: user.email, role: user.role,
      token: generateToken(user._id, user.role)
    });
  } catch (err) { next(err); }
};

// @desc Login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (user.suspended) return res.status(403).json({ message: 'Account suspended. Contact admin.' });

    res.json({
      _id: user._id, name: user.name, email: user.email, role: user.role,
      avatar: user.avatar,
      token: generateToken(user._id, user.role)
    });
  } catch (err) { next(err); }
};

// @desc Get current logged in user
exports.getMe = async (req, res, next) => {
  res.json(req.user);
};
