const router = require('express').Router();
const Recruitment = require('../models/Recruitment');
require('../models/User');
const { auth, role } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  const records = await Recruitment.find().populate('postedBy', 'name');
  res.json(records);
});

router.post('/', auth, role('Admin', 'Manager'), async (req, res) => {
  try {
    const record = await Recruitment.create({ ...req.body, postedBy: req.user.id });
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', auth, role('Admin', 'Manager'), async (req, res) => {
  const record = await Recruitment.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(record);
});

router.delete('/:id', auth, role('Admin'), async (req, res) => {
  await Recruitment.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

router.post('/:id/apply', async (req, res) => {
  try {
    const job = await Recruitment.findById(req.params.id);
    job.applicants.push(req.body);
    await job.save();
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id/applicant/:appId', auth, role('Admin', 'Manager'), async (req, res) => {
  const job = await Recruitment.findById(req.params.id);
  const applicant = job.applicants.id(req.params.appId);
  if (applicant) applicant.status = req.body.status;
  await job.save();
  res.json(job);
});

module.exports = router;
