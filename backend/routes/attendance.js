const router = require('express').Router();
const Attendance = require('../models/Attendance');
require('../models/User');
const { auth, role } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  const filter = req.user.role === 'Employee' ? { employee: req.user.id } : {};
  const records = await Attendance.find(filter)
    .sort({ date: -1 })
    .populate('employee', 'name email department');
  res.json(records);
});

router.post('/checkin', auth, async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const existing = await Attendance.findOne({ employee: req.user.id, date: today });
    if (existing) return res.status(400).json({ message: 'Already checked in today' });
    const record = await Attendance.create({
      employee: req.user.id, date: today, checkIn: new Date(), status: 'Present'
    });
    const populated = await record.populate('employee', 'name email department');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/checkout', auth, async (req, res) => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const record = await Attendance.findOneAndUpdate(
    { employee: req.user.id, date: today },
    { checkOut: new Date() },
    { new: true }
  ).populate('employee', 'name email department');
  if (!record) return res.status(404).json({ message: 'No check-in found for today' });
  res.json(record);
});

router.post('/', auth, role('Admin', 'Manager'), async (req, res) => {
  try {
    const record = await Attendance.create(req.body);
    const populated = await record.populate('employee', 'name email department');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', auth, role('Admin', 'Manager'), async (req, res) => {
  const record = await Attendance.findByIdAndUpdate(req.params.id, req.body, { new: true })
    .populate('employee', 'name email department');
  res.json(record);
});

module.exports = router;
