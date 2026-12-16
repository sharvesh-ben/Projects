const Message = require('../models/Message');
const notify = require('../utils/notify');

// @desc Send a message
exports.sendMessage = async (req, res, next) => {
  try {
    const { receiver, text, project } = req.body;
    if (!receiver || !text) return res.status(400).json({ message: 'receiver and text are required' });
    const message = await Message.create({ sender: req.user._id, receiver, text, project: project || null });
    await notify(receiver, 'message', `New message from ${req.user.name}`, `/messages.html?with=${req.user._id}`);
    res.status(201).json(message);
  } catch (err) { next(err); }
};

// @desc Get conversation with a specific user
exports.getConversation = async (req, res, next) => {
  try {
    const otherUser = req.params.userId;
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: otherUser },
        { sender: otherUser, receiver: req.user._id }
      ]
    }).sort('createdAt');
    await Message.updateMany({ sender: otherUser, receiver: req.user._id, read: false }, { read: true });
    res.json(messages);
  } catch (err) { next(err); }
};

// @desc List conversation threads (latest message per contact)
exports.listThreads = async (req, res, next) => {
  try {
    const messages = await Message.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    }).populate('sender', 'name avatar').populate('receiver', 'name avatar').sort('-createdAt');

    const threads = new Map();
    messages.forEach(m => {
      const other = String(m.sender._id) === String(req.user._id) ? m.receiver : m.sender;
      const key = String(other._id);
      if (!threads.has(key)) {
        threads.set(key, {
          user: other,
          lastMessage: m.text,
          lastAt: m.createdAt,
          unread: String(m.receiver._id) === String(req.user._id) && !m.read
        });
      }
    });
    res.json(Array.from(threads.values()));
  } catch (err) { next(err); }
};
