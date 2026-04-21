const router = require('express').Router();
const Payroll = require('../models/Payroll');
require('../models/User');
const { auth, role } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  const filter = req.user.role === 'Employee' ? { employee: req.user.id } : {};
  const records = await Payroll.find(filter).populate('employee', 'name email department');
  res.json(records);
});

router.post('/', auth, role('Admin'), async (req, res) => {
  try {
    const { basicSalary, allowances = 0, deductions = 0 } = req.body;
    const netSalary = basicSalary + allowances - deductions;
    const record = await Payroll.create({ ...req.body, netSalary });
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', auth, role('Admin'), async (req, res) => {
  const record = await Payroll.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(record);
});

router.delete('/:id', auth, role('Admin'), async (req, res) => {
  await Payroll.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
