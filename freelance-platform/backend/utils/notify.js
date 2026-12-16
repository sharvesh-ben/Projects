const Notification = require('../models/Notification');

const notify = async (userId, type, text, link = '') => {
  try {
    await Notification.create({ user: userId, type, text, link });
  } catch (err) {
    console.error('Notification error:', err.message);
  }
};

module.exports = notify;
