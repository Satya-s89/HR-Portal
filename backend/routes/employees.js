const router = require('express').Router();
const User = require('../models/User');
const { auth, role } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  const employees = await User.find().select('-password');
  res.json(employees);
});

router.get('/:id', auth, async (req, res) => {
  const employee = await User.findById(req.params.id).select('-password');
  if (!employee) return res.status(404).json({ message: 'Not found' });
  res.json(employee);
});

router.post('/', auth, role('Admin'), async (req, res) => {
  try {
    const employee = await User.create(req.body);
    res.status(201).json(employee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', auth, role('Admin', 'Manager'), async (req, res) => {
  try {
    const employee = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    res.json(employee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', auth, role('Admin'), async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
