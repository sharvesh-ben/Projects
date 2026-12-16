const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title: { type: String, required: true },
  description: { type: String },
  amount: { type: Number, required: true },
  dueDate: { type: Date },
  status: {
    type: String,
    // pending: not started, submitted: freelancer uploaded deliverable,
    // approved: client approved -> triggers payment release, paid: funds released
    enum: ['pending', 'submitted', 'approved', 'paid', 'rejected'],
    default: 'pending'
  },
  deliverableUrl: { type: String, default: '' },
  deliverableNote: { type: String, default: '' },
  submittedAt: { type: Date },
  approvedAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Milestone', milestoneSchema);
