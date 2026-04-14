const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  period: String,
  rating: { type: Number, min: 1, max: 5 },
  goals: String,
  achievements: String,
  feedback: String,
  status: { type: String, enum: ['Draft', 'Submitted', 'Acknowledged'], default: 'Draft' },
}, { timestamps: true });

module.exports = mongoose.model('Performance', performanceSchema);
