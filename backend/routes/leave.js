const router = require('express').Router();
const Leave = require('../models/Leave');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { auth, role } = require('../middleware/auth');

const populate = q => q.populate('employee', 'name email department').populate('reviewedBy', 'name');

router.get('/', auth, async (req, res) => {
  const filter = req.user.role === 'Employee' ? { employee: req.user.id } : {};
  const leaves = await populate(Leave.find(filter).sort({ createdAt: -1 }));
  res.json(leaves);
});

router.post('/', auth, async (req, res) => {
  try {
    const leave = await Leave.create({ ...req.body, employee: req.user.id });
    const populated = await populate(Leave.findById(leave._id));
    // Notify admins/managers
    const managers = await User.find({ role: { $in: ['Admin', 'Manager'] } });
    const employee = await User.findById(req.user.id);
    await Notification.insertMany(managers.map(m => ({
      user: m._id,
      title: 'New Leave Request',
      message: `${employee.name} requested ${req.body.type} leave`,
      type: 'leave',
    })));
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id/status', auth, role('Admin', 'Manager'), async (req, res) => {
  const leave = await populate(
    Leave.findByIdAndUpdate(req.params.id, { status: req.body.status, reviewedBy: req.user.id }, { new: true })
  );
  await Notification.create({
    user: leave.employee._id,
    title: `Leave ${req.body.status}`,
    message: `Your ${leave.type} leave request has been ${req.body.status.toLowerCase()}`,
    type: 'leave',
  });
  res.json(leave);
});

router.delete('/:id', auth, async (req, res) => {
  await Leave.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
