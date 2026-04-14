const router = require('express').Router();
const Onboarding = require('../models/Onboarding');
const { auth, role } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  const filter = req.user.role === 'Employee' ? { employee: req.user.id } : {};
  const records = await Onboarding.find(filter).populate('employee', 'name email');
  res.json(records);
});

router.post('/', auth, role('Admin', 'Manager'), async (req, res) => {
  try {
    const record = await Onboarding.create(req.body);
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', auth, role('Admin', 'Manager'), async (req, res) => {
  const record = await Onboarding.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(record);
});

router.put('/:id/task/:taskId', auth, async (req, res) => {
  const record = await Onboarding.findById(req.params.id);
  const task = record.tasks.id(req.params.taskId);
  if (task) task.completed = req.body.completed;
  await record.save();
  res.json(record);
});

module.exports = router;
