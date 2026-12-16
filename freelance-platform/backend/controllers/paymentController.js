const Payment = require('../models/Payment');

// @desc List payments relevant to the logged-in user (client or freelancer)
exports.myPayments = async (req, res, next) => {
  try {
    const query = req.user.role === 'client' ? { client: req.user._id } : { freelancer: req.user._id };
    const payments = await Payment.find(query)
      .populate('project', 'title')
      .populate('milestone', 'title')
      .sort('-heldAt');
    res.json(payments);
  } catch (err) { next(err); }
};
