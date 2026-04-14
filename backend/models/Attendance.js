const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  checkIn: Date,
  checkOut: Date,
  status: { type: String, enum: ['Present', 'Absent', 'Late', 'Half-day'], default: 'Present' },
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
