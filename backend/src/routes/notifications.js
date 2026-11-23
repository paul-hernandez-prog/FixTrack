const express = require('express');
const Notification = require('../models/Notification');
const { requireAuth } = require('../middleware/auth');
const { HttpError, asyncRoute, assertId } = require('../utils/http');
const router = express.Router();
router.use(requireAuth);
router.get('/', asyncRoute(async (req, res) => {
  const [notifications, unread] = await Promise.all([
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50).lean(),
    Notification.countDocuments({ user: req.user._id, read: false })
  ]);
  res.json({ notifications, unread });
}));
router.patch('/:id/read', asyncRoute(async (req, res) => {
  assertId(req.params.id);

  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: { read: true } },
    { returnDocument: 'after' }
  );

  if (!notification) throw new HttpError(404, 'Notificación no encontrada.');
  res.json({ notification });
}));
router.patch('/read-all', asyncRoute(async (req, res) => {
  const result = await Notification.updateMany({ user: req.user._id, read: false }, { $set: { read: true } });
  res.json({ modified: result.modifiedCount });
}));
module.exports = router;
