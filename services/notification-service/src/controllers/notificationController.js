const Notification = require('../models/Notification');
const Subscription = require('../models/Subscription');

async function getNotifications(req, res, next) {
  try {
    const unreadOnly = req.query.unread !== 'false';
    const query = { userId: req.user.id };
    if (unreadOnly) query.read = false;
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json(notifications);
  } catch (err) {
    next(err);
  }
}

async function markRead(req, res, next) {
  try {
    const { id } = req.params;
    await Notification.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { $set: { read: true } }
    );
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

async function markAllRead(req, res, next) {
  try {
    await Notification.updateMany(
      { userId: req.user.id, read: false },
      { $set: { read: true } }
    );
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

async function getWatchlist(req, res, next) {
  try {
    const subscriptions = await Subscription.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .lean();
    res.json(subscriptions);
  } catch (err) {
    next(err);
  }
}

async function createSubscription(req, res, next) {
  try {
    const { conditionCode, conditionName, alertThreshold } = req.body;
    if (!conditionCode) {
      return res.status(400).json({ error: 'conditionCode is required' });
    }
    const sub = await Subscription.findOneAndUpdate(
      { userId: req.user.id, conditionCode: String(conditionCode).trim() },
      {
        userId: req.user.id,
        conditionCode: String(conditionCode).trim(),
        conditionName: conditionName || conditionCode,
        alertThreshold: alertThreshold ?? 0.75,
        active: true,
      },
      { new: true, upsert: true }
    );
    res.status(201).json(sub);
  } catch (err) {
    next(err);
  }
}

async function deleteSubscription(req, res, next) {
  try {
    const { id } = req.params;
    const result = await Subscription.findOneAndDelete({
      _id: id,
      userId: req.user.id,
    });
    if (!result) {
      return res.status(404).json({ error: 'Subscription not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getNotifications,
  markRead,
  markAllRead,
  getWatchlist,
  createSubscription,
  deleteSubscription,
};
