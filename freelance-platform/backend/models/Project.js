const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  skillsRequired: [{ type: String }],
  budgetMin: { type: Number, required: true },
  budgetMax: { type: Number, required: true },
  deadline: { type: Date },
  status: {
    type: String,
    enum: ['open', 'in-progress', 'completed', 'disputed', 'cancelled'],
    default: 'open'
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Project', projectSchema);
