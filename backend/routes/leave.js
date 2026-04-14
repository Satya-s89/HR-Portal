const router = require('express').Router();
const Leave = require('../models/Leave');
const { auth, role } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  const filter = req.user.role === 'Employee' ? { employee: req.user.id } : {};
  const leaves = await Leave.find(filter).populate('employee', 'name email').populate('reviewedBy', 'name');
  res.json(leaves);
});

router.post('/', auth, async (req, res) => {
  try {
    const leave = await Leave.create({ ...req.body, employee: req.user.id });
    res.status(201).json(leave);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id/status', auth, role('Admin', 'Manager'), async (req, res) => {
  const leave = await Leave.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status, reviewedBy: req.user.id },
    { new: true }
  );
  res.json(leave);
});

router.delete('/:id', auth, async (req, res) => {
  await Leave.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
