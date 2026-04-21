const router = require('express').Router();
const Notification = require('../models/Notification');
const { auth } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  const notes = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(20);
  res.json(notes);
});

// Must be before /:id
router.put('/read-all', auth, async (req, res) => {
  await Notification.updateMany({ user: req.user.id, read: false }, { read: true });
  res.json({ message: 'All marked as read' });
});

router.put('/:id/read', auth, async (req, res) => {
  const note = await Notification.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
  res.json(note);
});

router.delete('/:id', auth, async (req, res) => {
  await Notification.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
