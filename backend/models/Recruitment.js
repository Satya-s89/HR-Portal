const mongoose = require('mongoose');

const recruitmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  department: String,
  description: String,
  requirements: String,
  type: { type: String, enum: ['Full-time', 'Part-time', 'Contract', 'Internship'], default: 'Full-time' },
  status: { type: String, enum: ['Open', 'Closed', 'On Hold'], default: 'Open' },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  applicants: [{
    name: String,
    email: String,
    resume: String,
    status: { type: String, enum: ['Applied', 'Shortlisted', 'Interviewed', 'Hired', 'Rejected'], default: 'Applied' },
    appliedAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

module.exports = mongoose.model('Recruitment', recruitmentSchema);
