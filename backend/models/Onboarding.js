const mongoose = require('mongoose');

const onboardingSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tasks: [{
    title: String,
    completed: { type: Boolean, default: false },
    dueDate: Date,
  }],
  type: { type: String, enum: ['Onboarding', 'Offboarding'], default: 'Onboarding' },
  notes: String,
  completedAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('Onboarding', onboardingSchema);
