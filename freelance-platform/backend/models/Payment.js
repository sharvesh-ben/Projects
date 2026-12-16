const mongoose = require('mongoose');

// Simulates an escrow-style payment ledger.
// A payment is created as "held" the moment a milestone is created/funded,
// and only flips to "released" once the client approves the milestone deliverable.
const paymentSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  milestone: { type: mongoose.Schema.Types.ObjectId, ref: 'Milestone', required: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['held', 'released', 'refunded'], default: 'held' },
  transactionId: { type: String, required: true },
  heldAt: { type: Date, default: Date.now },
  releasedAt: { type: Date }
});

module.exports = mongoose.model('Payment', paymentSchema);
