// Seeds the database with demo data so reviewers can explore the app instantly.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Project = require('./models/Project');
const Bid = require('./models/Bid');
const Milestone = require('./models/Milestone');
const Payment = require('./models/Payment');
const Review = require('./models/Review');
const crypto = require('crypto');

const run = async () => {
  await connectDB();
  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany(), Project.deleteMany(), Bid.deleteMany(),
    Milestone.deleteMany(), Payment.deleteMany(), Review.deleteMany()
  ]);

  console.log('Creating users...');
  const admin = await User.create({ name: 'Platform Admin', email: 'admin@demo.com', password: 'password123', role: 'admin', verified: true });
  const client1 = await User.create({ name: 'Ananya Rao', email: 'client@demo.com', password: 'password123', role: 'client', bio: 'Startup founder building a D2C brand.', verified: true });
  const client2 = await User.create({ name: 'Marcus Webb', email: 'marcus@demo.com', password: 'password123', role: 'client', bio: 'Product manager at a fintech.' });
  const free1 = await User.create({ name: 'Priya Sharma', email: 'freelancer@demo.com', password: 'password123', role: 'freelancer', bio: 'Full-stack developer, 5+ yrs experience.', skills: ['React', 'Node.js', 'MongoDB'], hourlyRate: 35, verified: true, ratingAvg: 4.8, ratingCount: 12, totalEarned: 3200 });
  const free2 = await User.create({ name: 'David Chen', email: 'david@demo.com', password: 'password123', role: 'freelancer', bio: 'UI/UX designer & Figma expert.', skills: ['UI/UX', 'Figma', 'Webflow'], hourlyRate: 28, ratingAvg: 4.5, ratingCount: 8, totalEarned: 1800 });

  console.log('Creating projects...');
  const p1 = await Project.create({
    client: client1._id, freelancer: free1._id, title: 'E-commerce Website Revamp',
    description: 'Rebuild our storefront with React + Node, integrate payments and inventory sync.',
    category: 'Web Development', skillsRequired: ['React', 'Node.js', 'MongoDB'],
    budgetMin: 800, budgetMax: 1500, status: 'in-progress', deadline: new Date(Date.now() + 20 * 86400000)
  });

  const p2 = await Project.create({
    client: client1._id, title: 'Mobile App Landing Page',
    description: 'Design and build a conversion-focused landing page for our upcoming app launch.',
    category: 'UI/UX Design', skillsRequired: ['Figma', 'Webflow'],
    budgetMin: 300, budgetMax: 600, status: 'open', deadline: new Date(Date.now() + 15 * 86400000)
  });

  const p3 = await Project.create({
    client: client2._id, freelancer: free2._id, title: 'Fintech Dashboard UI Kit',
    description: 'Create a full UI kit for our analytics dashboard in Figma, hand off to devs.',
    category: 'UI/UX Design', skillsRequired: ['Figma', 'UI/UX'],
    budgetMin: 500, budgetMax: 900, status: 'completed', deadline: new Date(Date.now() - 5 * 86400000)
  });

  console.log('Creating bids...');
  await Bid.create({ project: p1._id, freelancer: free1._id, amount: 1200, durationDays: 25, coverLetter: 'I have rebuilt 6 storefronts using the MERN stack.', status: 'accepted' });
  await Bid.create({ project: p2._id, freelancer: free2._id, amount: 450, durationDays: 10, coverLetter: 'I specialize in high-converting landing pages.', status: 'pending' });

  console.log('Creating milestones + escrow payments...');
  const m1 = await Milestone.create({ project: p1._id, title: 'Homepage & Product Listing', description: 'Responsive homepage, product grid, filters.', amount: 500, status: 'paid', dueDate: new Date(Date.now() + 5 * 86400000), submittedAt: new Date(), approvedAt: new Date() });
  await Payment.create({ project: p1._id, milestone: m1._id, client: client1._id, freelancer: free1._id, amount: 500, status: 'released', transactionId: 'ESC-' + crypto.randomBytes(6).toString('hex').toUpperCase(), releasedAt: new Date() });

  const m2 = await Milestone.create({ project: p1._id, title: 'Cart, Checkout & Payments', description: 'Stripe integration, cart persistence.', amount: 700, status: 'submitted', dueDate: new Date(Date.now() + 12 * 86400000), submittedAt: new Date(), deliverableUrl: 'https://github.com/demo/checkout-pr' });
  await Payment.create({ project: p1._id, milestone: m2._id, client: client1._id, freelancer: free1._id, amount: 700, status: 'held', transactionId: 'ESC-' + crypto.randomBytes(6).toString('hex').toUpperCase() });

  const m3done = await Milestone.create({ project: p3._id, title: 'Full UI Kit Delivery', description: 'All components + design tokens.', amount: 900, status: 'paid', submittedAt: new Date(), approvedAt: new Date() });
  await Payment.create({ project: p3._id, milestone: m3done._id, client: client2._id, freelancer: free2._id, amount: 900, status: 'released', transactionId: 'ESC-' + crypto.randomBytes(6).toString('hex').toUpperCase(), releasedAt: new Date() });

  await Review.create({ project: p3._id, from: client2._id, to: free2._id, rating: 5, comment: 'Outstanding attention to detail, delivered early!' });

  console.log('\nSeed complete! Demo logins (password: password123):');
  console.log('  Admin:      admin@demo.com');
  console.log('  Client:     client@demo.com');
  console.log('  Client 2:   marcus@demo.com');
  console.log('  Freelancer: freelancer@demo.com');
  console.log('  Freelancer2: david@demo.com');
  mongoose.connection.close();
};

run().catch(err => { console.error(err); process.exit(1); });
