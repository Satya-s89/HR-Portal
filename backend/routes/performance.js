const router = require('express').Router();
const Performance = require('../models/Performance');
require('../models/User');
const { auth, role } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  const filter = req.user.role === 'Employee' ? { employee: req.user.id } : {};
  const records = await Performance.find(filter)
    .populate('employee', 'name email')
    .populate('reviewer', 'name');
  res.json(records);
});

router.post('/', auth, role('Admin', 'Manager'), async (req, res) => {
  try {
    const record = await Performance.create({ ...req.body, reviewer: req.user.id });
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', auth, role('Admin', 'Manager'), async (req, res) => {
  const record = await Performance.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(record);
});

router.delete('/:id', auth, role('Admin'), async (req, res) => {
  await Performance.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
